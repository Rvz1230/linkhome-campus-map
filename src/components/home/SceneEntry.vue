<script setup lang="ts">
import type { SceneShortcut } from '@/types/domain'

defineProps<{
  item: SceneShortcut
}>()

const emit = defineEmits<{
  select: [SceneShortcut]
}>()
</script>

<template>
  <view class="scene-entry card-surface" @tap="emit('select', item)">
    <view class="scene-content">
      <text class="scene-title">{{ item.title }}</text>
      <text class="scene-subtitle">{{ item.subtitle }}</text>
    </view>
    <text class="scene-meta">进入</text>
  </view>
</template>

<style scoped>
.scene-entry {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  min-height: 174rpx;
  padding: 24rpx;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfd 100%);
}

.scene-content {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.scene-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.scene-subtitle {
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--lh-text-muted);
}

.scene-meta {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}
</style>
