<script setup lang="ts">
import FormField from '@/components/common/FormField.vue'
import PublishChannelGroup from '@/components/publish/PublishChannelGroup.vue'
import PublishChoiceGroup from '@/components/publish/PublishChoiceGroup.vue'
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'

interface PublishConfigErrors {
  contact?: string
  seatsLeft?: string
}

const props = withDefaults(
  defineProps<{
    modeOptions: string[]
    categoryOptions: string[]
    audienceOptions: string[]
    channelOptions: string[]
    mode: string
    category: string
    audience: string
    channels: string[]
    contact: string
    seatsLeft: string
    feeText: string
    note: string
    errors?: PublishConfigErrors
  }>(),
  {
    errors: () => ({}),
  },
)

const emit = defineEmits<{
  'update:mode': [string]
  'update:category': [string]
  'update:audience': [string]
  'update:channels': [string[]]
  'update:contact': [string]
  'update:seatsLeft': [string]
  'update:feeText': [string]
  'update:note': [string]
}>()

function updateMode(value: string) {
  emit('update:mode', value)
}

function updateCategory(value: string) {
  emit('update:category', value)
}

function updateAudience(value: string) {
  emit('update:audience', value)
}

function updateChannels(value: string[]) {
  emit('update:channels', value)
}

function updateContact(value: string) {
  emit('update:contact', value)
}

function updateSeatsLeft(value: string) {
  emit('update:seatsLeft', value)
}

function updateFeeText(value: string) {
  emit('update:feeText', value)
}

function updateNote(value: string) {
  emit('update:note', value)
}
</script>

<template>
  <view id="publish-config" class="section card-surface publish-section">
    <PublishSectionHeader
      title="发布配置"
      subtitle="这些配置决定谁能看到活动、活动如何分发。"
    />

    <PublishChoiceGroup
      label="发布方式"
      :options="props.modeOptions"
      :model-value="props.mode"
      @update:modelValue="updateMode"
    />

    <PublishChoiceGroup
      label="活动分类"
      :options="props.categoryOptions"
      :model-value="props.category"
      @update:modelValue="updateCategory"
    />

    <PublishChoiceGroup
      label="受众范围"
      :options="props.audienceOptions"
      :model-value="props.audience"
      @update:modelValue="updateAudience"
    />

    <PublishChannelGroup
      label="同步渠道"
      :options="props.channelOptions"
      :model-value="props.channels"
      @update:modelValue="updateChannels"
    />

    <FormField
      label="联系人"
      :model-value="props.contact"
      placeholder="例如：林老师 13800000000"
      :maxlength="28"
      :error="props.errors.contact"
      @update:modelValue="updateContact"
    />

    <FormField
      label="报名名额"
      :model-value="props.seatsLeft"
      type="number"
      placeholder="例如：30"
      :maxlength="4"
      :error="props.errors.seatsLeft"
      @update:modelValue="updateSeatsLeft"
    />

    <FormField
      label="费用说明"
      :model-value="props.feeText"
      placeholder="例如：免费 / AA 制 / 20 元"
      :maxlength="20"
      @update:modelValue="updateFeeText"
    />

    <FormField
      label="补充说明"
      :model-value="props.note"
      placeholder="例如：迟到 10 分钟视为自动放弃名额"
      type="textarea"
      :maxlength="160"
      @update:modelValue="updateNote"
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
