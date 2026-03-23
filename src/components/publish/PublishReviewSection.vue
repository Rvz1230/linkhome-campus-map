<script setup lang="ts">
import StatusCard from '@/components/common/StatusCard.vue'
import type { StatusTone } from '@/types/domain'

defineProps<{
  title: string
  description: string
  tone: StatusTone
  actionLabel: string
}>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <view id="publish-review" class="section">
    <StatusCard
      :title="title"
      :description="description"
      :tone="tone"
      :action-label="actionLabel"
      @action="emit('action')"
    />
  </view>
</template>
