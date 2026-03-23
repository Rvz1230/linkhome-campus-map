<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import FeedCard from '@/components/home/FeedCard.vue'
import FeaturedBannerCard from '@/components/home/FeaturedBannerCard.vue'
import HeroCard from '@/components/home/HeroCard.vue'
import NearbyCard from '@/components/home/NearbyCard.vue'
import SceneEntry from '@/components/home/SceneEntry.vue'
import { ROUTES } from '@/constants/routes'
import { useHomeStore } from '@/stores/home'
import type { ActivitySummary, FeedItem } from '@/types/domain'
import type { LucideIconName } from '@/types/icon'
import { navigateTo, relaunchTo } from '@/utils/router'

type CategoryKey = 'all' | 'music' | 'sport' | 'food' | 'kids' | 'art'
type SceneTone = 'teal' | 'orange' | 'blue' | 'purple'

const homeStore = useHomeStore()
const { hero, featured, nearby, feed, scenes } = storeToRefs(homeStore)
const selectedCategory = shallowRef<CategoryKey>('all')
const sceneTones: SceneTone[] = ['teal', 'orange', 'blue', 'purple']

const categories: Array<{ key: CategoryKey; label: string; icon: LucideIconName }> = [
  { key: 'all', label: '全部', icon: 'LayoutGrid' },
  { key: 'music', label: '音乐', icon: 'Music2' },
  { key: 'sport', label: '运动', icon: 'Dumbbell' },
  { key: 'food', label: '美食', icon: 'UtensilsCrossed' },
  { key: 'kids', label: '亲子', icon: 'Baby' },
  { key: 'art', label: '文化', icon: 'Palette' },
]

function getCategoryIconColor(category: CategoryKey) {
  if (selectedCategory.value === category) {
    return '#ffffff'
  }

  if (category === 'food') {
    return '#e05628'
  }

  if (category === 'art') {
    return '#1d4ed8'
  }

  if (category === 'kids') {
    return '#6d28d9'
  }

  return '#0a9e88'
}

function matchesCategory(item: ActivitySummary | FeedItem, category: CategoryKey) {
  if (category === 'all') {
    return true
  }

  // 首页分类不是严格标签筛选，而是对标题、摘要和标签做轻量命中，让 mock 数据也能像真实运营流一样工作。
  const summary = 'summary' in item ? item.summary : ''
  const description = 'description' in item ? item.description : ''
  const haystack = [
    item.title,
    summary,
    description,
    'tags' in item ? item.tags.join(' ') : '',
  ]
    .join(' ')
    .toLowerCase()

  const needles: Record<Exclude<CategoryKey, 'all'>, string[]> = {
    music: ['音乐', '爵士', '歌'],
    sport: ['运动', '跑', '骑行'],
    food: ['美食', '咖啡', '吃', '烹饪'],
    kids: ['亲子', '儿童', '家庭'],
    art: ['文化', '摄影', '文艺', '阅读'],
  }

  return needles[category].some((needle) => haystack.includes(needle))
}

const visibleNearby = computed(() => {
  const filtered = nearby.value.filter((item) => matchesCategory(item, selectedCategory.value))
  // 一旦筛空就回退到原列表，避免首页因为某个分类没有命中而整块变空。
  return filtered.length ? filtered : nearby.value
})

const visibleFeed = computed(() => {
  const filtered = feed.value.filter((item) => matchesCategory(item, selectedCategory.value))
  return filtered.length ? filtered : feed.value
})

function selectCategory(category: CategoryKey) {
  selectedCategory.value = category
}

function openDetail(id: string) {
  navigateTo(ROUTES.detail, { id })
}

function openFeatured() {
  const firstActivity = visibleNearby.value[0]
  if (firstActivity) {
    openDetail(firstActivity.id)
  }
}

function openFeed(item: FeedItem) {
  if (item.activityId) {
    openDetail(item.activityId)
    return
  }

  // 运营 feed 里没有 activityId 的卡片只做导流，直接回到地图页更符合当前信息架构。
  relaunchTo(ROUTES.map)
}

function openScene(path: string, query?: Record<string, string>) {
  navigateTo(path, query)
}

onShow(() => {
  homeStore.loadHome()
})
</script>

