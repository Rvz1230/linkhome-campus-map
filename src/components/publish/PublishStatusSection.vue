<script setup lang="ts">
import StatusCard from '@/components/common/StatusCard.vue'
import type { StatusTone } from '@/types/domain'

defineProps<{
  loading: boolean
  errorMessage: string
  title: string
  description: string
  tone: StatusTone
  actionLabel: string
}>()

const emit = defineEmits<{
  retry: []
  action: []
}>()
</script>

<template>
  <view class="section">
    <StatusCard
      v-if="loading"
      title="正在读取发布申请"
      description="正在从后端读取当前用户最近一次发布方申请。"
      tone="info"
    />

    <StatusCard
      v-else-if="errorMessage"
      title="发布申请读取失败"
      :description="errorMessage"
      tone="error"
      action-label="重新读取"
      @action="emit('retry')"
    />

    <StatusCard
      v-else
      :title="title"
      :description="description"
      :tone="tone"
      :action-label="actionLabel"
      @action="emit('action')"
    />
  </view>
</template>
