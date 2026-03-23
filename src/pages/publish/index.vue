<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import PublishWorkbench from '@/components/publish/PublishWorkbench.vue'

interface PublishWorkbenchExpose {
  handlePageShow: () => void
}

const publishWorkbench = ref<PublishWorkbenchExpose | null>(null)

onShow(() => {
  publishWorkbench.value?.handlePageShow()
})
</script>

<template>
  <PublishWorkbench ref="publishWorkbench" />
</template>
