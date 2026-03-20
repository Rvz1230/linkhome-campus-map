import {
  appendSignupRecord,
  getSignupDraft,
  listSignupRecords,
} from '@/mock/database'
import { API_ENDPOINTS } from '@/services/endpoints'
import { withApiFallback } from '@/services/fallback'
import { requestData } from '@/services/http'
import type {
  CreateSignupRequest,
  CreateSignupResponseData,
  MySignupsResponseData,
  SignupDraftResponseData,
} from '@/types/api'
import type { SignupFormDraft, SignupPayload, SignupRecord } from '@/types/domain'
import { mockAsync } from '@/utils/mock'

export async function fetchSignupDraft(activityId: string): Promise<SignupFormDraft> {
  return withApiFallback(
    'signup:draft',
    () => requestData<SignupDraftResponseData>(API_ENDPOINTS.signupDraft(activityId)),
    () => mockAsync(getSignupDraft(), 100),
  )
}

export async function submitSignup(
  payload: SignupPayload,
  meta: {
    activityTitle: string
    scheduleLabel: string
  },
): Promise<SignupRecord> {
  return withApiFallback(
    'signup:create',
    () =>
      requestData<CreateSignupResponseData>(API_ENDPOINTS.signups, {
        method: 'POST',
        body: {
          ...(payload as CreateSignupRequest),
        },
      }),
    async () => {
      const record: SignupRecord = {
        id: `signup-${Date.now()}`,
        activityId: payload.activityId,
        activityTitle: meta.activityTitle,
        submittedAt: '刚刚',
        scheduleLabel: meta.scheduleLabel,
        status: '待审核',
      }

      appendSignupRecord(record)

      return mockAsync(record, 260)
    },
  )
}

export async function fetchMySignups(): Promise<SignupRecord[]> {
  return withApiFallback(
    'me:signups',
    async () => {
      const data = await requestData<MySignupsResponseData>(API_ENDPOINTS.mySignups)
      return data.items
    },
    () => mockAsync(listSignupRecords(), 180),
  )
}
