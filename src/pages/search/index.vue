<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { storeToRefs } from 'pinia'
import { onLoad } from '@dcloudio/uni-app'
import FormField from '@/components/common/FormField.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import NearbyCard from '@/components/home/NearbyCard.vue'
import { ROUTES } from '@/constants/routes'
import { useActivityStore } from '@/stores/activity'
import { navigateTo } from '@/utils/router'

const activityStore = useActivityStore()
const { searchResults, currentKeyword } = storeToRefs(activityStore)
const keyword = shallowRef('')

const isEmpty = computed(() => {
  return !activityStore.state.loadingSearch && !activityStore.state.errorMessage && searchResults.value.length === 0
})

function submitSearch() {
  activityStore.runSearch(keyword.value)
}

onLoad((options) => {
  keyword.value = typeof options?.keyword === 'string' ? options.keyword : currentKeyword.value
  activityStore.runSearch(keyword.value)
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="搜索结果" subtitle="按兴趣找到合适的活动" />

    <text class="page-title">搜索结果页</text>
    <text class="page-subtitle">搜索页已经走 service 层，后端接入后可直接替换搜索接口和筛选参数。</text>

    <view class="section card-surface search-panel">
      <FormField
        label="搜索活动"
        :model-value="keyword"
        placeholder="输入社团、运动、工作坊等关键词"
        @update:model-value="keyword = $event"
      />
      <button class="primary-button search-button" @tap="submitSearch">开始搜索</button>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">搜索结果</text>
        <text class="section-link">{{ searchResults.length }} 条</text>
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

      <StatusCard
        v-else-if="isEmpty"
        title="暂时没有匹配结果"
        description="后续可以在这里继续补 no-result、推荐兜底和历史搜索。"
        tone="warning"
      />

      <view v-else class="card-stack">
        <NearbyCard
          v-for="item in searchResults"
          :key="item.id"
          :activity="item"
          @select="navigateTo(ROUTES.detail, { id: $event })"
        />
      </view>
    </view>
  </view>
</template>

<style scoped>
.search-panel {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 24rpx;
}

.search-button {
  width: 100%;
}

.card-stack {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}
</style>
