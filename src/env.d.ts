/// <reference types="vite/client" />
/// <reference types="@dcloudio/types" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_PREFER_REAL_API?: 'true' | 'false'
  readonly VITE_API_FALLBACK_TO_MOCK?: 'true' | 'false'
  readonly VITE_MAP_WEB_SERVICE_PROVIDER?: 'tencent' | 'amap'
  readonly VITE_TENCENT_MAP_KEY?: string
  readonly VITE_AMAP_WEB_SERVICE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
