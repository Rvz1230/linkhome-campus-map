const env = import.meta.env

export const APP_CONFIG = {
  apiBaseUrl: env.VITE_API_BASE_URL || '/api/v1',
  preferRealApi: env.VITE_PREFER_REAL_API !== 'false',
  apiFallbackToMock: env.VITE_API_FALLBACK_TO_MOCK !== 'false',
  mapProvider: (env.VITE_MAP_WEB_SERVICE_PROVIDER || 'tencent') as 'tencent' | 'amap',
  tencentMapKey: env.VITE_TENCENT_MAP_KEY || '',
  amapWebServiceKey: env.VITE_AMAP_WEB_SERVICE_KEY || '',
}

export function hasTencentMapKey() {
  return APP_CONFIG.tencentMapKey.trim().length > 0
}

export function hasAmapWebServiceKey() {
  return APP_CONFIG.amapWebServiceKey.trim().length > 0
}
