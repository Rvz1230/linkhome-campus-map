import { API_ENDPOINTS } from '@/services/endpoints'
import { withApiFallback } from '@/services/fallback'
import { requestData } from '@/services/http'
import type {
  CreatePublisherApplicationRequest,
  CreatePublisherApplicationResponseData,
  PublisherApplicationSnapshot,
  PublisherApplicationsMeResponseData,
} from '@/types/api'
import { mockAsync } from '@/utils/mock'

const STORAGE_KEY = 'linkhome:publisher-application:latest'

function readStoredPublisherApplication() {
  try {
    const snapshot = uni.getStorageSync(STORAGE_KEY) as PublisherApplicationSnapshot | null

    if (!snapshot || typeof snapshot !== 'object') {
      return null
    }

    return snapshot
  } catch {
    return null
  }
}

function saveStoredPublisherApplication(snapshot: PublisherApplicationSnapshot) {
  try {
    uni.setStorageSync(STORAGE_KEY, snapshot)
  } catch {
    // 本地镜像只是辅助态，写失败不阻塞主流程。
  }
}

function clearStoredPublisherApplication() {
  try {
    uni.removeStorageSync(STORAGE_KEY)
  } catch {
    // 同上。
  }
}

function buildLocalSnapshot(
  payload: CreatePublisherApplicationRequest,
): PublisherApplicationSnapshot {
  const now = new Date().toISOString()

  return {
    id: `publisher-local-${Date.now()}`,
    status: {
      key: 'PENDING',
      label: '审核中',
    },
    subjectType: payload.subjectType,
    subjectName: payload.subjectName,
    organizationName: payload.organizationName,
    materials: [...payload.materials],
    publishQuota: payload.publishQuota,
    reviewedAt: null,
    rejectReason: null,
    submittedAt: now,
    updatedAt: now,
  }
}

export async function fetchPublisherApplicationLatest(): Promise<PublisherApplicationSnapshot | null> {
  return withApiFallback(
    'publisher-applications:me',
    async () => {
      const data = await requestData<PublisherApplicationsMeResponseData>(
        API_ENDPOINTS.publisherApplicationsMe,
      )

      if (data.latest) {
        saveStoredPublisherApplication(data.latest)
      } else {
        clearStoredPublisherApplication()
      }

      return data.latest
    },
    () => mockAsync(readStoredPublisherApplication(), 120),
  )
}

export async function submitPublisherApplication(
  payload: CreatePublisherApplicationRequest,
): Promise<PublisherApplicationSnapshot> {
  return withApiFallback(
    'publisher-applications:create',
    async () => {
      const data = await requestData<CreatePublisherApplicationResponseData>(
        API_ENDPOINTS.publisherApplications,
        {
          method: 'POST',
          body: payload as unknown as Record<string, unknown>,
        },
      )

      saveStoredPublisherApplication(data)
      return data
    },
    async () => {
      const snapshot = buildLocalSnapshot(payload)
      saveStoredPublisherApplication(snapshot)
      return mockAsync(snapshot, 180)
    },
  )
}
