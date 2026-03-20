<script setup lang="ts">
import { ROUTES, type RouteKey } from '@/constants/routes'
import { relaunchTo } from '@/utils/router'

const props = defineProps<{
  current: Extract<RouteKey, 'home' | 'map' | 'mine'>
}>()

const items = [
  {
    key: 'home' as const,
    label: '首页',
    icon: '⌂',
    path: ROUTES.home,
  },
  {
    key: 'map' as const,
    label: '地图',
    icon: '⌖',
    path: ROUTES.map,
  },
  {
    key: 'mine' as const,
    label: '我的',
    icon: '◡',
    path: ROUTES.mine,
  },
]

function handleNavigate(path: string) {
  relaunchTo(path)
}
</script>

<template>
  <view class="bottom-nav card-surface">
    <view
      v-for="item in items"
      :key="item.key"
      class="bottom-nav-item"
      :class="{ 'bottom-nav-item-active': current === item.key }"
      @tap="handleNavigate(item.path)"
    >
      <text class="bottom-nav-icon">{{ item.icon }}</text>
      <text class="bottom-nav-label">{{ item.label }}</text>
    </view>
  </view>
</template>

<style scoped>
.bottom-nav {
  position: sticky;
  bottom: 24rpx;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10rpx;
  padding: 12rpx;
  margin-top: 36rpx;
  background: rgba(255, 255, 255, 0.98);
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  min-height: 96rpx;
  padding: 14rpx 0;
  border-radius: 22rpx;
  color: var(--lh-text-muted);
}

.bottom-nav-item-active {
  background: var(--lh-primary-soft);
  color: var(--lh-primary-strong);
}

.bottom-nav-icon {
  font-size: 26rpx;
  font-weight: 700;
}

.bottom-nav-label {
  font-size: 22rpx;
  font-weight: 600;
}
</style>
