<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string
    modelValue: string
    placeholder?: string
    type?: 'text' | 'number' | 'textarea'
    maxlength?: number
  }>(),
  {
    placeholder: '',
    type: 'text',
    maxlength: 200,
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

  emit('update:modelValue', payload.detail?.value ?? '')
}
</script>

<template>
  <view class="form-field">
    <text class="form-label">{{ label }}</text>

    <textarea
      v-if="props.type === 'textarea'"
      class="form-control form-control-textarea"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :maxlength="props.maxlength"
      @input="handleInput"
    />

    <input
      v-else
      class="form-control"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :maxlength="props.maxlength"
      :type="props.type"
      @input="handleInput"
    />
  </view>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.form-label {
  font-size: 22rpx;
  font-weight: 600;
  color: var(--lh-text-muted);
}

.form-control {
  width: 100%;
  min-height: 88rpx;
  padding: 0 22rpx;
  border: 2rpx solid rgba(19, 27, 54, 0.06);
  border-radius: 22rpx;
  background: #f7f9fc;
  font-size: 24rpx;
  color: var(--lh-text);
}

.form-control-textarea {
  min-height: 180rpx;
  padding: 22rpx;
}
</style>
