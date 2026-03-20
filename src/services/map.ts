import { getMapSnapshot, getMapSuggestions, reverseGeocode } from '@/mock/map'
import { API_ENDPOINTS } from '@/services/endpoints'
import { withApiFallback } from '@/services/fallback'
import { requestData } from '@/services/http'
import type {
  MapPoiSearchQuery,
  MapPoiSearchResponseData,
  MapReverseGeocodeQuery,
  MapReverseGeocodeResponseData,
  MapSnapshotQuery,
  MapSnapshotResponseData,
} from '@/types/api'
import type {
  GeoPoint,
  MapSearchRequest,
  MapSnapshot,
  MapSuggestion,
  ReverseGeocodeResult,
} from '@/types/map'
import { mockAsync } from '@/utils/mock'

export async function fetchMapSnapshot(query: MapSearchRequest = {}): Promise<MapSnapshot> {
  return withApiFallback(
    'map:snapshot',
    () =>
      requestData<MapSnapshotResponseData>(API_ENDPOINTS.mapSnapshot, {
        query: {
          ...(query as Record<string, string | number | boolean | undefined>),
        },
      }),
    () => mockAsync(getMapSnapshot(), 180),
  )
}

export async function fetchMapSuggestions(params: {
  keyword: string
  region?: string
  location?: GeoPoint
}): Promise<MapSuggestion[]> {
  return withApiFallback(
    'map:poi-search',
    async () => {
      const data = await requestData<MapPoiSearchResponseData>(API_ENDPOINTS.mapPoiSearch, {
        query: {
          keyword: params.keyword,
          region: params.region,
          lat: params.location?.latitude,
          lng: params.location?.longitude,
        } as Record<string, string | number | boolean | undefined>,
      })

      return data.items
    },
    () => mockAsync(getMapSuggestions(params.keyword), 180),
  )
}

export async function fetchReverseGeocode(point: GeoPoint): Promise<ReverseGeocodeResult> {
  return withApiFallback(
    'map:regeo',
    () =>
      requestData<MapReverseGeocodeResponseData>(API_ENDPOINTS.mapReverseGeocode, {
        query: {
          lat: point.latitude,
          lng: point.longitude,
        } as Record<string, string | number | boolean | undefined>,
      }),
    () => mockAsync(reverseGeocode(point), 180),
  )
}
