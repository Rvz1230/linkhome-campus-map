import { defineStore } from 'pinia'
import { reactive, shallowRef } from 'vue'
import { fetchMySignups, fetchSignupDraft, submitSignup } from '@/services/signup'
import { fetchActivityDetail } from '@/services/activity'
import type { SignupFormDraft, SignupPayload, SignupRecord } from '@/types/domain'

export const useSignupStore = defineStore('signup', () => {
  const draft = shallowRef<SignupFormDraft | null>(null)
  const mySignups = shallowRef<SignupRecord[]>([])
  const latestRecord = shallowRef<SignupRecord | null>(null)
  const state = reactive({
    loadingDraft: false,
    submitting: false,
    loadingRecords: false,
    errorMessage: '',
  })

  async function loadDraft(activityId: string) {
    state.loadingDraft = true
    state.errorMessage = ''

    try {
      draft.value = await fetchSignupDraft(activityId)
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '报名草稿加载失败'
    } finally {
      state.loadingDraft = false
    }
  }

  async function submit(payload: SignupPayload) {
    state.submitting = true
    state.errorMessage = ''

    try {
      const detail = await fetchActivityDetail(payload.activityId)
      const record = await submitSignup(payload, {
        activityTitle: detail.title,
        scheduleLabel: detail.startAt,
      })
      latestRecord.value = record
      // 最新报名要同步进列表态，这样成功页和“我的报名”看到的都是同一条结果。
      mySignups.value = latestRecord.value ? [latestRecord.value, ...mySignups.value] : mySignups.value
      return latestRecord.value
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '报名提交失败'
      throw error
    } finally {
      state.submitting = false
    }
  }

  async function loadMySignups(force = false) {
    if (mySignups.value.length > 0 && !force) {
      return
    }

    state.loadingRecords = true
    state.errorMessage = ''

    try {
      mySignups.value = await fetchMySignups()
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '报名记录加载失败'
    } finally {
      state.loadingRecords = false
    }
  }

  return {
    draft,
    mySignups,
    latestRecord,
    state,
    loadDraft,
    submit,
    loadMySignups,
  }
})
