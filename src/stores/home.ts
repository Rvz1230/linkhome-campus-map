import { defineStore } from 'pinia'
import { reactive, shallowRef } from 'vue'
import { fetchHomeBundle } from '@/services/activity'
import type {
  ActivitySummary,
  FeedItem,
  FeaturedBanner,
  HeroBanner,
  SceneShortcut,
} from '@/types/domain'

export const useHomeStore = defineStore('home', () => {
  const hero = shallowRef<HeroBanner | null>(null)
  const featured = shallowRef<FeaturedBanner | null>(null)
  const scenes = shallowRef<SceneShortcut[]>([])
  const nearby = shallowRef<ActivitySummary[]>([])
  const feed = shallowRef<FeedItem[]>([])
  const state = reactive({
    loading: false,
    loaded: false,
    errorMessage: '',
  })

  async function loadHome(force = false) {
    if (state.loaded && !force) {
      return
    }

    state.loading = true
    state.errorMessage = ''

    try {
      const bundle = await fetchHomeBundle()
      hero.value = bundle.hero
      featured.value = bundle.featured
      scenes.value = bundle.scenes
      nearby.value = bundle.nearby
      feed.value = bundle.feed
      state.loaded = true
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '首页加载失败'
    } finally {
      state.loading = false
    }
  }

  return {
    hero,
    featured,
    scenes,
    nearby,
    feed,
    state,
    loadHome,
  }
})
