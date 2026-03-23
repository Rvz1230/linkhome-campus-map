<script setup lang="ts">
import { computed } from 'vue'
import { getLucideSvg } from '@/utils/lucide'
import type { LucideIconName } from '@/types/icon'

const props = withDefaults(
  defineProps<{
    name: LucideIconName
    size?: number | string
    color?: string
    strokeWidth?: number
  }>(),
  {
    size: 24,
    color: '#1a2633',
    strokeWidth: 2,
  },
)

// Data URI SVG cannot inherit page-level CSS variables, so callers should pass concrete colors.
const iconSrc = computed(() => getLucideSvg(props.name, props.color, props.strokeWidth))

const iconStyle = computed(() => {
  const size = typeof props.size === 'number' ? `${props.size}rpx` : props.size

  return {
    width: size,
    height: size,
  }
})
</script>

<template>
  <image class="app-icon" :src="iconSrc" :style="iconStyle" mode="aspectFit" />
</template>

<style scoped>
.app-icon {
  display: block;
  flex-shrink: 0;
}
</style>
