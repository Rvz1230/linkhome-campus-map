<script setup lang="ts">
import { computed } from 'vue'
import type { StatusTone } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    title: string
    description: string
    tone?: StatusTone
    actionLabel?: string
  }>(),
  {
    tone: 'info',
    actionLabel: '',
  },
)

const emit = defineEmits<{
  action: []
}>()

const toneClass = computed(() => `status-card-${props.tone}`)
</script>

<template>
  <view class="status-card card-surface" :class="toneClass">
    <view class="status-indicator" />
    <view class="status-body">
      <text class="status-title">{{ title }}</text>
      <text class="status-description">{{ description }}</text>
      <button v-if="actionLabel" class="ghost-button status-action" @tap="emit('action')">
        {{ actionLabel }}
      </button>
    </view>
  </view>
</template>

<style scoped>
.status-card {
  display: grid;
  grid-template-columns: 10rpx 1fr;
  gap: 18rpx;
  padding: 24rpx;
}

.status-card-info {
  background: #f5fbfd;
}

.status-card-success {
  background: #f5fbfd;
}

.status-card-warning {
  background: #fff7f2;
}

.status-card-error {
  background: #fff5f5;
}

.status-indicator {
  border-radius: 999rpx;
  background: var(--lh-primary);
}

.status-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.status-card-warning .status-indicator {
  background: var(--lh-warning);
}

.status-card-error .status-indicator {
  background: var(--lh-danger);
}

.status-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.status-description {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.status-action {
  width: fit-content;
  min-width: 200rpx;
  margin-top: 4rpx;
}
</style>
