<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import { ROUTES } from '@/constants/routes'
import { useSignupStore } from '@/stores/signup'
import { relaunchTo, navigateTo } from '@/utils/router'

const signupStore = useSignupStore()
const { latestRecord } = storeToRefs(signupStore)

const successDescription = computed(() => {
  if (!latestRecord.value) {
    return '报名已经提交，后续可以从“我的报名”继续跟进审核结果。'
  }

  return `你已成功提交 ${latestRecord.value.activityTitle}，当前状态为 ${latestRecord.value.status}。`
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="报名成功" subtitle="回流到报名记录与后续提醒" />

    <StatusCard
      title="报名提交成功"
      :description="successDescription"
      tone="success"
    />

    <view class="section card-surface success-panel">
      <text class="success-title">下一步建议</text>
      <text class="success-copy">这里已经是完整主链路的一环，后续可以继续补订阅消息、分享邀人和扫码核销。</text>
      <button class="primary-button success-button" @tap="navigateTo(ROUTES.mySignups)">
        去看我的报名
      </button>
      <button class="secondary-button success-button" @tap="relaunchTo(ROUTES.home)">
        返回首页
      </button>
    </view>
  </view>
</template>

<style scoped>
.success-panel {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
}

.success-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.success-copy {
  font-size: 24rpx;
  line-height: 1.7;
  color: var(--lh-text-muted);
}

.success-button {
  width: 100%;
}
</style>
