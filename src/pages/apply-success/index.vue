<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import AppIcon from '@/components/common/AppIcon.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import { ROUTES } from '@/constants/routes'
import { useSignupStore } from '@/stores/signup'
import { relaunchTo, navigateTo } from '@/utils/router'
import { resolveActivityIconName } from '@/utils/activity-icon'

const signupStore = useSignupStore()
const { latestRecord } = storeToRefs(signupStore)

// 成功页的票据内容直接跟最新报名记录绑定，避免页面里再出现硬编码占位值。
const successDateLabel = computed(() => {
  const submittedAt = latestRecord.value?.submittedAt
  return submittedAt == null ? '刚刚' : submittedAt
})

const successCode = computed(() => {
  if (!latestRecord.value) {
    return 'LJ-0000'
  }

  return `LJ-${latestRecord.value.id.replace(/^signup-/, '')}`
})

const successDescription = computed(() => {
  if (!latestRecord.value) {
    return '报名已经提交，后续可以从“我的报名”继续跟进审核结果。'
  }

  return `你已成功提交 ${latestRecord.value.activityTitle}，当前状态为 ${latestRecord.value.status}。`
})
</script>

<template>
  <view class="page-shell success-shell">
    <StatusCard
      title="报名提交成功"
      :description="successDescription"
      tone="success"
    />

    <view class="success-banner card-surface">
      <view class="success-badge">
        <AppIcon name="CircleCheckBig" :size="36" color="#ffffff" />
      </view>
      <text class="success-title">报名成功！</text>
      <text class="success-copy">已设置活动提醒，请提前 10 分钟凭码入场。</text>
    </view>

    <view v-if="latestRecord" class="ticket-card card-surface">
      <view class="ticket-head">
        <view class="ticket-icon">
          <AppIcon :name="resolveActivityIconName(latestRecord.activityTitle)" :size="30" color="#ffffff" />
        </view>
        <view class="ticket-copy">
          <text class="ticket-title">{{ latestRecord.activityTitle }}</text>
          <text class="ticket-subtitle">{{ latestRecord.scheduleLabel }}</text>
        </view>
      </view>
      <view class="ticket-meta">
        <view class="ticket-meta-item">
          <text class="ticket-meta-label">日期</text>
          <text class="ticket-meta-value">{{ successDateLabel }}</text>
        </view>
        <view class="ticket-meta-item">
          <text class="ticket-meta-label">时间</text>
          <text class="ticket-meta-value">{{ latestRecord.scheduleLabel }}</text>
        </view>
        <view class="ticket-meta-item">
          <text class="ticket-meta-label">状态</text>
          <text class="ticket-meta-value">{{ latestRecord.status }}</text>
        </view>
      </view>

      <view class="ticket-code">
        <view class="ticket-qr">
          <AppIcon name="QrCode" :size="54" color="#1a2633" />
        </view>
        <view>
          <text class="ticket-code-label">入场验证码</text>
          <text class="ticket-code-value">{{ successCode }}</text>
          <text class="ticket-code-tip">点击放大扫码</text>
        </view>
      </view>
    </view>

    <view class="success-actions">
      <button class="secondary-button success-action" @tap="navigateTo(ROUTES.mySignups)">
        去看我的报名
      </button>
      <button class="primary-button success-action" @tap="relaunchTo(ROUTES.home)">
        返回首页
      </button>
    </view>
  </view>
</template>

<style scoped>
.success-shell {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.success-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 28rpx;
  background: linear-gradient(180deg, rgba(16, 194, 168, 0.12), rgba(255, 255, 255, 0.88));
  border-radius: 40rpx;
}

.success-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--lh-teal), var(--lh-teal-dark));
}

.success-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.success-copy {
  font-size: 24rpx;
  line-height: 1.65;
  text-align: center;
  color: var(--lh-text-muted);
}

.ticket-card {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 24rpx;
  background: linear-gradient(145deg, #0d1f2d, #1e3a52 58%, #0c2d3e);
  color: #ffffff;
  border-radius: 40rpx;
  box-shadow: 0 28rpx 64rpx rgba(13, 31, 45, 0.24);
}

.ticket-head {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.ticket-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.12);
}

.ticket-copy {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.ticket-title {
  font-size: 30rpx;
  font-weight: 700;
}

.ticket-subtitle {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.74);
}

.ticket-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
}

.ticket-meta-item {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.ticket-meta-label {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.44);
}

.ticket-meta-value {
  font-size: 24rpx;
  font-weight: 700;
}

.ticket-code {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding-top: 12rpx;
  border-top: 2rpx dashed rgba(255, 255, 255, 0.14);
}

.ticket-qr {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 140rpx;
  height: 140rpx;
  border-radius: 28rpx;
  background: #ffffff;
  color: #1a2633;
  flex-shrink: 0;
}

.ticket-code-label {
  display: block;
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.48);
}

.ticket-code-value {
  display: block;
  margin-top: 4rpx;
  font-size: 32rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
}

.ticket-code-tip {
  display: block;
  margin-top: 6rpx;
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.38);
}

.success-actions {
  display: flex;
  gap: 12rpx;
}

.success-action {
  flex: 1;
}
</style>
