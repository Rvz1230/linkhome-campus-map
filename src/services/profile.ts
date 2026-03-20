import {
  getMessageSettings,
  getUserProfile,
  saveMessageSettings,
} from '@/mock/database'
import { API_ENDPOINTS } from '@/services/endpoints'
import { withApiFallback } from '@/services/fallback'
import { requestData } from '@/services/http'
import type {
  MeProfileResponseData,
  MessageSettingsResponseData,
  UpdateMessageSettingsRequest,
  UpdateMessageSettingsResponseData,
} from '@/types/api'
import type { MessageSetting, UserProfile } from '@/types/domain'
import { mockAsync } from '@/utils/mock'

export async function fetchUserProfile(): Promise<UserProfile> {
  return withApiFallback(
    'me:profile',
    () => requestData<MeProfileResponseData>(API_ENDPOINTS.meProfile),
    () => mockAsync(getUserProfile(), 120),
  )
}

export async function fetchMessageSettings(): Promise<MessageSetting[]> {
  return withApiFallback(
    'me:message-settings',
    async () => {
      const data = await requestData<MessageSettingsResponseData>(API_ENDPOINTS.messageSettings)
      return data.settings
    },
    () => mockAsync(getMessageSettings(), 120),
  )
}

export async function updateMessageSettings(
  settings: MessageSetting[],
): Promise<MessageSetting[]> {
  return withApiFallback(
    'me:update-message-settings',
    async () => {
      const data = await requestData<UpdateMessageSettingsResponseData>(API_ENDPOINTS.messageSettings, {
        method: 'PUT',
        body: {
          settings: settings.map<UpdateMessageSettingsRequest['settings'][number]>((item) => ({
            key: item.key,
            enabled: item.enabled,
          })),
        },
      })
      return data.settings
    },
    () => mockAsync(saveMessageSettings(settings), 180),
  )
}
