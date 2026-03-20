<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { onLoad } from '@dcloudio/uni-app'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import { ROUTES } from '@/constants/routes'
import { useActivityStore } from '@/stores/activity'
import { formatDistance, formatSeatsLeft } from '@/utils/format'
import { navigateTo } from '@/utils/router'

const activityStore = useActivityStore()
const { currentDetail } = storeToRefs(activityStore)

const infoPills = computed(() => {
  if (!currentDetail.value) {
    return []
  }

  return [
    currentDetail.value.status,
    formatDistance(currentDetail.value.distanceKm),
    formatSeatsLeft(currentDetail.value.seatsLeft),
  ]
})

onLoad((options) => {
  const id = typeof options?.id === 'string' ? options.id : ''

  if (id) {
    activityStore.loadDetail(id)
  }
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="活动详情" subtitle="报名之前先看清信息" />

    <StatusCard
      v-if="activityStore.state.loadingDetail"
      title="活动详情加载中"
      description="正在读取 mock service 中的完整详情数据。"
      tone="info"
    />

    <StatusCard
      v-else-if="activityStore.state.errorMessage"
      :title="activityStore.state.errorMessage"
      description="详情页和报名页已拆成独立路由，后端接入只需替换 service。"
      tone="error"
      action-label="回到首页"
      @action="navigateTo(ROUTES.home)"
    />

    <template v-else-if="currentDetail">
      <view class="detail-header card-surface">
        <view class="detail-header-top">
          <text class="pill" v-for="item in infoPills" :key="item">{{ item }}</text>
        </view>
        <text class="detail-title">{{ currentDetail.title }}</text>
        <text class="detail-summary">{{ currentDetail.summary }}</text>
        <view class="detail-meta">
          <text class="detail-meta-item">{{ currentDetail.organizer }}</text>
          <text class="detail-meta-item">{{ currentDetail.startAt }}</text>
          <text class="detail-meta-item">{{ currentDetail.locationName }}</text>
        </view>
      </view>

      <view class="section card-surface detail-section">
        <text class="section-title">活动亮点</text>
        <text v-for="item in currentDetail.highlights" :key="item" class="detail-list-item">
          {{ item }}
        </text>
      </view>

      <view class="section card-surface detail-section">
        <text class="section-title">流程安排</text>
        <text v-for="item in currentDetail.agenda" :key="item" class="detail-list-item">
          {{ item }}
        </text>
      </view>

      <view class="section card-surface detail-section">
        <text class="section-title">主理人备注</text>
        <text class="detail-host-note">{{ currentDetail.hostNote }}</text>
        <text class="detail-fee">{{ currentDetail.feeText }}</text>
      </view>

      <view class="detail-footer card-surface">
        <view class="detail-footer-copy">
          <text class="detail-footer-title">准备报名这场活动？</text>
          <text class="detail-footer-text">报名成功页和“我的报名”已经预留好了主链路出口。</text>
        </view>
        <button
          class="primary-button detail-footer-button"
          @tap="navigateTo(ROUTES.apply, { id: currentDetail.id })"
        >
          去填写报名表
        </button>
      </view>
    </template>
  </view>
</template>

<style scoped>
.detail-header,
.detail-section,
.detail-footer {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
}

.detail-header {
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfd 100%);
}

.detail-header-top {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.detail-title {
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.22;
  color: var(--lh-text);
}

.detail-summary,
.detail-host-note,
.detail-footer-text {
  font-size: 23rpx;
  line-height: 1.65;
  color: var(--lh-text-muted);
}

.detail-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.detail-meta-item,
.detail-list-item,
.detail-fee {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}

.detail-footer-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.detail-footer-button {
  width: 100%;
}
</style>
