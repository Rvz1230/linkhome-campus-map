export type ActivityStatus = '报名中' | '即将开始' | '名额紧张'
export type FeedTone = 'warm' | 'forest' | 'ocean'
export type StatusTone = 'info' | 'success' | 'warning' | 'error'
export type SignupStatus = '待审核' | '已通过' | '已完成'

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

export interface FeedItem {
  id: string
  title: string
  description: string
  actionLabel: string
  tone: FeedTone
  activityId?: string
}

export interface ActivityDetail extends ActivitySummary {
  feeText: string
  seatsLeft: number
  hostNote: string
  highlights: string[]
  agenda: string[]
}

export interface HomeBundle {
  hero: HeroBanner
  scenes: SceneShortcut[]
  nearby: ActivitySummary[]
  feed: FeedItem[]
}

export interface SearchState {
  keyword: string
  results: ActivitySummary[]
}

export interface SignupFormDraft {
  name: string
  phone: string
  campus: string
  emergencyContact: string
  note: string
}

export interface SignupPayload extends SignupFormDraft {
  activityId: string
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
