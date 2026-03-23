<script setup lang="ts">
import AppIcon from '@/components/common/AppIcon.vue'
import { resolveToneIconName } from '@/utils/activity-icon'
import type { FeedItem } from '@/types/domain'

defineProps<{
  item: FeedItem
}>()

const emit = defineEmits<{
  action: [FeedItem]
}>()

const toneClassMap = {
  warm: 'feed-card-warm',
  forest: 'feed-card-forest',
  ocean: 'feed-card-ocean',
} as const

const coverClassMap = {
  warm: 'feed-cover-warm',
  forest: 'feed-cover-forest',
  ocean: 'feed-cover-ocean',
} as const
</script>

<template>
  <view class="feed-card card-surface" :class="toneClassMap[item.tone]" @tap="emit('action', item)">
    <view class="feed-cover" :class="coverClassMap[item.tone]">
      <view class="feed-badge">热门</view>
      <view class="feed-cover-icon">
        <AppIcon :name="resolveToneIconName(item.tone)" :size="38" color="#ffffff" />
      </view>
    </view>
    <view class="feed-body">
      <view class="feed-header">
        <text class="feed-tag">今日 17:30</text>
        <text class="feed-time">{{ item.tone === 'warm' ? '音乐' : item.tone === 'forest' ? '运动' : '文化' }}</text>
      </view>
      <text class="feed-title">{{ item.title }}</text>
      <text class="feed-description">{{ item.description }}</text>
      <view class="feed-action feed-action-icon">
        <text>{{ item.actionLabel }}</text>
        <AppIcon name="ArrowRight" :size="16" color="#0a9e88" />
      </view>
    </view>
  </view>
</template>

<style scoped>
.feed-card {
  width: 276rpx;
  overflow: hidden;
}

.feed-card-warm {
  background: #ffffff;
  border-color: rgba(255, 107, 53, 0.08);
}

.feed-card-forest {
  background: #ffffff;
  border-color: rgba(16, 194, 168, 0.08);
}

.feed-card-ocean {
  background: #ffffff;
  border-color: rgba(77, 130, 217, 0.08);
}

.feed-cover {
  position: relative;
  height: 154rpx;
  padding: 16rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(180deg, #ffb36f 0%, #ff6b35 100%);
}

.feed-badge {
  display: inline-flex;
  align-self: flex-start;
  min-height: 34rpx;
  padding: 0 12rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 18rpx;
  font-weight: 700;
  line-height: 34rpx;
}

.feed-cover-icon {
  align-self: flex-end;
  display: flex;
}

.feed-cover-warm {
  background: linear-gradient(180deg, #ffb36f 0%, #ff6b35 100%);
}

.feed-cover-forest {
  background: linear-gradient(180deg, #4ee1cb 0%, #10c2a8 100%);
}

.feed-cover-ocean {
  background: linear-gradient(180deg, #7ab2ff 0%, #4d82d9 100%);
}

.feed-body {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 16rpx;
}

.feed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.feed-tag,
.feed-time {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.feed-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.feed-description {
  font-size: 20rpx;
  line-height: 1.55;
  color: var(--lh-text-muted);
}

.feed-action {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  margin-top: 4rpx;
  font-size: 20rpx;
  font-weight: 600;
  color: var(--lh-primary-strong);
}
</style>
