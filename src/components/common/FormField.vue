<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string
    modelValue: string
    placeholder?: string
    type?: 'text' | 'number' | 'textarea'
    maxlength?: number
    error?: string
  }>(),
  {
    placeholder: '',
    type: 'text',
    maxlength: 200,
    error: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [string]
}>()

function handleInput(event: Event) {
  const payload = event as Event & {
    detail?: {
      value?: string
    }
  }

  const value = payload.detail?.value
  emit('update:modelValue', value == null ? '' : value)
}
</script>

<template>
  <view class="form-field">
    <text class="form-label">{{ label }}</text>

    <textarea
      v-if="props.type === 'textarea'"
      class="form-control form-control-textarea"
      :class="{ 'form-control-error': props.error }"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :maxlength="props.maxlength"
      @input="handleInput"
    />

    <input
      v-else
      class="form-control"
      :class="{ 'form-control-error': props.error }"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :maxlength="props.maxlength"
      :type="props.type"
      @input="handleInput"
    />

    <text v-if="props.error" class="form-error">{{ props.error }}</text>
  </view>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.form-label {
  font-size: 24rpx;
  font-weight: 600;
  color: var(--lh-text-muted);
}

.form-control {
  width: 100%;
  min-height: 88rpx;
  padding: 0 24rpx;
  border: 1rpx solid var(--lh-line);
  border-radius: 24rpx;
  background: #ffffff;
  font-size: 24rpx;
  color: var(--lh-text);
}

.form-control-textarea {
  min-height: 192rpx;
  padding: 24rpx;
}

.form-control:focus {
  border-color: rgba(16, 194, 168, 0.36);
  background: #ffffff;
}

.form-control-error {
  border-color: var(--lh-danger);
}

.form-error {
  font-size: 20rpx;
  color: var(--lh-danger);
}
</style>
