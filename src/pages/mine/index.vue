<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import { ROUTES } from '@/constants/routes'
import { useProfileStore } from '@/stores/profile'
import { navigateTo } from '@/utils/router'
import type { LucideIconName } from '@/types/icon'

const profileStore = useProfileStore()
const { profile } = storeToRefs(profileStore)

const quickActions: Array<{ title: string; iconName: LucideIconName; path: string }> = [
  { title: '我的报名', iconName: 'Ticket', path: ROUTES.mySignups },
  { title: '消息通知', iconName: 'Bell', path: ROUTES.messageSettings },
  { title: '发布工作台', iconName: 'Rocket', path: ROUTES.publish },
  { title: '活动地图', iconName: 'MapPin', path: ROUTES.map },
]

const menuGroups: Array<Array<{
  title: string
  description: string
  iconName: LucideIconName
  path: string
  clickable?: boolean
}>> = [
  [
    { title: '实名认证', description: '已认证', iconName: 'BadgeCheck', path: ROUTES.home, clickable: false },
    { title: '发布工作台', description: '管理活动和草稿', iconName: 'Rocket', path: ROUTES.publish },
    { title: '活动管理', description: '3 场', iconName: 'ClipboardList', path: ROUTES.publish },
  ],
  [
    { title: '消息通知', description: '查看提醒和公告', iconName: 'Bell', path: ROUTES.messageSettings },
    { title: '隐私设置', description: '控制可见范围', iconName: 'Shield', path: ROUTES.home, clickable: false },
    { title: '关于邻聚', description: 'v2.4.1', iconName: 'Info', path: ROUTES.home, clickable: false },
  ],
]

// 这些入口里有一部分还只是页面占位，先禁用跳转，避免把用户带回首页误以为配置已完成。

onShow(() => {
  profileStore.loadProfile()
})
</script>

<template>
  <view class="page-shell mine-shell">
    <StatusCard
      v-if="profileStore.state.loadingProfile"
      title="个人资料加载中"
      description="“我的”页已经接到独立 profile service。"
      tone="info"
    />

    <template v-else-if="profile">
      <view class="mine-hero card-surface">
        <view class="mine-hero-top">
          <view class="mine-avatar">{{ profile.avatarText }}</view>
          <view class="mine-copy">
            <text class="mine-name">{{ profile.nickname }}</text>
            <view class="mine-tags">
              <text class="tag teal">已实名</text>
              <text class="tag orange">活跃用户</text>
            </view>
            <text class="mine-city">{{ profile.city }}</text>
            <text class="mine-tagline">{{ profile.tagline }}</text>
          </view>
        </view>

        <view class="mine-stats">
          <view class="mine-stat">
            <text class="mine-stat-value">{{ profile.signupCount }}</text>
            <text class="mine-stat-label">已参与</text>
          </view>
          <view class="mine-stat-divider" />
          <view class="mine-stat">
            <text class="mine-stat-value">{{ profile.upcomingCount }}</text>
            <text class="mine-stat-label">待开始</text>
          </view>
          <view class="mine-stat-divider" />
          <view class="mine-stat">
            <text class="mine-stat-value">{{ profile.savedCount }}</text>
            <text class="mine-stat-label">已收藏</text>
          </view>
        </view>
      </view>

      <view class="wallet-card card-surface">
        <view class="wallet-copy">
          <text class="wallet-label">账户余额</text>
          <text class="wallet-value">¥328.50</text>
        </view>
        <view class="wallet-actions">
          <button class="wallet-btn ghost-button">充值</button>
          <button class="wallet-btn primary-button">提现</button>
        </view>
      </view>

      <view class="mine-quick">
        <view
          v-for="item in quickActions"
          :key="item.title"
          class="mine-quick-card card-surface"
          @tap="navigateTo(item.path)"
        >
          <AppIcon class="mine-quick-icon" :name="item.iconName" :size="28" color="#0a9e88" />
          <text class="mine-quick-title">{{ item.title }}</text>
        </view>
      </view>

      <view class="mine-group">
        <view v-for="group in menuGroups" :key="group[0].title" class="mine-menu card-surface">
          <view
            v-for="item in group"
            :key="item.title"
            class="mine-menu-item"
            :class="{ 'mine-menu-item-disabled': item.clickable === false }"
            @tap="item.clickable === false ? undefined : navigateTo(item.path)"
          >
            <view class="mine-menu-icon">
              <AppIcon :name="item.iconName" :size="22" color="#0a9e88" />
            </view>
            <view class="mine-menu-copy">
              <text class="mine-menu-title">{{ item.title }}</text>
              <text class="mine-menu-desc">{{ item.description }}</text>
            </view>
            <AppIcon class="mine-menu-arrow" name="ChevronRight" :size="16" color="#8496a5" />
          </view>
        </view>
      </view>
    </template>

    <StatusCard
      v-else
      title="还没有个人资料"
      description="后续登录联调完成后可在这里补用户初始化流程。"
      tone="warning"
    />

    <BottomNav current="mine" />
  </view>
