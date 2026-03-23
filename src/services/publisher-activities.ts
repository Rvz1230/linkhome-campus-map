import { API_ENDPOINTS } from '@/services/endpoints'
import { withApiFallback } from '@/services/fallback'
import { requestData } from '@/services/http'
import type {
  ActivityDisplayStatusKey,
  ActivityWorkflowStatusKey,
  CreatePublisherActivityRequest,
  PublisherActivitiesResponseData,
  PublisherActivitySnapshot,
  UpdatePublisherActivityRequest,
} from '@/types/api'
import { mockAsync } from '@/utils/mock'

const STORAGE_KEY = 'linkhome:publisher-activities:v1'

const visibilityStatusLabelMap: Record<ActivityDisplayStatusKey, string> = {
  OPENING: '报名中',
  UPCOMING: '即将开始',
  LIMITED: '名额紧张',
}

const workflowStatusLabelMap = {
  DRAFT: '草稿',
  PENDING_REVIEW: '待审核',
  ONLINE: '已上线',
  OFFLINE: '已下架',
  REJECTED: '已驳回',
} as const

const reviewStatusLabelMap = {
  PENDING: '审核中',
  APPROVED: '已通过',
  REJECTED: '已驳回',
} as const

function statusMeta<Key extends string>(key: Key, label: string) {
  return {
    key,
    label,
  } as const
}

function readStoredPublisherActivities() {
  try {
    const snapshot = uni.getStorageSync(STORAGE_KEY) as PublisherActivitySnapshot[] | null

    if (!Array.isArray(snapshot)) {
      return []
    }

    return snapshot.filter((item): item is PublisherActivitySnapshot => Boolean(item?.id))
  } catch {
    return []
  }
}

function saveStoredPublisherActivities(items: PublisherActivitySnapshot[]) {
  try {
    uni.setStorageSync(STORAGE_KEY, items)
  } catch {
    // 本地缓存只是辅助态，写失败不影响主流程。
  }
}

function sortPublisherActivities(items: PublisherActivitySnapshot[]) {
  return [...items].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
}

function upsertStoredPublisherActivity(snapshot: PublisherActivitySnapshot) {
  const current = readStoredPublisherActivities()
  const next = sortPublisherActivities([
    snapshot,
    ...current.filter((item) => item.id !== snapshot.id),
  ])

  saveStoredPublisherActivities(next)
}

function removeStoredPublisherActivity(activityId: string) {
  const current = readStoredPublisherActivities()
  const next = current.filter((item) => item.id !== activityId)

  saveStoredPublisherActivities(next)
}

function findStoredPublisherActivity(activityId: string) {
  return readStoredPublisherActivities().find((item) => item.id === activityId) ?? null
}

function buildLocalSnapshot(
  payload: CreatePublisherActivityRequest,
  activityId = `publisher-activity-local-${Date.now()}`,
): PublisherActivitySnapshot {
  const now = new Date().toISOString()

  return {
    id: activityId,
    status: statusMeta(payload.status, visibilityStatusLabelMap[payload.status]),
    workflowStatus: statusMeta('DRAFT', workflowStatusLabelMap.DRAFT),
    reviewStatus: statusMeta('PENDING', reviewStatusLabelMap.PENDING),
    title: payload.title,
    summary: payload.summary,
    organizerName: payload.organizerName,
    district: payload.district,
    locationName: payload.locationName,
    latitude: payload.latitude,
    longitude: payload.longitude,
    distanceKm: payload.distanceKm,
    startLabel: payload.startLabel,
    signupCount: 0,
    accentColor: payload.accentColor ?? '#10c2a8',
    feeText: payload.feeText ?? null,
    seatsTotal: payload.seatsTotal ?? null,
    seatsLeft: payload.seatsLeft ?? null,
    hostNote: payload.hostNote ?? null,
    highlights: [...payload.highlights],
    agendaItems: [...payload.agendaItems],
    tags: [...payload.tags],
    schedules: payload.schedules.map((schedule, index) => ({
      id: `${activityId}-schedule-${index + 1}`,
      displayLabel: schedule.displayLabel,
      startAt: schedule.startAt,
    })),
    publisherUserId: null,
    publisherApplicationId: null,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  }
}

