<script setup lang="ts">
import type { HeroBanner } from '@/types/domain'

defineProps<{
  hero: HeroBanner
}>()

const emit = defineEmits<{
  primaryAction: []
  secondaryAction: []
}>()
</script>

<template>
  <view class="hero-card card-surface">
    <view class="hero-meta">
      <text class="hero-badge">今日精选活动主推</text>
      <view class="hero-stats">
        <text v-for="item in hero.stats" :key="item" class="pill">{{ item }}</text>
      </view>
    </view>

    <text class="hero-title">{{ hero.title }}</text>
    <text class="hero-subtitle">{{ hero.subtitle }}</text>
    <text class="hero-location">{{ hero.locationLabel }}</text>

    <view class="hero-actions">
      <button class="primary-button hero-button" @tap="emit('primaryAction')">
        {{ hero.primaryActionLabel }}
      </button>
      <button class="secondary-button hero-button" @tap="emit('secondaryAction')">
        {{ hero.secondaryActionLabel }}
      </button>
    </view>
  </view>
</template>

<style scoped>
.hero-card {
  padding: 30rpx;
  background: linear-gradient(135deg, #2dd3d5 0%, #159ac7 100%);
  border-color: rgba(34, 199, 207, 0.26);
  color: #ffffff;
}

.hero-meta {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  min-height: 40rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.2);
  font-size: 20rpx;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.98);
}

.hero-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.hero-title {
  display: block;
  margin-top: 18rpx;
  font-size: 46rpx;
  font-weight: 700;
  line-height: 1.22;
  color: #ffffff;
}

.hero-subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.86);
}

.hero-location {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.72);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 26rpx;
}

.hero-button {
  flex: 1;
  min-width: 220rpx;
}

.hero-card :deep(.pill) {
  background: rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.92);
}

.hero-card :deep(.primary-button) {
  background: rgba(255, 255, 255, 0.98);
  color: #159ac7;
  box-shadow: none;
}

.hero-card :deep(.secondary-button) {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}
</style>
