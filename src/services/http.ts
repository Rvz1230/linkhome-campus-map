import { APP_CONFIG } from '@/config/app-config'
import type { ApiErrorResponse, ApiResponse, ApiSuccessResponse } from '@/types/api'

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  query?: Record<string, string | number | boolean | undefined>
  body?: Record<string, unknown> | undefined
  header?: Record<string, string>
}

function buildUrl(path: string, query?: HttpRequestOptions['query']) {
  const basePath = path.startsWith('http://') || path.startsWith('https://')
    ? path
    : `${APP_CONFIG.apiBaseUrl.replace(/\/$/, '')}${path.startsWith('/') ? path.slice(1) : path}`

  if (!query) {
    return basePath
  }

  const search = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')

  return search ? `${basePath}?${search}` : basePath
}

export async function requestJson<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<ApiSuccessResponse<T>> {
  const { method = 'GET', query, body, header } = options

  const response = await new Promise<{ data?: ApiResponse<T>; statusCode?: number }>((resolve, reject) => {
    uni.request({
      url: buildUrl(path, query),
      method,
      data: body,
      timeout: 8000,
      header: {
        'content-type': 'application/json',
        ...header,
      },
      success: (result) => {
        resolve(result as unknown as { data?: ApiResponse<T>; statusCode?: number })
      },
      fail: reject,
    })
  })

  const payload = response.data
  const statusCode = response.statusCode ?? 0

  if (!payload || payload.success !== true || statusCode >= 400) {
    const errorPayload = payload as ApiErrorResponse | undefined
    const message = errorPayload?.error?.message ?? (statusCode ? `接口请求失败（${statusCode}）` : '接口请求失败')
    throw new Error(message)
  }

  return payload
}

export async function requestData<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const payload = await requestJson<T>(path, options)
  return payload.data
}
