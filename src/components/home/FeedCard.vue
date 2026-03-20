<script setup lang="ts">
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
</script>

<template>
  <view class="feed-card card-surface" :class="toneClassMap[item.tone]">
    <view class="feed-cover" />
    <view class="feed-body">
      <view class="feed-header">
        <text class="feed-tag">文艺</text>
        <text class="feed-time">今日 17:30</text>
      </view>
      <text class="feed-title">{{ item.title }}</text>
      <text class="feed-description">{{ item.description }}</text>
      <text class="feed-action" @tap="emit('action', item)">{{ item.actionLabel }}</text>
    </view>
  </view>
</template>

<style scoped>
.feed-card {
  display: grid;
  grid-template-columns: 116rpx 1fr;
  gap: 18rpx;
  padding: 18rpx;
}

.feed-card-warm {
  background: #ffffff;
}

.feed-card-forest {
  background: #ffffff;
}

.feed-card-ocean {
  background: #ffffff;
}

.feed-cover {
  border-radius: 28rpx;
  background: linear-gradient(180deg, #f6c96f 0%, #f19b7d 100%);
}

.feed-body {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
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
  margin-top: 4rpx;
  font-size: 20rpx;
  font-weight: 600;
  color: var(--lh-primary-strong);
}
</style>
