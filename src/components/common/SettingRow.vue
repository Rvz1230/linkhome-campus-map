<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    value?: string
    clickable?: boolean
    switchValue?: boolean
    mode?: 'link' | 'switch'
  }>(),
  {
    description: '',
    value: '',
    clickable: true,
    switchValue: false,
    mode: 'link',
  },
)

const emit = defineEmits<{
  click: []
  toggle: [boolean]
}>()

function handleToggle(event: Event) {
  const payload = event as Event & {
    detail?: {
      value?: boolean
    }
  }

  emit('toggle', payload.detail?.value ?? false)
}
</script>

<template>
  <view class="setting-row card-surface" @tap="props.mode === 'link' ? emit('click') : undefined">
    <view class="setting-content">
      <text class="setting-title">{{ title }}</text>
      <text v-if="description" class="setting-description">{{ description }}</text>
    </view>

    <switch
      v-if="props.mode === 'switch'"
      class="setting-switch"
      :checked="props.switchValue"
      color="#1b9c85"
      @change="handleToggle"
    />

    <view v-else class="setting-link">
      <text class="setting-value">{{ value }}</text>
      <text class="setting-arrow">›</text>
    </view>
  </view>
</template>

<style scoped>
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 24rpx;
}

.setting-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.setting-title {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.setting-description {
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--lh-text-muted);
}

.setting-link {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.setting-value,
.setting-arrow {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}
</style>
