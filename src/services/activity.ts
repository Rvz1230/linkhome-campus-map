import {
  findActivity,
  getHomeBundle,
  listActivities,
  queryActivities,
} from '@/mock/database'
import { API_ENDPOINTS } from '@/services/endpoints'
import { withApiFallback } from '@/services/fallback'
import { requestData } from '@/services/http'
import type {
  ActivityDetailResponseData,
  ActivityListQuery,
  ActivityListResponseData,
  HomeResponseData,
} from '@/types/api'
import type { ActivityDetail, ActivitySummary, HomeBundle } from '@/types/domain'
import { mockAsync } from '@/utils/mock'

export async function fetchHomeBundle(): Promise<HomeBundle> {
  return withApiFallback(
    'home',
    () => requestData<HomeResponseData>(API_ENDPOINTS.home),
    () => mockAsync(getHomeBundle(), 220),
  )
}

export async function fetchMapActivities(): Promise<ActivitySummary[]> {
  const query: ActivityListQuery = {
    page: 1,
    pageSize: 20,
  }

  return withApiFallback(
    'activities:list',
    async () => {
      const data = await requestData<ActivityListResponseData>(API_ENDPOINTS.activities, {
        query: {
          ...query,
        },
      })
      return data.items
    },
    () => mockAsync(listActivities(), 180),
  )
}

export async function searchActivities(keyword: string): Promise<ActivitySummary[]> {
  return withApiFallback(
    'activities:search',
    async () => {
      const data = await requestData<ActivityListResponseData>(API_ENDPOINTS.activities, {
        query: {
          page: 1,
          pageSize: 20,
          keyword,
        },
      })
      return data.items
    },
    () => mockAsync(queryActivities(keyword), 160),
  )
}

export async function fetchActivityDetail(id: string): Promise<ActivityDetail> {
  return withApiFallback(
    'activity:detail',
    () => requestData<ActivityDetailResponseData>(API_ENDPOINTS.activityDetail(id)),
    async () => {
      const detail = findActivity(id)

      if (!detail) {
        throw new Error('活动不存在或已下线')
      }

      return mockAsync(detail, 240)
    },
  )
}
