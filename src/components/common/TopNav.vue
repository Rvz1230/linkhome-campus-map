<script setup lang="ts">
import { computed } from 'vue'
import { ROUTES } from '@/constants/routes'
import { relaunchTo } from '@/utils/router'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    showBack?: boolean
  }>(),
  {
    subtitle: '',
    showBack: true,
  },
)

const topInset = computed(() => {
  const systemInfo = uni.getSystemInfoSync()
  return `${systemInfo.statusBarHeight ?? 20}px`
})

function handleBack() {
  const pages = getCurrentPages()

  if (pages.length > 1) {
    uni.navigateBack()
    return
  }

  relaunchTo(ROUTES.home)
}
</script>

<template>
  <view class="top-nav" :style="{ paddingTop: topInset }">
    <view class="top-nav-bar">
      <view
        class="top-nav-side top-nav-back"
        :class="{ 'top-nav-side-hidden': !showBack }"
        @tap="showBack ? handleBack() : undefined"
      >
        <text class="top-nav-back-icon">‹</text>
      </view>

      <view class="top-nav-center">
        <text class="top-nav-title">{{ title }}</text>
        <text v-if="subtitle" class="top-nav-subtitle">{{ subtitle }}</text>
      </view>

      <view class="top-nav-side" />
    </view>
  </view>
</template>

<style scoped>
.top-nav {
  position: sticky;
  top: 0;
  z-index: 20;
  margin: -40rpx -28rpx 28rpx;
  padding-left: 24rpx;
  padding-right: 24rpx;
  background: rgba(247, 249, 252, 0.94);
  backdrop-filter: blur(20px);
}

.top-nav-bar {
  display: grid;
  grid-template-columns: 84rpx 1fr 84rpx;
  align-items: center;
  min-height: 96rpx;
}

.top-nav-side {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: 999rpx;
}

.top-nav-back {
  background: rgba(255, 255, 255, 0.92);
  border: 2rpx solid rgba(19, 27, 54, 0.06);
  box-shadow: 0 10rpx 26rpx rgba(19, 27, 54, 0.05);
}

.top-nav-side-hidden {
  visibility: hidden;
}

.top-nav-back-icon {
  font-size: 42rpx;
  line-height: 1;
  color: var(--lh-text);
}

.top-nav-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.top-nav-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.top-nav-subtitle {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}
</style>
