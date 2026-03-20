import { listActivities } from '@/mock/database'
import type { GeoPoint, MapSnapshot, MapSuggestion, ReverseGeocodeResult } from '@/types/map'

export function getMapSnapshot(): MapSnapshot {
  const activities = listActivities()

  return {
    provider: 'wechat-native',
    providerLabel: '微信原生地图 + 腾讯位置服务',
    location: {
      city: '上海',
      district: '杨浦',
      label: '同济大学四平路校区',
      point: {
        latitude: 31.2851,
        longitude: 121.5037,
      },
    },
    viewport: {
      latitude: 31.2851,
      longitude: 121.5037,
      scale: 14,
    },
    fallbackMessage:
      '当前推荐方案是在微信端使用原生 map 承载定位与交互，再通过服务端代理腾讯位置服务做 POI 搜索、逆地理编码与路线能力。',
    chips: [
      {
        key: 'radius-1.5',
        label: '1.5km',
        active: true,
      },
      {
        key: 'all',
        label: '全部类型',
        active: true,
      },
      {
        key: 'week',
        label: '本周',
        active: true,
      },
    ],
    activities,
    pins: [
      {
        activityId: 'act-001',
        title: '操场夜跑搭子局',
        status: '报名中',
        accentColor: '#1b9c85',
        point: {
          latitude: 31.2862,
          longitude: 121.5031,
        },
      },
      {
        activityId: 'act-002',
        title: '旧书交换微市集',
        status: '即将开始',
        accentColor: '#ef8b42',
        point: {
          latitude: 31.2924,
          longitude: 121.5001,
        },
      },
      {
        activityId: 'act-003',
        title: '校园摄影散步计划',
        status: '名额紧张',
        accentColor: '#4d82d9',
        point: {
          latitude: 31.2814,
          longitude: 121.5118,
        },
      },
    ],
  }
}

export function getMapSuggestions(keyword: string): MapSuggestion[] {
  if (!keyword.trim()) {
    return []
  }

  const places: MapSuggestion[] = [
    {
      id: 'mock-place-1',
      title: '同济大学四平路校区',
      address: '上海市杨浦区四平路 1239 号',
      city: '上海市',
      district: '杨浦区',
      location: {
        latitude: 31.2851,
        longitude: 121.5037,
      },
      source: 'mock',
    },
    {
      id: 'mock-place-2',
      title: '复旦大学邯郸校区',
      address: '上海市杨浦区邯郸路 220 号',
      city: '上海市',
      district: '杨浦区',
      location: {
        latitude: 31.2989,
        longitude: 121.5031,
      },
      source: 'mock',
    },
    {
      id: 'mock-place-3',
      title: '上海财经大学国定路校区',
      address: '上海市杨浦区国定路 777 号',
      city: '上海市',
      district: '杨浦区',
      location: {
        latitude: 31.3023,
        longitude: 121.5072,
      },
      source: 'mock',
    },
  ]

  const normalized = keyword.trim().toLowerCase()

  return places.filter((item) => {
    return [item.title, item.address, item.district].join(' ').toLowerCase().includes(normalized)
  })
}

export function reverseGeocode(point: GeoPoint): ReverseGeocodeResult {
  const isTongjiArea = Math.abs(point.latitude - 31.2851) < 0.03 && Math.abs(point.longitude - 121.5037) < 0.03

  return {
    city: '上海市',
    district: '杨浦区',
    address: isTongjiArea ? '同济大学四平路校区附近' : '上海市杨浦区附近',
    adcode: '310110',
    location: point,
    source: 'mock',
  }
}