<template>
  <view class="page-shell">
    <StatusCard
      v-if="homeStore.state.loading && !hero"
      title="首页骨架加载中"
      description="正在从 mock service 组合首页主链路。"
      tone="info"
    />

    <StatusCard
      v-else-if="homeStore.state.errorMessage"
      :title="homeStore.state.errorMessage"
      description="首页数据已从页面静态数据抽离，后面可直接接真实接口。"
      tone="error"
      action-label="重新加载"
      @action="homeStore.loadHome(true)"
    />

    <template v-else-if="hero && featured">
      <HeroCard :hero="hero" @message="navigateTo(ROUTES.messageSettings)" />

      <view class="section">
        <view class="home-search card-surface" @tap="navigateTo(ROUTES.search)">
          <view class="home-search-left">
            <AppIcon class="home-search-icon" name="Search" :size="26" color="#0a9e88" />
            <text class="home-search-text">搜索活动、地点、主办方</text>
          </view>
          <view class="home-search-map" @tap.stop="relaunchTo(ROUTES.map)">
            <AppIcon class="home-search-map-icon" name="MapPin" :size="24" color="#0a9e88" />
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">场景入口</text>
          <text class="section-link" @tap="relaunchTo(ROUTES.map)">快速发现</text>
        </view>
        <view class="home-scenes">
          <SceneEntry
            v-for="(scene, index) in scenes"
            :key="scene.id"
            :item="scene"
            :tone="sceneTones[index % sceneTones.length]"
            @select="openScene($event.targetPath, $event.query)"
          />
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">热门分类</text>
          <text class="section-link">筛选活动</text>
        </view>
        <view class="home-cats">
          <view
            v-for="item in categories"
            :key="item.key"
            class="home-cat"
            :class="{ 'home-cat-active': selectedCategory === item.key }"
            @tap="selectCategory(item.key)"
          >
            <AppIcon class="home-cat-icon" :name="item.icon" :size="18" :color="getCategoryIconColor(item.key)" />
            <text class="home-cat-label">{{ item.label }}</text>
          </view>
        </view>
      </view>

      <view class="section">
        <FeaturedBannerCard :banner="featured" @action="openFeatured" />
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">附近好活动</text>
          <view class="section-link section-link-icon" @tap="relaunchTo(ROUTES.map)">
            <text>地图</text>
            <AppIcon name="ArrowRight" :size="16" color="#0a9e88" />
          </view>
        </view>
        <view class="home-rail">
          <FeedCard
            v-for="item in visibleFeed"
            :key="item.id"
            :item="item"
            @action="openFeed"
          />
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">热门报名中</text>
          <text class="section-link" @tap="navigateTo(ROUTES.search)">查看更多</text>
        </view>
        <view class="home-list">
          <NearbyCard
            v-for="item in visibleNearby"
            :key="item.id"
            :activity="item"
            @select="openDetail"
          />
        </view>
      </view>
    </template>

    <BottomNav current="home" />
  </view>
</template>

<style scoped>
.home-search {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  min-height: 88rpx;
  padding: 0 18rpx;
}

.home-search-left {
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex: 1;
  color: var(--lh-text-muted);
}

.home-scenes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14rpx;
}

.home-search-icon,
.home-search-map-icon {
  width: 26rpx;
  height: 26rpx;
}

.home-search-text {
  font-size: 24rpx;
  color: var(--lh-text-soft);
}

.home-search-map {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58rpx;
  height: 58rpx;
  border-radius: 18rpx;
  background: var(--lh-primary-soft);
}

.home-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.home-cat {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-height: 46rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 1rpx solid rgba(26, 38, 51, 0.06);
  color: var(--lh-text-muted);
}

.home-cat-active {
  background: var(--lh-primary);
  color: #ffffff;
  border-color: rgba(16, 194, 168, 0.14);
}

.home-cat-icon {
  width: 18rpx;
  height: 18rpx;
}

.home-cat-label {
  font-size: 20rpx;
  font-weight: 600;
}

.section-link-icon {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
}

.home-rail {
  display: flex;
  gap: 14rpx;
  overflow-x: auto;
  padding-bottom: 6rpx;
  scrollbar-width: none;
}

.home-rail::-webkit-scrollbar {
  display: none;
}

.home-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}
</style>
