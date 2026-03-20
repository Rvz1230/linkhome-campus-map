export type ActivityStatus = '报名中' | '即将开始' | '名额紧张'
export type FeedTone = 'warm' | 'forest' | 'ocean'
export type SignupStatus = '待审核' | '已通过' | '已完成'
export type MapProviderType = 'wechat-native' | 'tencent-location-service' | 'amap-web-service'

export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface HeroBanner {
  title: string
  subtitle: string
  locationLabel: string
  stats: string[]
  primaryActionLabel: string
  secondaryActionLabel: string
}

export interface SceneShortcut {
  id: string
  title: string
  subtitle: string
  icon: string
  targetPath: string
  query?: Record<string, string>
}

export interface ActivitySummary {
  id: string
  title: string
  summary: string
  organizer: string
  district: string
  locationName: string
  distanceKm: number
  startAt: string
  signupCount: number
  tags: string[]
  status: ActivityStatus
  accentColor: string
}

export interface ActivityDetail extends ActivitySummary {
  feeText: string
  seatsLeft: number
  hostNote: string
  highlights: string[]
  agenda: string[]
}

export interface FeedItem {
  id: string
  title: string
  description: string
  actionLabel: string
  tone: FeedTone
  activityId?: string
}

export interface HomeBundle {
  hero: HeroBanner
  scenes: SceneShortcut[]
  nearby: ActivitySummary[]
  feed: FeedItem[]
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

export interface MapViewport extends GeoPoint {
  scale: number
}

export interface MapActivityPin {
  activityId: string
  title: string
  status: ActivityStatus
  accentColor: string
  point: GeoPoint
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

export interface SignupPayload {
  activityId: string
  name: string
  phone: string
  campus: string
  emergencyContact: string
  note: string
}

export interface SignupFormDraft {
  name: string
  phone: string
  campus: string
  emergencyContact: string
  note: string
}

export interface SignupRecord {
  id: string
  activityId: string
  activityTitle: string
  submittedAt: string
  scheduleLabel: string
  status: SignupStatus
}

export interface UserProfile {
  id: string
  nickname: string
  city: string
  tagline: string
  avatarText: string
  signupCount: number
  savedCount: number
  upcomingCount: number
}

export interface MessageSetting {
  key: string
  title: string
  description: string
  enabled: boolean
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  hasMore: boolean
}

export interface PaginatedData<T> {
  items: T[]
  pagination: PaginationMeta
}