</template>

<style scoped>
.mine-shell {
  padding-bottom: calc(190rpx + env(safe-area-inset-bottom));
}

.mine-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  padding: 28rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0d1f2d 0%, var(--lh-teal) 76%);
  color: #ffffff;
  box-shadow: 0 24rpx 54rpx rgba(10, 20, 32, 0.18);
}

.mine-hero::before,
.mine-hero::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.mine-hero::before {
  top: -24rpx;
  right: -18rpx;
  width: 120rpx;
  height: 120rpx;
}

.mine-hero::after {
  right: 44rpx;
  bottom: -18rpx;
  width: 72rpx;
  height: 72rpx;
}

.mine-hero-top {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.mine-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 108rpx;
  height: 108rpx;
  border-radius: 36rpx;
  background: linear-gradient(135deg, #ff8b58, #ff6b35);
  color: #ffffff;
  font-size: 34rpx;
  font-weight: 700;
  box-shadow: 0 16rpx 30rpx rgba(255, 107, 53, 0.22);
  flex-shrink: 0;
}

.mine-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.mine-name {
  font-size: 36rpx;
  font-weight: 700;
}

.mine-tags {
  display: flex;
  gap: 8rpx;
}

.tag {
  display: inline-flex;
  align-items: center;
  min-height: 32rpx;
  padding: 0 10rpx;
  border-radius: 999rpx;
  font-size: 18rpx;
  font-weight: 700;
}

.tag.teal {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

.tag.orange {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

.mine-city,
.mine-tagline {
  font-size: 22rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.78);
}

.mine-stats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  align-items: center;
  gap: 10rpx;
  padding-top: 6rpx;
}

.mine-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.mine-stat-value {
  font-size: 34rpx;
  font-weight: 700;
  color: #ffffff;
}

.mine-stat-label {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.7);
}

.mine-stat-divider {
  width: 1rpx;
  height: 46rpx;
  background: rgba(255, 255, 255, 0.18);
}

.wallet-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  padding: 24rpx;
  margin-top: 18rpx;
  background: linear-gradient(135deg, var(--lh-orange) 0%, #ff9a6c 100%);
  color: #ffffff;
  border-radius: 40rpx;
  box-shadow: 0 24rpx 48rpx rgba(255, 107, 53, 0.22);
}

.wallet-copy {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.wallet-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.76);
}

.wallet-value {
  font-size: 42rpx;
  font-weight: 700;
}

.wallet-actions {
  display: flex;
  gap: 10rpx;
}

.wallet-btn {
  min-width: 100rpx;
  min-height: 68rpx;
  padding: 0 18rpx;
}

.wallet-btn.ghost-button {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.16);
}

.wallet-btn.primary-button {
  background: rgba(255, 255, 255, 0.22);
  box-shadow: none;
}

.mine-quick {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
  margin-top: 18rpx;
}

.mine-quick-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 18rpx 12rpx;
  border-radius: 28rpx;
}

.mine-quick-icon {
  width: 28rpx;
  height: 28rpx;
}

.mine-quick-title {
  font-size: 20rpx;
  font-weight: 700;
  line-height: 1.35;
  color: var(--lh-text);
  text-align: center;
}

.mine-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 18rpx;
}

.mine-menu {
  display: flex;
  flex-direction: column;
  border-radius: 40rpx;
}

.mine-menu-item {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 20rpx 22rpx;
}

.mine-menu-item-disabled {
  opacity: 0.56;
}

.mine-menu-item + .mine-menu-item {
  border-top: 1rpx solid rgba(26, 38, 51, 0.06);
}

.mine-menu-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54rpx;
  height: 54rpx;
  border-radius: 18rpx;
  background: var(--lh-primary-soft);
}

.mine-menu-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.mine-menu-title {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.mine-menu-desc {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.mine-menu-arrow {
  color: var(--lh-text-soft);
  width: 16rpx;
  height: 16rpx;
  flex-shrink: 0;
}
</style>
