<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import { useSignupStore } from '@/stores/signup'

const signupStore = useSignupStore()
const { mySignups } = storeToRefs(signupStore)

onShow(() => {
  signupStore.loadMySignups()
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="我的报名" subtitle="查看审核状态与下一步动作" />

    <text class="page-title">我的报名</text>
    <text class="page-subtitle">集中查看审核状态、活动时间和后续提醒。</text>

    <StatusCard
      v-if="signupStore.state.loadingRecords"
      title="报名记录加载中"
      description="正在从独立 signup service 拉取你的报名列表。"
      tone="info"
    />

    <StatusCard
      v-else-if="signupStore.state.errorMessage"
      :title="signupStore.state.errorMessage"
      description="报名列表也已从页面静态数据中抽离。"
      tone="error"
    />

    <StatusCard
      v-else-if="mySignups.length === 0"
      title="还没有报名记录"
      description="后续可以在这里衔接 empty/no-result 状态页。"
      tone="warning"
    />

    <view v-else class="section signup-stack">
      <view v-for="item in mySignups" :key="item.id" class="signup-card card-surface">
        <text class="signup-title">{{ item.activityTitle }}</text>
        <text class="signup-time">{{ item.scheduleLabel }} · {{ item.submittedAt }}</text>
        <text class="pill">{{ item.status }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.signup-stack {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.signup-card {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 24rpx;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfd 100%);
}

.signup-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.signup-time {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}
</style>
