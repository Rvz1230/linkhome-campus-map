<script setup lang="ts">
import type { ActivitySummary } from '@/types/domain'
import { formatDistance } from '@/utils/format'

defineProps<{
  activity: ActivitySummary
}>()

const emit = defineEmits<{
  select: [string]
}>()
</script>

<template>
  <view class="nearby-card card-surface" @tap="emit('select', activity.id)">
    <view
      class="nearby-banner"
      :style="{ background: `linear-gradient(135deg, ${activity.accentColor}, rgba(255,255,255,0.3))` }"
    >
      <text class="nearby-badge">{{ activity.status }}</text>
    </view>

    <view class="nearby-content">
      <text class="nearby-title">{{ activity.title }}</text>
      <view class="nearby-meta-row">
        <text class="nearby-organizer">{{ activity.organizer }}</text>
        <text class="nearby-time">{{ activity.startAt }}</text>
      </view>
      <text class="nearby-summary">{{ activity.summary }}</text>
      <view class="nearby-footer">
        <view class="nearby-meta">
          <text class="nearby-place">{{ activity.locationName }}</text>
          <text class="nearby-distance">{{ formatDistance(activity.distanceKm) }}</text>
        </view>
        <view class="nearby-tags">
          <text v-for="tag in activity.tags.slice(0, 2)" :key="tag" class="pill">{{ tag }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.nearby-card {
  overflow: hidden;
}

.nearby-banner {
  height: 150rpx;
  padding: 18rpx 20rpx;
}

.nearby-badge {
  display: inline-flex;
  align-items: center;
  min-height: 38rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.24);
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 600;
}

.nearby-content {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 24rpx;
}

.nearby-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.nearby-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.nearby-organizer,
.nearby-time {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.nearby-summary {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.nearby-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.nearby-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.nearby-meta {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.nearby-place,
.nearby-distance {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}
</style>
