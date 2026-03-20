import { defineStore } from 'pinia'
import { reactive, shallowRef } from 'vue'
import {
  fetchActivityDetail,
  fetchMapActivities,
  searchActivities,
} from '@/services/activity'
import type { ActivityDetail, ActivitySummary } from '@/types/domain'

export const useActivityStore = defineStore('activity', () => {
  const mapActivities = shallowRef<ActivitySummary[]>([])
  const searchResults = shallowRef<ActivitySummary[]>([])
  const currentDetail = shallowRef<ActivityDetail | null>(null)
  const currentKeyword = shallowRef('')
  const state = reactive({
    loadingMap: false,
    loadingSearch: false,
    loadingDetail: false,
    errorMessage: '',
  })

  async function loadMapActivities(force = false) {
    if (mapActivities.value.length > 0 && !force) {
      return
    }

    state.loadingMap = true
    state.errorMessage = ''

    try {
      mapActivities.value = await fetchMapActivities()
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '地图数据加载失败'
    } finally {
      state.loadingMap = false
    }
  }

  async function runSearch(keyword: string) {
    currentKeyword.value = keyword
    state.loadingSearch = true
    state.errorMessage = ''

    try {
      searchResults.value = await searchActivities(keyword)
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '搜索失败'
    } finally {
      state.loadingSearch = false
    }
  }

  async function loadDetail(id: string) {
    state.loadingDetail = true
    state.errorMessage = ''

    try {
      currentDetail.value = await fetchActivityDetail(id)
    } catch (error) {
      currentDetail.value = null
      state.errorMessage = error instanceof Error ? error.message : '详情加载失败'
    } finally {
      state.loadingDetail = false
    }
  }

  return {
    mapActivities,
    searchResults,
    currentDetail,
    currentKeyword,
    state,
    loadMapActivities,
    runSearch,
    loadDetail,
  }
})
