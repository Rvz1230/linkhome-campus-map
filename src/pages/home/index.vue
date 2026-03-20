<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import BottomNav from '@/components/common/BottomNav.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import FeedCard from '@/components/home/FeedCard.vue'
import HeroCard from '@/components/home/HeroCard.vue'
import NearbyCard from '@/components/home/NearbyCard.vue'
import SceneEntry from '@/components/home/SceneEntry.vue'
import { ROUTES } from '@/constants/routes'
import { useHomeStore } from '@/stores/home'
import type { FeedItem, SceneShortcut } from '@/types/domain'
import { navigateTo, relaunchTo } from '@/utils/router'

const homeStore = useHomeStore()
const { hero, scenes, nearby, feed } = storeToRefs(homeStore)

function openScene(item: SceneShortcut) {
  navigateTo(item.targetPath, item.query)
}

function openDetail(id: string) {
  navigateTo(ROUTES.detail, { id })
}

function openFeed(item: FeedItem) {
  if (item.activityId) {
    openDetail(item.activityId)
    return
  }

  relaunchTo(ROUTES.map)
}

onShow(() => {
  homeStore.loadHome()
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="邻聚里" subtitle="附近活动，今天就能出发" :show-back="false" />

    <HeroCard
      v-if="hero"
      :hero="hero"
      @primary-action="relaunchTo(ROUTES.map)"
      @secondary-action="navigateTo(ROUTES.mySignups)"
    />

    <StatusCard
      v-else-if="homeStore.state.loading"
      title="首页骨架加载中"
      description="正在通过 mock service 组合主链路数据。"
      tone="info"
    />

    <StatusCard
      v-else-if="homeStore.state.errorMessage"
      :title="homeStore.state.errorMessage"
      description="先保留 service 层边界，后续可直接替换成真实接口。"
      tone="error"
      action-label="重新加载"
      @action="homeStore.loadHome(true)"
    />

    <view class="section">
      <view class="section-header">
        <text class="section-title">按场景找活动</text>
        <text class="section-link">进入分类</text>
      </view>
      <view class="scene-grid">
        <SceneEntry
          v-for="item in scenes"
          :key="item.id"
          :item="item"
          @select="openScene"
        />
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">附近可报名</text>
        <text class="section-link" @tap="relaunchTo(ROUTES.map)">查看全部</text>
      </view>
      <view class="card-stack">
        <NearbyCard
          v-for="item in nearby"
          :key="item.id"
          :activity="item"
          @select="openDetail"
        />
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">推荐动态</text>
        <text class="section-link">继续浏览</text>
      </view>
      <view class="card-stack">
        <FeedCard
          v-for="item in feed"
          :key="item.id"
          :item="item"
          @action="openFeed"
        />
      </view>
    </view>

    <BottomNav current="home" />
  </view>
</template>

<style scoped>
.card-stack {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.scene-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}
</style>
