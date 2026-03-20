import type { ActivitySummary } from '@/types/domain'

export type MapProviderType = 'wechat-native' | 'tencent-location-service' | 'amap-web-service'

export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface MapViewport extends GeoPoint {
  scale: number
}

export interface MapFilterChip {
  key: string
  label: string
  active: boolean
}

export interface MapLocationSummary {
  city: string
  district: string
  label: string
  point: GeoPoint
}

export interface MapActivityPin {
  activityId: string
  title: string
  status: ActivitySummary['status']
  accentColor: string
  point: GeoPoint
}

export interface MapMarkerCallout {
  content: string
  color: string
  fontSize: number
  borderRadius: number
  bgColor: string
  padding: number
  display: 'BYCLICK' | 'ALWAYS'
  textAlign: 'center'
}

export interface MapMarker extends GeoPoint {
  id: number
  width: number
  height: number
  anchor: {
    x: number
    y: number
  }
  callout: MapMarkerCallout
}

export interface MapSuggestion {
  id: string
  title: string
  address: string
  city: string
  district: string
  location: GeoPoint
  source: 'tencent' | 'mock'
}

export interface ReverseGeocodeResult {
  city: string
  district: string
  address: string
  adcode?: string
  location: GeoPoint
  source: 'tencent' | 'mock'
}

export interface MapSnapshot {
  provider: MapProviderType
  providerLabel: string
  location: MapLocationSummary
  viewport: MapViewport
  fallbackMessage: string
  chips: MapFilterChip[]
  activities: ActivitySummary[]
  pins: MapActivityPin[]
}

export interface MapSearchRequest {
  lat?: number
  lng?: number
  keyword?: string
  radiusKm?: number
  category?: string
}
