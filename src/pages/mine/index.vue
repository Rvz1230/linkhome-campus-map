<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import BottomNav from '@/components/common/BottomNav.vue'
import SettingRow from '@/components/common/SettingRow.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import { ROUTES } from '@/constants/routes'
import { useProfileStore } from '@/stores/profile'
import { navigateTo } from '@/utils/router'

const profileStore = useProfileStore()
const { profile } = storeToRefs(profileStore)

onShow(() => {
  profileStore.loadProfile()
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="我的" subtitle="报名、消息与个人资料" :show-back="false" />

    <StatusCard
      v-if="profileStore.state.loadingProfile"
      title="个人资料加载中"
      description="“我的”页已经接到独立 profile service。"
      tone="info"
    />

    <template v-else-if="profile">
      <view class="mine-hero card-surface">
        <view class="mine-avatar">{{ profile.avatarText }}</view>
        <view class="mine-copy">
          <text class="mine-name">{{ profile.nickname }}</text>
          <text class="mine-city">{{ profile.city }}</text>
          <text class="mine-tagline">{{ profile.tagline }}</text>
        </view>
      </view>

      <view class="section mine-stats">
        <view class="mine-stat card-surface">
          <text class="mine-stat-value">{{ profile.signupCount }}</text>
          <text class="mine-stat-label">累计报名</text>
        </view>
        <view class="mine-stat card-surface">
          <text class="mine-stat-value">{{ profile.savedCount }}</text>
          <text class="mine-stat-label">收藏活动</text>
        </view>
        <view class="mine-stat card-surface">
          <text class="mine-stat-value">{{ profile.upcomingCount }}</text>
          <text class="mine-stat-label">待参加</text>
        </view>
      </view>

      <view class="section card-stack">
        <SettingRow
          title="我的报名"
          description="查看审核状态、活动时间和下一步动作。"
          value="进入"
          @click="navigateTo(ROUTES.mySignups)"
        />
        <SettingRow
          title="消息设置"
          description="接下来会在这里挂订阅消息和提醒偏好。"
          value="管理"
          @click="navigateTo(ROUTES.messageSettings)"
        />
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
.mine-hero {
  display: flex;
  align-items: center;
  gap: 22rpx;
  padding: 28rpx;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfd 100%);
}

.mine-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112rpx;
  height: 112rpx;
  border-radius: 36rpx;
  background: linear-gradient(135deg, #2dd3d5 0%, #159ac7 100%);
  color: #ffffff;
  font-size: 34rpx;
  font-weight: 700;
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
  color: var(--lh-text);
}

.mine-city,
.mine-tagline {
  font-size: 24rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.mine-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
}

.mine-stat {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 22rpx;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfd 100%);
}

.mine-stat-value {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--lh-primary-strong);
}

.mine-stat-label {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}

.card-stack {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
</style>
