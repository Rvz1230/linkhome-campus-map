<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { ROUTES } from '@/constants/routes'
import { relaunchTo } from '@/utils/router'

withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    showBack?: boolean
    theme?: 'light' | 'dark'
  }>(),
  {
    subtitle: '',
    showBack: true,
    theme: 'light',
  },
)

const topInset = computed(() => {
  const systemInfo = uni.getSystemInfoSync()
  const statusBarHeight = systemInfo.statusBarHeight
  return `${statusBarHeight == null ? 20 : statusBarHeight}px`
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
  <view class="top-nav" :class="[`top-nav--${theme}`]" :style="{ paddingTop: topInset }">
    <view class="top-nav-bar">
      <view
        class="top-nav-side top-nav-back"
        :class="{ 'top-nav-side-hidden': !showBack }"
        @tap="showBack ? handleBack() : undefined"
      >
        <AppIcon class="top-nav-back-icon" name="ChevronLeft" :size="24" :color="theme === 'dark' ? '#ffffff' : '#1a2633'" />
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
  margin: -32rpx -32rpx 28rpx;
  padding-left: 24rpx;
  padding-right: 24rpx;
  background: rgba(240, 243, 247, 0.96);
  border-bottom: 2rpx solid rgba(26, 38, 51, 0.04);
}

.top-nav--dark {
  background: rgba(10, 18, 16, 0.9);
  border-bottom-color: rgba(255, 255, 255, 0.06);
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
  background: rgba(255, 255, 255, 0.96);
  border: 1rpx solid var(--lh-line);
  box-shadow: var(--lh-shadow-soft);
}

.top-nav-side-hidden {
  visibility: hidden;
}

.top-nav-back-icon {
  width: 24rpx;
  height: 24rpx;
}

.top-nav--dark .top-nav-back {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: none;
}

.top-nav--dark .top-nav-title {
  color: #ffffff;
}

.top-nav-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.top-nav-title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.top-nav-subtitle {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}
</style>
