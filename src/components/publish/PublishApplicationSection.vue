<script setup lang="ts">
import FormField from '@/components/common/FormField.vue'
import PublishChoiceGroup from '@/components/publish/PublishChoiceGroup.vue'
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'

interface PublishApplicationErrors {
  subjectType?: string
  subjectName?: string
  organizationName?: string
  publishQuota?: string
}

const props = withDefaults(
  defineProps<{
    subjectTypeOptions: string[]
    subjectType: string
    subjectName: string
    organizationName: string
    publishQuota: string
    errors?: PublishApplicationErrors
  }>(),
  {
    errors: () => ({}),
  },
)

const emit = defineEmits<{
  'update:subjectType': [string]
  'update:subjectName': [string]
  'update:organizationName': [string]
  'update:publishQuota': [string]
}>()

function updateSubjectType(value: string) {
  emit('update:subjectType', value)
}

function updateSubjectName(value: string) {
  emit('update:subjectName', value)
}

function updateOrganizationName(value: string) {
  emit('update:organizationName', value)
}

function updatePublishQuota(value: string) {
  emit('update:publishQuota', value)
}
</script>

<template>
  <view id="publish-application" class="section card-surface publish-section">
    <PublishSectionHeader
      title="发布主体申请"
      subtitle="这部分会被提交到真实后端，用来申请发布权限和额度。"
    />

    <PublishChoiceGroup
      label="主体类型"
      :options="props.subjectTypeOptions"
      :model-value="props.subjectType"
      :error="props.errors.subjectType"
      @update:modelValue="updateSubjectType"
    />

    <FormField
      label="主体名称"
      :model-value="props.subjectName"
      placeholder="例如：邻聚里校园工作台"
      :maxlength="32"
      :error="props.errors.subjectName"
      @update:modelValue="updateSubjectName"
    />

    <FormField
      label="所属组织"
      :model-value="props.organizationName"
      placeholder="例如：同济大学"
      :maxlength="32"
      :error="props.errors.organizationName"
      @update:modelValue="updateOrganizationName"
    />

    <FormField
      label="发布额度"
      :model-value="props.publishQuota"
      type="number"
      placeholder="例如：3"
      :maxlength="4"
      :error="props.errors.publishQuota"
      @update:modelValue="updatePublishQuota"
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
