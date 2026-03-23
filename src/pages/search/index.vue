<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { storeToRefs } from 'pinia'
import { onLoad } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import NearbyCard from '@/components/home/NearbyCard.vue'
import { ROUTES } from '@/constants/routes'
import { useActivityStore } from '@/stores/activity'
import { navigateTo } from '@/utils/router'

const activityStore = useActivityStore()
const { searchResults, currentKeyword } = storeToRefs(activityStore)
const keyword = shallowRef('')

const historyTags = ['音乐', '晨跑', '文艺', '美食', '摄影', '工作坊']

const isEmpty = computed(() => {
  return !activityStore.state.loadingSearch && !activityStore.state.errorMessage && searchResults.value.length === 0
})

function submitSearch() {
  activityStore.runSearch(keyword.value)
}

function clearKeyword() {
  keyword.value = ''
  activityStore.runSearch('')
}

function handleInput(event: Event) {
  const payload = event as Event & {
    detail?: {
      value?: string
    }
  }

  const value = payload.detail?.value
  keyword.value = value == null ? '' : value
}

onLoad((options) => {
  // 进入搜索页时先用路由参数或上一次关键词回填，再立刻执行一次搜索，保证输入框和结果一致。
  keyword.value = typeof options?.keyword === 'string' ? options.keyword : currentKeyword.value
  activityStore.runSearch(keyword.value)
})
</script>

<template>
  <view class="page-shell search-shell">
    <view class="search-bar card-surface">
      <view class="search-input-wrap">
        <AppIcon class="search-icon" name="Search" :size="22" color="#0a9e88" />
        <input
          class="search-input"
          :value="keyword"
          placeholder="搜索活动、地点、主办方"
          placeholder-class="search-placeholder"
          confirm-type="search"
          @input="handleInput"
          @confirm="submitSearch"
        />
        <view v-if="keyword" class="search-clear" @tap="clearKeyword">
          <AppIcon name="X" :size="18" color="#0a9e88" />
        </view>
      </view>
      <text class="search-cancel" @tap="navigateTo(ROUTES.map)">取消</text>
    </view>

    <view class="section search-history">
      <text class="section-title">历史搜索</text>
      <view class="search-chip-row">
        <text v-for="tag in historyTags" :key="tag" class="search-chip" @tap="keyword = tag; submitSearch()">
          {{ tag }}
        </text>
      </view>
    </view>

    <StatusCard
      v-if="activityStore.state.loadingSearch"
      title="搜索中"
      description="正在根据关键词从 mock 数据中组合结果。"
      tone="info"
    />

    <StatusCard
      v-else-if="activityStore.state.errorMessage"
      :title="activityStore.state.errorMessage"
      description="搜索 service 层已独立，后续直接切换到真实接口。"
      tone="error"
      action-label="重新搜索"
      @action="submitSearch"
    />

    <template v-else>
      <view v-if="isEmpty" class="search-empty card-surface">
        <view class="search-empty-icon">
          <AppIcon name="Search" :size="42" color="#0a9e88" />
        </view>
        <text class="search-empty-title">没有找到相关活动</text>
        <text class="search-empty-copy">换个关键词试试，或者看看附近的其他活动。</text>
        <button class="primary-button search-empty-button" @tap="navigateTo(ROUTES.home)">
          浏览全部活动
        </button>
        <view class="search-empty-link search-empty-link-icon" @tap="navigateTo(ROUTES.publish)">
          <text>找不到？自己来发布一个</text>
          <AppIcon name="ArrowRight" :size="16" color="#0a9e88" />
        </view>
      </view>

      <view v-else class="section search-results">
        <view class="section-header">
          <text class="section-title">搜索结果</text>
          <text class="section-link">{{ searchResults.length }} 条</text>
        </view>
        <view class="search-list">
          <NearbyCard
            v-for="item in searchResults"
            :key="item.id"
            :activity="item"
            @select="navigateTo(ROUTES.detail, { id: $event })"
          />
        </view>
      </view>
    </template>

    <BottomNav current="map" />
  </view>
</template>

<style scoped>
.search-shell {
  padding-bottom: calc(188rpx + env(safe-area-inset-bottom));
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx;
  border-radius: 40rpx;
}

.search-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-height: 72rpx;
  padding: 0 16rpx;
  border-radius: 24rpx;
  background: var(--lh-bg);
  border: 1rpx solid rgba(16, 194, 168, 0.16);
}

.search-icon,
.search-clear {
  width: 22rpx;
  height: 22rpx;
}

.search-input {
  flex: 1;
  font-size: 24rpx;
  color: var(--lh-text);
}

.search-placeholder {
  color: var(--lh-text-soft);
}

.search-cancel {
  font-size: 24rpx;
  color: var(--lh-primary-strong);
  font-weight: 700;
}

.search-history {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.search-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.search-chip {
  display: inline-flex;
  align-items: center;
  min-height: 40rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 1rpx solid rgba(26, 38, 51, 0.06);
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.search-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  padding: 48rpx 32rpx;
  text-align: center;
  border-radius: 40rpx;
}

.search-empty-icon {
  width: 42rpx;
  height: 42rpx;
}

.search-empty-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.search-empty-copy {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.search-empty-button {
  width: 100%;
}

.search-empty-link {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-primary-strong);
}

.search-empty-link-icon {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
}

.search-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}
</style>
