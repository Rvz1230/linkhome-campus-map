import type { FastifyRequest } from 'fastify'
import { serverConfig } from './config.js'
import { verifyAuthToken } from './auth-token.js'
import { ensureActiveAuthSession } from './auth-session-repository.js'
import { AppError } from './errors.js'

export interface CurrentAuthContext {
  userId: string
  sessionId: string | null
  openid: string | null
  source: 'bearer' | 'x-user-id' | 'default'
}

function readBearerToken(request: FastifyRequest) {
  const authorization = request.headers.authorization

  if (typeof authorization !== 'string') {
    return null
  }

  const match = authorization.match(/^Bearer\s+(.+)$/i)

  return match?.[1]?.trim() || null
}

function readHeaderUserId(request: FastifyRequest) {
  const headerUserId = request.headers['x-user-id']

  if (typeof headerUserId !== 'string') {
    return null
  }

  const trimmed = headerUserId.trim()

  return trimmed.length > 0 ? trimmed : null
}

export async function resolveCurrentAuthContext(request: FastifyRequest): Promise<CurrentAuthContext> {
  const bearerToken = readBearerToken(request)

  if (bearerToken) {
    // 解析顺序是 Bearer -> x-user-id -> 默认开发用户。
    // 只要 Bearer 出现，就先检查 session 是否仍然有效，避免旧 token 继续写入。
    const token = verifyAuthToken(bearerToken, serverConfig.authJwtSecret)
    await ensureActiveAuthSession(token.sid)

    return {
      userId: token.sub,
      sessionId: token.sid,
      openid: token.openid,
      source: 'bearer',
    }
  }

  const headerUserId = readHeaderUserId(request)

  if (headerUserId) {
    // 开发联调时仍保留 x-user-id 兜底，正式登录态优先走 Bearer token。
    if (serverConfig.nodeEnv !== 'production') {
      return {
        userId: headerUserId,
        sessionId: null,
        openid: null,
        source: 'x-user-id',
      }
    }

    throw new AppError('UNAUTHORIZED', '请先登录', 401)
  }

  if (serverConfig.nodeEnv !== 'production') {
    // 没有登录态时继续回落到默认开发用户，方便本地联调和迁移期页面继续跑。
    return {
      userId: serverConfig.defaultUserId,
      sessionId: null,
      openid: null,
      source: 'default',
    }
  }

  throw new AppError('UNAUTHORIZED', '请先登录', 401)
}

export async function resolveCurrentUserId(request: FastifyRequest) {
  const context = await resolveCurrentAuthContext(request)
  return context.userId
}
