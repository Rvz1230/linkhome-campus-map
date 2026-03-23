import { prisma } from './prisma.js'
import { AppError } from './errors.js'
import {
  ensureUserIsNotBanned,
  ensureUserRecord,
  getActorBootstrap,
} from './governance-repository.js'
import { issueAuthToken } from './auth-token.js'
import { exchangeWechatLoginCode } from './wechat-auth.js'
import { serverConfig } from './config.js'
import {
  createAuthSession,
  refreshAuthSession,
  revokeAuthSessionById,
  revokeAuthSessionByRefreshToken,
  revokeAuthSessionsByUserId,
} from './auth-session-repository.js'

export interface WechatLoginResult {
  token: string
  tokenType: 'Bearer'
  expiresAt: string
  refreshToken: string
  refreshTokenExpiresAt: string
  sessionId: string
  actor: NonNullable<Awaited<ReturnType<typeof getActorBootstrap>>>
}

export interface WechatLogoutContext {
  userId: string
  sessionId: string | null
  source: 'bearer' | 'x-user-id' | 'default'
}

interface LoginProfileInput {
  nickname?: string
  avatarText?: string
  city?: string
  tagline?: string
  realName?: string
  phone?: string
  campus?: string
  emergencyContact?: string
  defaultSignupNote?: string
}

function readOptionalString(value: unknown) {
  if (typeof value !== 'string') {
    return undefined
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function buildDefaultNickname(seed: string) {
  const normalized = seed.trim()

  if (!normalized) {
    return '微信用户'
  }

  return `微信用户${normalized.slice(-4).toUpperCase()}`
}

function buildDefaultAvatarText(seed: string) {
  const normalized = seed.trim().replace(/\s+/g, '')

  if (!normalized) {
    return 'WX'
  }

  return Array.from(normalized).slice(0, 2).join('').toUpperCase()
}

function readLoginProfileInput(payload: Record<string, unknown>): LoginProfileInput {
  return {
    nickname: readOptionalString(payload.nickname),
    avatarText: readOptionalString(payload.avatarText),
    city: readOptionalString(payload.city),
    tagline: readOptionalString(payload.tagline),
    realName: readOptionalString(payload.realName),
    phone: readOptionalString(payload.phone),
    campus: readOptionalString(payload.campus),
    emergencyContact: readOptionalString(payload.emergencyContact),
    defaultSignupNote: readOptionalString(payload.defaultSignupNote),
  }
}

async function resolveLoginUser(input: {
  code?: string
  wechatOpenId?: string
  userId?: string
}) {
  const allowDevelopmentOverrides = serverConfig.nodeEnv !== 'production'

  // 这一步只做一件事：把“外部身份凭证”收敛成系统里的 User。
  // 真实微信 code、开发期 wechatOpenId 和测试/迁移用 userId 都先在这里统一处理。
  let wechatOpenId: string | undefined

  if (input.code) {
    const session = await exchangeWechatLoginCode(input.code)
    wechatOpenId = session.openid
  } else if (allowDevelopmentOverrides) {
    wechatOpenId = input.wechatOpenId
  }

  if (wechatOpenId) {
    const existingUser = await prisma.user.findUnique({
      where: {
        wechatOpenId,
      },
    })

    if (existingUser) {
      return {
        user: existingUser,
        openid: wechatOpenId,
      }
    }

    if (allowDevelopmentOverrides && input.userId) {
      const user = await prisma.user.upsert({
        where: {
          id: input.userId,
        },
        update: {
          wechatOpenId,
        },
        create: {
          id: input.userId,
          wechatOpenId,
        },
      })

      return {
        user,
        openid: wechatOpenId,
      }
    }

    const user = await prisma.user.create({
      data: {
        wechatOpenId,
      },
    })

    return {
      user,
      openid: wechatOpenId,
    }
  }

  if (allowDevelopmentOverrides && input.userId) {
    const user = await ensureUserRecord(input.userId)
    return {
      user,
      openid: user.wechatOpenId ?? user.id,
    }
  }

  throw new AppError('VALIDATION_ERROR', '缺少微信登录凭证', 400, {
    field: 'code',
  })
}

async function upsertLoginProfile(userId: string, openid: string, profileInput: LoginProfileInput) {
  const existingProfile = await prisma.userProfile.findUnique({
    where: {
      userId,
    },
  })

  const nextNickname =
    profileInput.nickname ?? existingProfile?.nickname ?? buildDefaultNickname(openid)
  const nextAvatarText =
    profileInput.avatarText ?? existingProfile?.avatarText ?? buildDefaultAvatarText(nextNickname || openid)

  await prisma.userProfile.upsert({
    where: {
      userId,
    },
    update: {
      nickname: nextNickname,
      city: profileInput.city ?? existingProfile?.city ?? null,
      tagline: profileInput.tagline ?? existingProfile?.tagline ?? null,
      avatarText: nextAvatarText,
      realName: profileInput.realName ?? existingProfile?.realName ?? null,
      phone: profileInput.phone ?? existingProfile?.phone ?? null,
      campus: profileInput.campus ?? existingProfile?.campus ?? null,
      emergencyContact: profileInput.emergencyContact ?? existingProfile?.emergencyContact ?? null,
      defaultSignupNote: profileInput.defaultSignupNote ?? existingProfile?.defaultSignupNote ?? null,
    },
    create: {
      userId,
      nickname: nextNickname,
      city: profileInput.city ?? null,
      tagline: profileInput.tagline ?? null,
      avatarText: nextAvatarText,
      realName: profileInput.realName ?? null,
      phone: profileInput.phone ?? null,
      campus: profileInput.campus ?? null,
      emergencyContact: profileInput.emergencyContact ?? null,
      defaultSignupNote: profileInput.defaultSignupNote ?? null,
    },
  })
}

async function buildWechatLoginResult(
  userId: string,
  openid: string,
  profileInput: LoginProfileInput,
): Promise<WechatLoginResult> {
  // 登录链路的顺序很重要：
  // 先保证用户没有被封禁，再补资料、建 session，最后才签发 access token。
  await ensureUserIsNotBanned(userId)
  await upsertLoginProfile(userId, openid, profileInput)

  const { session, refreshToken } = await createAuthSession(
    userId,
    serverConfig.authRefreshTokenTtlSeconds,
  )

  const actor = await getActorBootstrap(userId)

  if (!actor) {
    throw new AppError('NOT_FOUND', '当前用户不存在', 404)
  }

  const accessToken = issueAuthToken(
    {
      userId,
      openid,
      sessionId: session.id,
    },
    serverConfig.authJwtSecret,
    serverConfig.authJwtTtlSeconds,
  )

  return {
    token: accessToken.token,
    tokenType: 'Bearer',
    expiresAt: accessToken.expiresAt,
    refreshToken,
    refreshTokenExpiresAt: session.refreshTokenExpiresAt,
    sessionId: session.id,
    actor,
  }
}

export async function performWechatLogin(body: unknown): Promise<WechatLoginResult> {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '登录信息不能为空', 400)
  }

  const payload = body as Record<string, unknown>
  const code = readOptionalString(payload.code)
  const wechatOpenId = readOptionalString(payload.wechatOpenId)
  const userId = readOptionalString(payload.userId)

  const { user, openid } = await resolveLoginUser({
    code,
    wechatOpenId,
    userId,
  })

  return buildWechatLoginResult(user.id, openid, readLoginProfileInput(payload))
}

