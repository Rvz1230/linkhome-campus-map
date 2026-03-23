<script setup lang="ts">
defineProps<{
  tip: string
  submitLabel: string
}>()

const emit = defineEmits<{
  save: []
  submit: []
}>()
</script>

<template>
  <view class="section card-surface publish-actions">
    <text class="publish-actions-tip">{{ tip }}</text>
    <view class="publish-action-row">
      <button class="secondary-button publish-secondary" @tap="emit('save')">
        保存草稿
      </button>
      <button class="primary-button publish-primary" @tap="emit('submit')">
        {{ submitLabel }}
      </button>
    </view>
  </view>
</template>

<style scoped>
.publish-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 28rpx;
  border-radius: 40rpx;
}

.publish-actions-tip {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.publish-action-row {
  display: flex;
  gap: 14rpx;
}

.publish-secondary,
.publish-primary {
  flex: 1;
}
</style>
