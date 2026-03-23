<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { resolveActivityIconName } from '@/utils/activity-icon'
import type { ActivitySummary } from '@/types/domain'
import { formatDistance } from '@/utils/format'

const props = withDefaults(
  defineProps<{
    activity: ActivitySummary
    variant?: 'list' | 'compact'
  }>(),
  {
    variant: 'list',
  },
)

const emit = defineEmits<{
  select: [string]
}>()

const coverStyle = computed(() => ({
  background: `linear-gradient(135deg, ${props.activity.accentColor} 0%, rgba(255,255,255,0.28) 100%)`,
}))

const coverIconName = computed(() => resolveActivityIconName(props.activity.title, props.activity.tags))
</script>

<template>
  <view
    v-if="variant === 'list'"
    class="nearby-card nearby-card-list card-surface"
    @tap="emit('select', activity.id)"
  >
    <view class="nearby-cover" :style="coverStyle">
      <view class="nearby-cover-top">
        <text class="nearby-status">{{ activity.status }}</text>
        <text class="nearby-cover-price">{{ activity.tags[0] || '推荐' }}</text>
      </view>
      <view class="nearby-cover-icon">
        <AppIcon :name="coverIconName" :size="42" color="#ffffff" />
      </view>
      <view class="nearby-cover-copy">
        <text class="nearby-cover-title">{{ activity.title }}</text>
        <text class="nearby-cover-subtitle">{{ activity.locationName }}</text>
      </view>
    </view>

    <view class="nearby-content">
      <view class="nearby-meta-row">
        <text class="nearby-organizer">{{ activity.organizer }}</text>
        <text class="nearby-time">{{ activity.startAt }}</text>
      </view>
      <text class="nearby-summary">{{ activity.summary }}</text>
      <view class="nearby-footer">
        <view class="nearby-meta">
          <text class="nearby-place">{{ activity.district }}</text>
          <text class="nearby-distance">{{ formatDistance(activity.distanceKm) }}</text>
        </view>
        <view class="nearby-tags">
          <text v-for="tag in activity.tags.slice(0, 2)" :key="tag" class="pill">{{ tag }}</text>
        </view>
      </view>
      <view class="nearby-actions">
        <button class="nearby-like">
          <AppIcon name="Heart" :size="20" color="#0a9e88" />
        </button>
        <button class="primary-button nearby-join">报名</button>
      </view>
    </view>
  </view>

  <view v-else class="nearby-card nearby-card-compact card-surface" @tap="emit('select', activity.id)">
    <view class="nearby-compact-cover" :style="coverStyle">
      <text class="nearby-status">{{ activity.status }}</text>
      <view class="nearby-cover-icon nearby-cover-icon-compact">
        <AppIcon :name="coverIconName" :size="34" color="#ffffff" />
      </view>
    </view>
    <view class="nearby-content nearby-content-compact">
      <text class="nearby-title">{{ activity.title }}</text>
      <text class="nearby-summary">{{ activity.startAt }} · {{ formatDistance(activity.distanceKm) }}</text>
      <text class="nearby-organizer">{{ activity.organizer }}</text>
      <text class="pill nearby-pill">{{ activity.tags[0] || '推荐' }}</text>
    </view>
  </view>
</template>

<style scoped>
.nearby-card {
  overflow: hidden;
}

.nearby-card-list {
  display: flex;
  flex-direction: column;
}

.nearby-card-compact {
  display: grid;
  grid-template-columns: 112rpx 1fr;
  gap: 12rpx;
  width: 100%;
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.nearby-cover {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 182rpx;
  padding: 18rpx;
  overflow: hidden;
}

.nearby-compact-cover {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 126rpx;
  padding: 14rpx;
  border-radius: 22rpx;
  overflow: hidden;
}

.nearby-cover-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.nearby-status {
  display: inline-flex;
  align-items: center;
  min-height: 38rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.24);
  border: 1rpx solid rgba(255, 255, 255, 0.16);
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 600;
}

.nearby-cover-price {
  font-size: 18rpx;
  font-weight: 700;
  color: #ffffff;
}

.nearby-cover-icon {
  align-self: flex-end;
  display: flex;
}

.nearby-cover-icon-compact {
  margin-bottom: 2rpx;
}

.nearby-cover-copy {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.nearby-cover-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #ffffff;
}

.nearby-cover-subtitle {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.82);
}

.nearby-content {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 22rpx 24rpx 24rpx;
}

.nearby-content-compact {
  gap: 8rpx;
  padding: 0;
}

.nearby-title {
  font-size: 28rpx;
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

.nearby-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.nearby-like {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 68rpx;
  min-height: 68rpx;
  padding: 0 16rpx;
  border-radius: 22rpx;
  border: 1rpx solid var(--lh-line);
  background: var(--lh-bg);
  font-size: 26rpx;
  color: var(--lh-text-muted);
}

.nearby-join {
  min-width: 144rpx;
  min-height: 68rpx;
}

.nearby-pill {
  align-self: flex-start;
}
</style>
