<script setup lang="ts">
interface PublishStatItem {
  value: string
  label: string
}

defineProps<{
  completionPercent: number
  publishStateLabel: string
  lastActionLabel: string
  stats: PublishStatItem[]
}>()
</script>

<template>
  <view class="publish-hero card-surface">
    <view class="publish-hero-head">
      <view class="publish-badge">发布工作台</view>
      <text class="publish-title">把发布申请和活动草稿放在同一个工作台里</text>
      <text class="publish-subtitle">先补主体信息，再填活动内容，最后提交审核。</text>
    </view>

    <view class="publish-progress">
      <view class="publish-progress-row">
        <text class="publish-progress-label">完成度</text>
        <text class="publish-progress-value">{{ completionPercent }}%</text>
      </view>
      <view class="publish-progress-bar">
        <view class="publish-progress-fill" :style="{ width: `${completionPercent}%` }" />
      </view>
      <text class="publish-progress-note">{{ publishStateLabel }} · {{ lastActionLabel }}</text>
    </view>

    <view class="publish-stats">
      <view v-for="item in stats" :key="item.label" class="publish-stat">
        <text class="publish-stat-value">{{ item.value }}</text>
        <text class="publish-stat-label">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.publish-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  padding: 30rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0d1f2d 0%, var(--lh-teal) 78%);
  color: #ffffff;
  box-shadow: 0 24rpx 54rpx rgba(10, 20, 32, 0.18);
}

.publish-hero::before,
.publish-hero::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.publish-hero::before {
  top: -28rpx;
  right: -18rpx;
  width: 120rpx;
  height: 120rpx;
}

.publish-hero::after {
  right: 42rpx;
  bottom: -18rpx;
  width: 72rpx;
  height: 72rpx;
}

.publish-hero-head {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.publish-badge {
  display: inline-flex;
  align-self: flex-start;
  min-height: 40rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.92);
  font-size: 20rpx;
  font-weight: 700;
  line-height: 40rpx;
}

.publish-title {
  font-size: 40rpx;
  font-weight: 800;
  line-height: 1.18;
}

.publish-subtitle {
  font-size: 24rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.82);
}

.publish-progress {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.publish-progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.publish-progress-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.72);
}

.publish-progress-value {
  font-size: 26rpx;
  font-weight: 700;
  color: #ffffff;
}

.publish-progress-bar {
  width: 100%;
  height: 14rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.16);
}

.publish-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, var(--lh-accent), #ffb36f);
}

.publish-progress-note {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.74);
}

.publish-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
}

.publish-stat {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx 16rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.12);
  border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.publish-stat-value {
  font-size: 34rpx;
  font-weight: 700;
  color: #ffffff;
}

.publish-stat-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.72);
}
</style>
