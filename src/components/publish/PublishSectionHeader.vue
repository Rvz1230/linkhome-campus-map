<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  link?: string
}>()
</script>

<template>
  <view class="publish-section-head">
    <view class="publish-section-copy">
      <text class="publish-section-title">{{ title }}</text>
      <text v-if="subtitle" class="publish-section-subtitle">{{ subtitle }}</text>
    </view>
    <text v-if="link" class="publish-section-link">{{ link }}</text>
  </view>
</template>

<style scoped>
.publish-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.publish-section-copy {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.publish-section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.publish-section-subtitle {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.publish-section-link {
  min-height: 40rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: rgba(16, 194, 168, 0.08);
  color: var(--lh-primary-strong);
  font-size: 20rpx;
  font-weight: 700;
  line-height: 40rpx;
}
</style>
