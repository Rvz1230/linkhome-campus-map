<script setup lang="ts">
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'

interface ChecklistItem {
  title: string
  detail: string
  done: boolean
}

defineProps<{
  items: ChecklistItem[]
}>()
</script>

<template>
  <view class="section card-surface publish-checklist">
    <PublishSectionHeader
      title="发布检查"
      subtitle="提交前先扫一眼，减少反复改动。"
    />

    <view v-for="item in items" :key="item.title" class="publish-check-item">
      <view class="publish-check-indicator" :class="{ 'publish-check-indicator--done': item.done }" />
      <view class="publish-check-copy">
        <text class="publish-check-title">{{ item.title }}</text>
        <text class="publish-check-detail">{{ item.detail }}</text>
      </view>
      <text class="publish-check-state">{{ item.done ? '已完成' : '待补充' }}</text>
    </view>
  </view>
</template>

<style scoped>
.publish-checklist {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 28rpx;
  border-radius: 40rpx;
}

.publish-check-item {
  display: grid;
  grid-template-columns: 20rpx 1fr auto;
  gap: 14rpx;
  align-items: center;
  padding: 18rpx;
  border-radius: 24rpx;
  background: var(--lh-bg-soft);
}

.publish-check-indicator {
  width: 18rpx;
  height: 18rpx;
  border-radius: 999rpx;
  background: rgba(26, 38, 51, 0.18);
}

.publish-check-indicator--done {
  background: var(--lh-success);
}

.publish-check-copy {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.publish-check-title {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.publish-check-detail {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.publish-check-state {
  font-size: 20rpx;
  font-weight: 700;
  color: var(--lh-text-muted);
}

.publish-check-indicator--done + .publish-check-copy .publish-check-title {
  color: var(--lh-primary-strong);
}
</style>
