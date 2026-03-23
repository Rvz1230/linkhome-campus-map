<script setup lang="ts">
import FormField from '@/components/common/FormField.vue'
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'

interface PublishBaseInfoErrors {
  title?: string
  summary?: string
  location?: string
  startAt?: string
}

const props = withDefaults(
  defineProps<{
    title: string
    summary: string
    organizer: string
    location: string
    startAt: string
    errors?: PublishBaseInfoErrors
  }>(),
  {
    errors: () => ({}),
  },
)

const emit = defineEmits<{
  'update:title': [string]
  'update:summary': [string]
  'update:organizer': [string]
  'update:location': [string]
  'update:startAt': [string]
}>()

function updateTitle(value: string) {
  emit('update:title', value)
}

function updateSummary(value: string) {
  emit('update:summary', value)
}

function updateOrganizer(value: string) {
  emit('update:organizer', value)
}

function updateLocation(value: string) {
  emit('update:location', value)
}

function updateStartAt(value: string) {
  emit('update:startAt', value)
}
</script>

<template>
  <view id="publish-form" class="section card-surface publish-section">
    <PublishSectionHeader
      title="基础信息"
      subtitle="这部分决定报名页第一眼怎么看起来是否完整。"
    />

    <FormField
      label="活动标题"
      :model-value="props.title"
      placeholder="例如：春季爵士音乐会"
      :maxlength="28"
      :error="props.errors.title"
      @update:modelValue="updateTitle"
    />

    <FormField
      label="活动摘要"
      :model-value="props.summary"
      placeholder="一句话写清活动卖点和参与感"
      type="textarea"
      :maxlength="120"
      :error="props.errors.summary"
      @update:modelValue="updateSummary"
    />

    <FormField
      label="主办方"
      :model-value="props.organizer"
      placeholder="例如：邻聚里校园工作台"
      :maxlength="24"
      @update:modelValue="updateOrganizer"
    />

    <FormField
      label="活动地点"
      :model-value="props.location"
      placeholder="例如：同济大学四平路校区本部操场北门"
      :maxlength="40"
      :error="props.errors.location"
      @update:modelValue="updateLocation"
    />

    <FormField
      label="开始时间"
      :model-value="props.startAt"
      placeholder="例如：周六 19:30"
      :maxlength="24"
      :error="props.errors.startAt"
      @update:modelValue="updateStartAt"
    />
  </view>
</template>

<style scoped>
.publish-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 28rpx;
  border-radius: 40rpx;
}
</style>
