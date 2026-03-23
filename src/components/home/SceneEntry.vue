<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import type { SceneShortcut } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    item: SceneShortcut
    tone?: 'teal' | 'orange' | 'blue' | 'purple'
  }>(),
  {
    tone: 'teal',
  },
)

const emit = defineEmits<{
  select: [SceneShortcut]
}>()

const toneIconColor = computed(() => {
  if (props.tone === 'orange') {
    return '#e05628'
  }

  if (props.tone === 'blue') {
    return '#1d4ed8'
  }

  if (props.tone === 'purple') {
    return '#6d28d9'
  }

  return '#0a9e88'
})
</script>

<template>
  <view class="scene-entry card-surface" :class="[`scene-entry--${props.tone}`]" @tap="emit('select', item)">
    <view class="scene-entry-top">
      <view class="scene-icon">
        <AppIcon :name="item.icon" :size="26" :color="toneIconColor" />
      </view>
      <text class="scene-meta">进入</text>
    </view>
    <view class="scene-content">
      <text class="scene-title">{{ item.title }}</text>
      <text class="scene-subtitle">{{ item.subtitle }}</text>
    </view>
  </view>
</template>

<style scoped>
.scene-entry {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 180rpx;
  padding: 22rpx;
  background: var(--lh-card);
  overflow: hidden;
}

.scene-entry::before {
  content: '';
  position: absolute;
  top: -20rpx;
  right: -20rpx;
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  background: rgba(16, 194, 168, 0.1);
  pointer-events: none;
}

.scene-entry--orange::before {
  background: rgba(255, 107, 53, 0.1);
}

.scene-entry--blue::before {
  background: rgba(59, 130, 246, 0.1);
}

.scene-entry--purple::before {
  background: rgba(139, 92, 246, 0.1);
}

.scene-entry-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  position: relative;
  z-index: 1;
}

.scene-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  border-radius: 20rpx;
  background: var(--lh-primary-soft);
  color: var(--lh-primary-strong);
}

.scene-entry--orange .scene-icon {
  background: var(--lh-orange-light);
  color: var(--lh-orange-dark);
}

.scene-entry--blue .scene-icon {
  background: var(--lh-info-light);
  color: #1d4ed8;
}

.scene-entry--purple .scene-icon {
  background: var(--lh-purple-light);
  color: #6d28d9;
}

.scene-content {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  position: relative;
  z-index: 1;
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
  color: var(--lh-primary-strong);
  font-weight: 600;
}

.scene-entry--orange .scene-meta {
  color: var(--lh-orange-dark);
}

.scene-entry--blue .scene-meta {
  color: #1d4ed8;
}

.scene-entry--purple .scene-meta {
  color: #6d28d9;
}
</style>
