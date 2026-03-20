import type {
  ActivityDetail,
  ActivityStatus,
  HomeBundle,
  MessageSetting,
  SignupFormDraft,
  SignupPayload,
  SignupRecord,
  UserProfile,
} from '@/types/domain'
import type {
  MapSearchRequest,
  MapSnapshot,
  MapSuggestion,
  ReverseGeocodeResult,
} from '@/types/map'

export interface ApiSuccessResponse<T> {
  success: true
  traceId: string
  data: T
}

export interface ApiErrorResponse {
  success: false
  traceId: string
  error: {
    code: ApiErrorCode
    message: string
    details?: Record<string, unknown>
  }
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse

export interface PaginationRequest {
  page?: number
  pageSize?: number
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

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'ACTIVITY_NOT_FOUND'
  | 'SIGNUP_CLOSED'
  | 'DUPLICATE_SIGNUP'
  | 'LOCATION_DENIED'
  | 'MAP_PROVIDER_UNAVAILABLE'
  | 'INTERNAL_SERVER_ERROR'

export interface HomeResponseData extends HomeBundle {}

export interface MapSnapshotQuery extends MapSearchRequest {
  lat?: number
  lng?: number
}

export interface MapSnapshotResponseData extends MapSnapshot {}

export interface MapReverseGeocodeQuery {
  lat: number
  lng: number
}

export interface MapReverseGeocodeResponseData extends ReverseGeocodeResult {}

export interface MapPoiSearchQuery {
  keyword: string
  region?: string
  lat?: number
  lng?: number
}

export interface MapPoiSearchResponseData {
  items: MapSuggestion[]
}

export interface ActivityListQuery extends PaginationRequest {
  keyword?: string
  status?: ActivityStatus
  district?: string
}

export interface ActivityListItem {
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

export interface ActivityListResponseData extends PaginatedData<ActivityListItem> {}

export interface ActivityDetailResponseData extends ActivityDetail {}

export interface SignupDraftResponseData extends SignupFormDraft {}

export interface CreateSignupRequest extends SignupPayload {}

export interface CreateSignupResponseData extends SignupRecord {}

export interface MySignupsResponseData extends PaginatedData<SignupRecord> {}

export interface MeProfileResponseData extends UserProfile {}

export interface MessageSettingsResponseData {
  settings: MessageSetting[]
}

export interface UpdateMessageSettingsRequest {
  settings: Array<Pick<MessageSetting, 'key' | 'enabled'>>
}

export interface UpdateMessageSettingsResponseData extends MessageSettingsResponseData {}