function buildLocalUpdatedSnapshot(
  current: PublisherActivitySnapshot,
  payload: UpdatePublisherActivityRequest,
): PublisherActivitySnapshot {
  const now = new Date().toISOString()
  const nextWorkflowKey =
    current.workflowStatus.key === 'PENDING_REVIEW' ? 'PENDING_REVIEW' : 'DRAFT'

  return {
    ...buildLocalSnapshot(payload, current.id),
    workflowStatus: statusMeta(nextWorkflowKey, workflowStatusLabelMap[nextWorkflowKey]),
    reviewStatus: statusMeta('PENDING', reviewStatusLabelMap.PENDING),
    signupCount: current.signupCount,
    publisherUserId: current.publisherUserId,
    publisherApplicationId: current.publisherApplicationId,
    publishedAt: current.publishedAt,
    createdAt: current.createdAt,
    updatedAt: now,
  }
}

function buildLocalSubmittedSnapshot(current: PublisherActivitySnapshot): PublisherActivitySnapshot {
  const now = new Date().toISOString()

  return {
    ...current,
    workflowStatus: statusMeta('PENDING_REVIEW', workflowStatusLabelMap.PENDING_REVIEW),
    reviewStatus: statusMeta('PENDING', reviewStatusLabelMap.PENDING),
    updatedAt: now,
  }
}

function buildLocalTakenDownSnapshot(current: PublisherActivitySnapshot): PublisherActivitySnapshot {
  const now = new Date().toISOString()

  return {
    ...current,
    workflowStatus: statusMeta('OFFLINE', workflowStatusLabelMap.OFFLINE),
    reviewStatus: statusMeta('APPROVED', reviewStatusLabelMap.APPROVED),
    updatedAt: now,
  }
}

function buildLocalRestoredSnapshot(current: PublisherActivitySnapshot): PublisherActivitySnapshot {
  const now = new Date().toISOString()

  return {
    ...current,
    workflowStatus: statusMeta('DRAFT', workflowStatusLabelMap.DRAFT),
    reviewStatus: statusMeta('PENDING', reviewStatusLabelMap.PENDING),
    updatedAt: now,
  }
}

function buildLocalActivitiesQueryResult(workflowStatus?: ActivityWorkflowStatusKey) {
  const items = sortPublisherActivities(readStoredPublisherActivities())

  if (!workflowStatus) {
    return items
  }

  return items.filter((item) => item.workflowStatus.key === workflowStatus)
}

export interface FetchPublisherActivitiesOptions {
  workflowStatus?: ActivityWorkflowStatusKey
}

export async function fetchPublisherActivities(
  options: FetchPublisherActivitiesOptions = {},
): Promise<PublisherActivitySnapshot[]> {
  return withApiFallback(
    'publisher-activities:list',
    async () => {
      const data = await requestData<PublisherActivitiesResponseData>(API_ENDPOINTS.publisherActivities, {
        query: {
          workflowStatus: options.workflowStatus,
        },
      })

      saveStoredPublisherActivities(data.items)
      return data.items
    },
    () => mockAsync(buildLocalActivitiesQueryResult(options.workflowStatus), 140),
  )
}

export async function createPublisherActivity(
  payload: CreatePublisherActivityRequest,
): Promise<PublisherActivitySnapshot> {
  return withApiFallback(
    'publisher-activities:create',
    async () => {
      const data = await requestData<PublisherActivitySnapshot>(API_ENDPOINTS.publisherActivities, {
        method: 'POST',
        body: payload as unknown as Record<string, unknown>,
      })

      upsertStoredPublisherActivity(data)
      return data
    },
    async () => {
      const snapshot = buildLocalSnapshot(payload)
      upsertStoredPublisherActivity(snapshot)
      return mockAsync(snapshot, 180)
    },
  )
}