export async function performWechatRefresh(body: unknown): Promise<WechatLoginResult> {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '刷新信息不能为空', 400)
  }

  const payload = body as Record<string, unknown>
  const refreshToken = readOptionalString(payload.refreshToken)

  if (!refreshToken) {
    throw new AppError('VALIDATION_ERROR', 'refreshToken 不能为空', 400, {
      field: 'refreshToken',
    })
  }

  const rotated = await refreshAuthSession(refreshToken, serverConfig.authRefreshTokenTtlSeconds)
  const actor = await getActorBootstrap(rotated.userId)

  if (!actor) {
    throw new AppError('NOT_FOUND', '当前用户不存在', 404)
  }

  const accessToken = issueAuthToken(
    {
      userId: rotated.userId,
      openid: rotated.openid,
      sessionId: rotated.session.id,
    },
    serverConfig.authJwtSecret,
    serverConfig.authJwtTtlSeconds,
  )

  return {
    token: accessToken.token,
    tokenType: 'Bearer',
    expiresAt: accessToken.expiresAt,
    refreshToken: rotated.refreshToken,
    refreshTokenExpiresAt: rotated.session.refreshTokenExpiresAt,
    sessionId: rotated.session.id,
    actor,
  }
}

export async function performWechatLogout(
  context: WechatLogoutContext | null,
  body: unknown,
): Promise<{
  loggedOut: true
  loggedOutAt: string
}> {
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : undefined
  const refreshToken = payload ? readOptionalString(payload.refreshToken) : undefined

  // 退出链路和登录链路不一样：
  // refreshToken 是最直接的会话回收凭证，应该优先使用，不依赖 Bearer 是否还活着。
  if (refreshToken) {
    await revokeAuthSessionByRefreshToken(refreshToken, 'logout')
  } else if (context?.sessionId) {
    await revokeAuthSessionById(context.sessionId, 'logout')
  } else if (context) {
    await revokeAuthSessionsByUserId(context.userId, 'logout')
  } else {
    throw new AppError('UNAUTHORIZED', '请先登录', 401)
  }

  return {
    loggedOut: true,
    loggedOutAt: new Date().toISOString(),
  }
}
