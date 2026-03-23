import 'dotenv/config'

const allowedProviders = new Set(['tencent', 'amap'])

function normalizeProvider(value: string | undefined): 'tencent' | 'amap' {
  if (value && allowedProviders.has(value)) {
    return value as 'tencent' | 'amap'
  }

  return 'tencent'
}

function normalizeNumber(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback
  }

  const parsed = Number(value)

  return Number.isFinite(parsed) ? parsed : fallback
}

export const serverConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  host: process.env.HOST || '0.0.0.0',
  port: Number(process.env.PORT || 3000),
  defaultUserId: process.env.DEFAULT_USER_ID || 'user-dev-001',
  authJwtSecret: process.env.AUTH_JWT_SECRET || 'linkhome-dev-auth-secret',
  authJwtTtlSeconds: normalizeNumber(process.env.AUTH_JWT_TTL_SECONDS, 60 * 60 * 24 * 7),
  authRefreshTokenTtlSeconds: normalizeNumber(
    process.env.AUTH_REFRESH_TOKEN_TTL_SECONDS,
    60 * 60 * 24 * 30,
  ),
  wechatAppId: process.env.WECHAT_APP_ID || '',
  wechatAppSecret: process.env.WECHAT_APP_SECRET || '',
  wechatLoginApiBase: process.env.WECHAT_LOGIN_API_BASE || 'https://api.weixin.qq.com/sns/jscode2session',
  mapProvider: normalizeProvider(process.env.MAP_PROVIDER),
  tencentMapKey: process.env.TENCENT_MAP_KEY || '',
}
