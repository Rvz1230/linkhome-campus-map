<script setup lang="ts">
defineProps<{
  label: string
  options: string[]
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [string[]]
}>()

function toggleChannel(currentValues: string[], channel: string) {
  if (currentValues.includes(channel)) {
    return currentValues.filter((item) => item !== channel)
  }

  return [...currentValues, channel]
}
</script>

<template>
  <view class="publish-channels">
    <text class="publish-option-label">{{ label }}</text>
    <view class="publish-channel-row">
      <view
        v-for="item in options"
        :key="item"
        class="pill publish-channel-pill"
        :class="{ 'publish-channel-pill--active': modelValue.includes(item) }"
        @tap="emit('update:modelValue', toggleChannel(modelValue, item))"
      >
        {{ item }}
      </view>
    </view>
  </view>
</template>

<style scoped>
.publish-channels {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.publish-option-label {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.publish-channel-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.publish-channel-pill {
  min-height: 48rpx;
  padding: 0 16rpx;
  color: var(--lh-text-muted);
  background: var(--lh-bg-soft);
  border: 1rpx solid var(--lh-line-soft);
}

.publish-channel-pill--active {
  color: var(--lh-primary-strong);
  background: var(--lh-primary-soft);
  border-color: rgba(16, 194, 168, 0.24);
}
</style>
