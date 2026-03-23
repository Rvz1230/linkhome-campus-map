<script setup lang="ts">
import { ROUTES, type RouteKey } from '@/constants/routes'
import AppIcon from '@/components/common/AppIcon.vue'
import { relaunchTo } from '@/utils/router'
import type { LucideIconName } from '@/types/icon'

const props = withDefaults(
  defineProps<{
    current: Extract<RouteKey, 'home' | 'map' | 'publish' | 'messageSettings' | 'mine'>
    theme?: 'light' | 'dark'
  }>(),
  {
    theme: 'light',
  },
)

interface BottomNavItem {
  key: Extract<RouteKey, 'home' | 'map' | 'publish' | 'messageSettings' | 'mine'>
  label: string
  icon: LucideIconName
  path: string
  center?: boolean
}

const items: BottomNavItem[] = [
  {
    key: 'home' as const,
    label: '首页',
    icon: 'Home',
    path: ROUTES.home,
  },
  {
    key: 'map' as const,
    label: '发现',
    icon: 'MapPinned',
    path: ROUTES.map,
  },
  {
    key: 'publish' as const,
    label: '发布',
    icon: 'Plus',
    path: ROUTES.publish,
    center: true,
  },
  {
    key: 'messageSettings' as const,
    label: '消息',
    icon: 'Mail',
    path: ROUTES.messageSettings,
  },
  {
    key: 'mine' as const,
    label: '我的',
    icon: 'UserRound',
    path: ROUTES.mine,
  },
]

function handleNavigate(path: string) {
  relaunchTo(path)
}

function getIconColor(item: BottomNavItem) {
  if (item.center) {
    return '#ffffff'
  }

  if (props.theme === 'dark') {
    return props.current === item.key ? '#e4f9f6' : 'rgba(255, 255, 255, 0.76)'
  }

  return props.current === item.key ? '#0a9e88' : '#8496a5'
}
</script>

<template>
  <view class="bottom-nav card-surface" :class="[`bottom-nav--${props.theme}`]">
    <view
      v-for="item in items"
      :key="item.key"
      class="bottom-nav-item"
      :class="{
        'bottom-nav-item-active': props.current === item.key,
        'bottom-nav-item-center': item.center,
      }"
      @tap="handleNavigate(item.path)"
    >
      <view class="bottom-nav-icon-wrap" :class="{ 'bottom-nav-icon-wrap-active': props.current === item.key }">
        <AppIcon class="bottom-nav-icon" :name="item.icon" :size="24" :color="getIconColor(item)" />
      </view>
      <text class="bottom-nav-label">{{ item.label }}</text>
    </view>
  </view>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: calc(20rpx + env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6rpx;
  padding: 14rpx 12rpx 16rpx;
  background: rgba(255, 255, 255, 0.98);
  z-index: 30;
}

.bottom-nav--dark {
  background: rgba(11, 20, 15, 0.96);
  border-color: rgba(16, 194, 168, 0.14);
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.24);
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 6rpx;
  min-height: 100rpx;
  padding: 8rpx 0 0;
  border-radius: 24rpx;
  color: var(--lh-text-muted);
  transition: transform 0.15s ease, color 0.15s ease;
}

.bottom-nav-item:active {
  transform: scale(0.98);
}

.bottom-nav-item-active {
  color: var(--lh-primary-strong);
}

.bottom-nav-item-center {
  transform: translateY(-14rpx);
}

.bottom-nav-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54rpx;
  height: 54rpx;
  border-radius: 50%;
  background: #f2f5f7;
  border: 1rpx solid rgba(26, 38, 51, 0.04);
  color: var(--lh-text-soft);
}

.bottom-nav-item-active .bottom-nav-icon-wrap {
  background: var(--lh-teal-light);
  border-color: rgba(16, 194, 168, 0.18);
  color: var(--lh-teal-dark);
}

.bottom-nav-item-center .bottom-nav-icon-wrap {
  background: linear-gradient(145deg, var(--lh-teal), var(--lh-teal-dark));
  border: none;
  box-shadow: 0 16rpx 28rpx rgba(16, 194, 168, 0.24);
  color: #ffffff;
}

.bottom-nav--dark .bottom-nav-item {
  color: rgba(255, 255, 255, 0.46);
}

.bottom-nav--dark .bottom-nav-icon-wrap {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.76);
}

.bottom-nav--dark .bottom-nav-item-active {
  color: var(--lh-teal-light);
}

.bottom-nav--dark .bottom-nav-item-active .bottom-nav-icon-wrap {
  background: rgba(16, 194, 168, 0.18);
  border-color: rgba(16, 194, 168, 0.22);
  color: var(--lh-teal-light);
}

.bottom-nav--dark .bottom-nav-item-center .bottom-nav-icon-wrap {
  background: linear-gradient(145deg, var(--lh-teal), var(--lh-teal-dark));
  color: #ffffff;
}

.bottom-nav-icon {
  width: 24rpx;
  height: 24rpx;
}

.bottom-nav-label {
  font-size: 20rpx;
  font-weight: 600;
}
</style>
