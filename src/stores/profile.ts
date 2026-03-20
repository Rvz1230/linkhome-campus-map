import { defineStore } from 'pinia'
import { reactive, shallowRef } from 'vue'
import {
  fetchMessageSettings,
  fetchUserProfile,
  updateMessageSettings,
} from '@/services/profile'
import type { MessageSetting, UserProfile } from '@/types/domain'

export const useProfileStore = defineStore('profile', () => {
  const profile = shallowRef<UserProfile | null>(null)
  const messageSettings = shallowRef<MessageSetting[]>([])
  const state = reactive({
    loadingProfile: false,
    loadingSettings: false,
    savingSettings: false,
    errorMessage: '',
  })

  async function loadProfile(force = false) {
    if (profile.value && !force) {
      return
    }

    state.loadingProfile = true
    state.errorMessage = ''

    try {
      profile.value = await fetchUserProfile()
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '个人信息加载失败'
    } finally {
      state.loadingProfile = false
    }
  }

  async function loadMessageSettings(force = false) {
    if (messageSettings.value.length > 0 && !force) {
      return
    }

    state.loadingSettings = true
    state.errorMessage = ''

    try {
      messageSettings.value = await fetchMessageSettings()
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '消息设置加载失败'
    } finally {
      state.loadingSettings = false
    }
  }

  async function toggleMessageSetting(key: string, enabled: boolean) {
    const nextSettings = messageSettings.value.map((item) => {
      return item.key === key ? { ...item, enabled } : item
    })

    state.savingSettings = true
    state.errorMessage = ''

    try {
      messageSettings.value = await updateMessageSettings(nextSettings)
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '消息设置保存失败'
    } finally {
      state.savingSettings = false
    }
  }

  return {
    profile,
    messageSettings,
    state,
    loadProfile,
    loadMessageSettings,
    toggleMessageSetting,
  }
})
