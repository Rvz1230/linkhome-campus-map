import 'dotenv/config'

const allowedProviders = new Set(['tencent', 'amap'])

function normalizeProvider(value: string | undefined): 'tencent' | 'amap' {
  if (value && allowedProviders.has(value)) {
    return value as 'tencent' | 'amap'
  }

  return 'tencent'
}

export const serverConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  host: process.env.HOST || '0.0.0.0',
  port: Number(process.env.PORT || 3000),
  defaultUserId: process.env.DEFAULT_USER_ID || 'user-dev-001',
  mapProvider: normalizeProvider(process.env.MAP_PROVIDER),
  tencentMapKey: process.env.TENCENT_MAP_KEY || '',
}
