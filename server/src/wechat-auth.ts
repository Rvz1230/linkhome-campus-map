import { createHash } from 'node:crypto'
import { serverConfig } from './config.js'
import { AppError } from './errors.js'

export interface WechatLoginSession {
  openid: string
  unionid: string | null
  sessionKey: string | null
}

function makeDevelopmentOpenId(code: string) {
  const digest = createHash('sha256').update(code).digest('hex')
  return `dev-openid-${digest.slice(0, 24)}`
}

export async function exchangeWechatLoginCode(code: string): Promise<WechatLoginSession> {
  const normalizedCode = code.trim()

  if (!normalizedCode) {
    throw new AppError('VALIDATION_ERROR', 'code 不能为空', 400, {
      field: 'code',
    })
  }

  if (!serverConfig.wechatAppId || !serverConfig.wechatAppSecret) {
    if (serverConfig.nodeEnv === 'production') {
      throw new AppError('INTERNAL_SERVER_ERROR', '微信登录配置未完成', 503, {
        reason: 'missing_wechat_credentials',
      })
    }

    return {
      openid: makeDevelopmentOpenId(normalizedCode),
      unionid: null,
      sessionKey: null,
    }
  }

  try {
    const endpoint = new URL(serverConfig.wechatLoginApiBase)
    endpoint.searchParams.set('appid', serverConfig.wechatAppId)
    endpoint.searchParams.set('secret', serverConfig.wechatAppSecret)
    endpoint.searchParams.set('js_code', normalizedCode)
    endpoint.searchParams.set('grant_type', 'authorization_code')

    const response = await fetch(endpoint)

    if (!response.ok) {
      throw new AppError('INTERNAL_SERVER_ERROR', '微信登录接口暂时不可用', 502, {
        status: response.status,
      })
    }

    const payload = (await response.json()) as {
      openid?: string
      unionid?: string
      session_key?: string
      errcode?: number
      errmsg?: string
    }

    if (payload.errcode && payload.errcode !== 0) {
      throw new AppError('INTERNAL_SERVER_ERROR', '微信登录授权失败', 502, {
        errcode: payload.errcode,
        errmsg: payload.errmsg,
      })
    }

    if (typeof payload.openid !== 'string' || payload.openid.trim().length === 0) {
      throw new AppError('INTERNAL_SERVER_ERROR', '微信登录返回的 openid 为空', 502)
    }

    return {
      openid: payload.openid.trim(),
      unionid:
        typeof payload.unionid === 'string' && payload.unionid.trim().length > 0 ? payload.unionid.trim() : null,
      sessionKey:
        typeof payload.session_key === 'string' && payload.session_key.trim().length > 0
          ? payload.session_key.trim()
          : null,
    }
  } catch (error) {
    if (serverConfig.nodeEnv !== 'production') {
      return {
        openid: makeDevelopmentOpenId(normalizedCode),
        unionid: null,
        sessionKey: null,
      }
    }

    if (error instanceof AppError) {
      throw error
    }

    throw new AppError('INTERNAL_SERVER_ERROR', '微信登录接口暂时不可用', 502)
  }
}
