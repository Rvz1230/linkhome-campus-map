<script setup lang="ts">
import AppIcon from '@/components/common/AppIcon.vue'
import type { FeaturedBanner } from '@/types/domain'

defineProps<{
  banner: FeaturedBanner
}>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <view class="featured-card card-surface">
    <view class="featured-top">
      <view class="featured-icon">
        <AppIcon :name="banner.iconName" :size="42" color="#ffffff" />
      </view>
      <view class="featured-copy">
        <text class="featured-kicker">{{ banner.kicker }}</text>
        <text class="featured-title">{{ banner.title }}</text>
        <text class="featured-subtitle">{{ banner.subtitle }}</text>
        <text class="featured-meta">{{ banner.meta }}</text>
      </view>
    </view>

    <view class="featured-bottom">
      <button class="featured-button" @tap="emit('action')">
        <text>{{ banner.ctaLabel }}</text>
        <AppIcon name="ArrowRight" :size="18" color="#ffffff" />
      </button>
      <view class="featured-attendees">
        <view v-for="item in banner.attendeeNames" :key="item" class="featured-avatar">{{ item }}</view>
        <text class="featured-more">{{ banner.attendeeLabel }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.featured-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 26rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0d1f2d 0%, #1e3a52 52%, #0c2d3e 100%);
  color: #ffffff;
  box-shadow: 0 18rpx 42rpx rgba(13, 31, 45, 0.24);
}

.featured-card::before,
.featured-card::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  pointer-events: none;
}

.featured-card::before {
  top: -34rpx;
  right: -24rpx;
  width: 116rpx;
  height: 116rpx;
}

.featured-card::after {
  right: 50rpx;
  bottom: -18rpx;
  width: 72rpx;
  height: 72rpx;
}

.featured-top {
  display: flex;
  align-items: flex-start;
  gap: 18rpx;
}

.featured-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 92rpx;
  height: 92rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.14);
  flex-shrink: 0;
}

.featured-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.featured-kicker {
  display: inline-flex;
  align-self: flex-start;
  min-height: 34rpx;
  padding: 0 12rpx;
  border-radius: 10rpx;
  background: rgba(255, 255, 255, 0.1);
  font-size: 18rpx;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.82);
}

.featured-title {
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1.22;
  color: #ffffff;
}

.featured-subtitle,
.featured-meta {
  font-size: 22rpx;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.72);
}

.featured-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.featured-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  min-height: 64rpx;
  padding: 0 24rpx;
  border-radius: 28rpx;
  background: var(--lh-orange);
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 700;
  box-shadow: 0 14rpx 28rpx rgba(255, 107, 53, 0.22);
}

.featured-attendees {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
}

.featured-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: 18rpx;
  font-weight: 700;
}

.featured-more {
  margin-left: 6rpx;
  font-size: 20rpx;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.58);
}
</style>
