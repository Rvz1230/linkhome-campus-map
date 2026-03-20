import { serverConfig } from './config.js'
import type { GeoPoint, MapSuggestion, ReverseGeocodeResult } from './domain.js'
import { AppError } from './errors.js'

interface TencentResponse<T> {
  status: number
  message: string
  result?: T
}

interface TencentReverseGeocodePayload {
  address: string
  address_component?: {
    city?: string
    district?: string
    adcode?: string
  }
}

interface TencentSuggestionPayload {
  title?: string
  id?: string
  address?: string
  city?: string
  district?: string
  location?: {
    lat?: number
    lng?: number
  }
}

function ensureTencentKey() {
  if (!serverConfig.tencentMapKey) {
    throw new AppError('MAP_PROVIDER_UNAVAILABLE', '腾讯位置服务 key 未配置', 503)
  }
}

async function requestTencent<T>(path: string, query: Record<string, string>) {
  ensureTencentKey()

  const url = new URL(`https://apis.map.qq.com${path}`)

  Object.entries({
    ...query,
    key: serverConfig.tencentMapKey,
  }).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value)
    }
  })

  let response: Response

  try {
    response = await fetch(url)
  } catch (error) {
    throw new AppError('MAP_PROVIDER_UNAVAILABLE', '腾讯位置服务暂时不可用', 503, {
      cause: error instanceof Error ? error.message : 'unknown',
    })
  }

  if (!response.ok) {
    throw new AppError('MAP_PROVIDER_UNAVAILABLE', '腾讯位置服务返回异常状态', 503, {
      status: response.status,
    })
  }

  const payload = (await response.json()) as TencentResponse<T>

  if (payload.status !== 0 || !payload.result) {
    throw new AppError('MAP_PROVIDER_UNAVAILABLE', payload.message || '腾讯位置服务调用失败', 503)
  }

  return payload.result
}

export async function reverseGeocodeByTencent(point: GeoPoint): Promise<ReverseGeocodeResult> {
  const result = await requestTencent<TencentReverseGeocodePayload>('/ws/geocoder/v1/', {
    location: `${point.latitude},${point.longitude}`,
    get_poi: '0',
  })

  return {
    city: result.address_component?.city || '未知城市',
    district: result.address_component?.district || '未知区域',
    address: result.address,
    adcode: result.address_component?.adcode,
    location: point,
    source: 'tencent',
  }
}

export async function searchSuggestionsByTencent(params: {
  keyword: string
  region?: string
  location?: GeoPoint
}): Promise<MapSuggestion[]> {
  const result = await requestTencent<TencentSuggestionPayload[]>('/ws/place/v1/suggestion', {
    keyword: params.keyword,
    region: params.region || '',
    location: params.location ? `${params.location.latitude},${params.location.longitude}` : '',
    region_fix: '1',
    policy: '1',
    page_size: '8',
  })

  return result
    .filter((item) => item.location?.lat && item.location?.lng)
    .map((item, index) => ({
      id: item.id || `tencent-suggestion-${index}`,
      title: item.title || '未命名地点',
      address: item.address || '暂无地址信息',
      city: item.city || '未知城市',
      district: item.district || '未知区域',
      location: {
        latitude: item.location?.lat || 0,
        longitude: item.location?.lng || 0,
      },
      source: 'tencent' as const,
    }))
}