export async function updatePublisherActivity(
  activityId: string,
  payload: UpdatePublisherActivityRequest,
): Promise<PublisherActivitySnapshot> {
  return withApiFallback(
    'publisher-activities:update',
    async () => {
      const data = await requestData<PublisherActivitySnapshot>(API_ENDPOINTS.publisherActivity(activityId), {
        method: 'PUT',
        body: payload as unknown as Record<string, unknown>,
      })

      upsertStoredPublisherActivity(data)
      return data
    },
    async () => {
      const current = findStoredPublisherActivity(activityId)

      if (!current) {
        throw new Error('本地没有找到该活动草稿')
      }

      const snapshot = buildLocalUpdatedSnapshot(current, payload)
      upsertStoredPublisherActivity(snapshot)
      return mockAsync(snapshot, 180)
    },
  )
}

export async function submitPublisherActivity(activityId: string): Promise<PublisherActivitySnapshot> {
  return withApiFallback(
    'publisher-activities:submit',
    async () => {
      const data = await requestData<PublisherActivitySnapshot>(API_ENDPOINTS.publisherActivitySubmit(activityId), {
        method: 'POST',
      })

      upsertStoredPublisherActivity(data)
      return data
    },
    async () => {
      const current = findStoredPublisherActivity(activityId)

      if (!current) {
        throw new Error('本地没有找到该活动草稿')
      }

      if (current.workflowStatus.key === 'ONLINE') {
        throw new Error('已上线活动请先编辑为草稿后再提交')
      }

      const snapshot = buildLocalSubmittedSnapshot(current)
      upsertStoredPublisherActivity(snapshot)
      return mockAsync(snapshot, 160)
    },
  )
}

export async function takeDownPublisherActivity(activityId: string): Promise<PublisherActivitySnapshot> {
  return withApiFallback(
    'publisher-activities:take-down',
    async () => {
      const data = await requestData<PublisherActivitySnapshot>(API_ENDPOINTS.publisherActivityTakeDown(activityId), {
        method: 'POST',
      })

      upsertStoredPublisherActivity(data)
      return data
    },
    async () => {
      const current = findStoredPublisherActivity(activityId)

      if (!current) {
        throw new Error('本地没有找到该活动')
      }

      if (current.workflowStatus.key !== 'ONLINE') {
        throw new Error('只有已上线活动可以下架')
      }

      const snapshot = buildLocalTakenDownSnapshot(current)
      upsertStoredPublisherActivity(snapshot)
      return mockAsync(snapshot, 160)
    },
  )
}

export async function restorePublisherActivity(activityId: string): Promise<PublisherActivitySnapshot> {
  return withApiFallback(
    'publisher-activities:restore',
    async () => {
      const data = await requestData<PublisherActivitySnapshot>(API_ENDPOINTS.publisherActivityRestore(activityId), {
        method: 'POST',
      })

      upsertStoredPublisherActivity(data)
      return data
    },
    async () => {
      const current = findStoredPublisherActivity(activityId)

      if (!current) {
        throw new Error('本地没有找到该活动')
      }

      if (current.workflowStatus.key !== 'OFFLINE') {
        throw new Error('只有已下架活动可以恢复为草稿')
      }

      const snapshot = buildLocalRestoredSnapshot(current)
      upsertStoredPublisherActivity(snapshot)
      return mockAsync(snapshot, 160)
    },
  )
}

export async function deletePublisherActivity(activityId: string): Promise<PublisherActivitySnapshot> {
  return withApiFallback(
    'publisher-activities:delete',
    async () => {
      const data = await requestData<PublisherActivitySnapshot>(API_ENDPOINTS.publisherActivityDelete(activityId), {
        method: 'POST',
      })

      removeStoredPublisherActivity(activityId)
      return data
    },
    async () => {
      const current = findStoredPublisherActivity(activityId)

      if (!current) {
        throw new Error('本地没有找到该活动')
      }

      if (current.workflowStatus.key === 'ONLINE') {
        throw new Error('已上线活动请先下架后再删除')
      }

      if (current.signupCount > 0) {
        throw new Error('已有报名记录的活动不能删除')
      }

      removeStoredPublisherActivity(activityId)
      return mockAsync(current, 140)
    },
  )
}
