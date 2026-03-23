<script setup lang="ts">
import AppIcon from '@/components/common/AppIcon.vue'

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

  const value = payload.detail?.value
  emit('toggle', value == null ? false : value)
}
</script>

<template>
  <view
    class="setting-row card-surface"
    :class="{ 'setting-row--disabled': props.mode === 'link' && !props.clickable }"
    @tap="props.mode === 'link' && props.clickable ? emit('click') : undefined"
  >
    <view class="setting-content">
      <text class="setting-title">{{ title }}</text>
      <text v-if="description" class="setting-description">{{ description }}</text>
    </view>

    <switch
      v-if="props.mode === 'switch'"
      class="setting-switch"
      :checked="props.switchValue"
      color="#10c2a8"
      @change="handleToggle"
    />

    <view v-else class="setting-link">
      <text class="setting-value">{{ value }}</text>
      <AppIcon class="setting-arrow" name="ChevronRight" :size="18" color="#8496a5" />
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
  border-radius: var(--lh-radius-xl);
  background: var(--lh-card);
  border: 1rpx solid var(--lh-line);
}

.setting-row--disabled {
  opacity: 0.58;
}

.setting-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.setting-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.setting-description {
  font-size: 22rpx;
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
  font-size: 24rpx;
  color: var(--lh-text-muted);
}

.setting-arrow {
  width: 18rpx;
  height: 18rpx;
  color: var(--lh-text-muted);
}
</style>
