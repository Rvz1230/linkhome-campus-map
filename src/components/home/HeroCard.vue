<script setup lang="ts">
import AppIcon from '@/components/common/AppIcon.vue'
import type { HeroBanner } from '@/types/domain'

defineProps<{
  hero: HeroBanner
}>()

const emit = defineEmits<{
  message: []
}>()
</script>

<template>
  <view class="hero-card card-surface">
    <view class="hero-header">
      <view class="hero-copy">
        <text class="hero-kicker">{{ hero.locationLabel }}</text>
        <text class="hero-title">{{ hero.title }}</text>
        <text class="hero-subtitle">{{ hero.subtitle }}</text>
      </view>
      <view class="hero-notify" @tap="emit('message')">
        <AppIcon class="hero-notify-icon" name="Bell" :size="28" color="#ffffff" />
        <view class="hero-notify-badge">3</view>
      </view>
    </view>

    <view class="hero-stats">
      <view v-for="item in hero.stats" :key="item.label" class="hero-stat">
        <text class="hero-stat-value">{{ item.value }}</text>
        <text class="hero-stat-label">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.hero-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0a9e88 0%, #10c2a8 50%, #2dd4c0 100%);
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: 0 22rpx 54rpx rgba(16, 194, 168, 0.24);
  color: #ffffff;
}

.hero-card::before,
.hero-card::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.hero-card::before {
  top: -32rpx;
  right: -20rpx;
  width: 132rpx;
  height: 132rpx;
}

.hero-card::after {
  right: 48rpx;
  bottom: -18rpx;
  width: 74rpx;
  height: 74rpx;
}

.hero-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.hero-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10rpx;
}

.hero-kicker {
  font-size: 20rpx;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.74);
}

.hero-title {
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1.18;
  color: #ffffff;
}

.hero-subtitle {
  font-size: 24rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.84);
}

.hero-notify {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.hero-notify-icon {
  width: 28rpx;
  height: 28rpx;
}

.hero-notify-badge {
  position: absolute;
  top: -2rpx;
  right: -2rpx;
  min-width: 26rpx;
  height: 26rpx;
  padding: 0 6rpx;
  border-radius: 999rpx;
  background: #ff6b35;
  color: #ffffff;
  font-size: 16rpx;
  font-weight: 700;
  text-align: center;
  line-height: 26rpx;
}

.hero-stat {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx 16rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.14);
  border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.hero-stat-value {
  font-size: 34rpx;
  font-weight: 700;
  color: #ffffff;
}

.hero-stat-label {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.78);
}
</style>
