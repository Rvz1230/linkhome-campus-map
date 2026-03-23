<script setup lang="ts">
defineProps<{
  label: string
  options: string[]
  modelValue: string
  error?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [string]
}>()
</script>

<template>
  <view class="publish-option-group">
    <text class="publish-option-label">{{ label }}</text>
    <view class="publish-chip-row">
      <view
        v-for="item in options"
        :key="item"
        class="publish-chip"
        :class="{ 'publish-chip--active': modelValue === item }"
        @tap="emit('update:modelValue', item)"
      >
        <text class="publish-chip-label">{{ item }}</text>
      </view>
    </view>
    <text v-if="error" class="publish-error">{{ error }}</text>
  </view>
</template>

<style scoped>
.publish-option-group {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.publish-option-label {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.publish-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.publish-chip {
  display: inline-flex;
  align-items: center;
  min-height: 48rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: var(--lh-bg-soft);
  border: 1rpx solid var(--lh-line-soft);
}

.publish-chip--active {
  background: var(--lh-primary-soft);
  border-color: rgba(16, 194, 168, 0.26);
}

.publish-chip-label {
  font-size: 20rpx;
  font-weight: 600;
  color: var(--lh-text-muted);
}

.publish-chip--active .publish-chip-label {
  color: var(--lh-primary-strong);
}

.publish-error {
  font-size: 20rpx;
  color: var(--lh-danger);
}
</style>
