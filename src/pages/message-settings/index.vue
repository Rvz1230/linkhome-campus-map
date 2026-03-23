<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import SettingRow from '@/components/common/SettingRow.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import { useProfileStore } from '@/stores/profile'
import type { LucideIconName } from '@/types/icon'

const profileStore = useProfileStore()
const { messageSettings } = storeToRefs(profileStore)

const todayNotifications: Array<{
  title: string
  description: string
  time: string
  iconName: LucideIconName
  unread: boolean
}> = [
  {
    title: '活动提醒',
    description: '春季爵士音乐会将于今晚 19:30 开始，请提前 10 分钟凭码入场。',
    time: '1 小时前',
    iconName: 'Music2',
    unread: true,
  },
  {
    title: '报名成功',
    description: '你已成功报名「社区晨跑打卡」，明日 07:00 见！',
    time: '3 小时前',
    iconName: 'BadgeCheck',
    unread: true,
  },
  {
    title: '附近新活动',
    description: '你附近新增了「古典钢琴沙龙」和「非洲鼓工作坊」，快来看看！',
    time: '6 小时前',
    iconName: 'Sparkles',
    unread: false,
  },
]

const yesterdayNotifications: Array<{
  title: string
  description: string
  time: string
  iconName: LucideIconName
  unread: boolean
}> = [
  {
    title: '活动时间变更',
    description: '「手作美食分享沙龙」时间调整为 4月7日 15:00，请注意。',
    time: '昨天 14:30',
    iconName: 'TriangleAlert',
    unread: false,
  },
  {
    title: '账号登录提醒',
    description: '你的账号在 iPhone 16 上登录，如非本人操作请及时修改密码。',
    time: '昨天 09:15',
    iconName: 'Shield',
    unread: false,
  },
]

// 上面的消息列表是演示 feed，真正会保存到后端的只有下面这组提醒偏好。
onShow(() => {
  profileStore.loadMessageSettings()
})
</script>

<template>
  <view class="page-shell message-shell">
    <view class="message-nav">
      <text class="message-nav-title">消息通知</text>
      <text class="message-nav-action">全部已读</text>
    </view>

    <StatusCard
      v-if="profileStore.state.loadingSettings"
      title="消息设置加载中"
      description="正在读取消息提醒偏好。"
      tone="info"
    />

    <StatusCard
      v-else-if="profileStore.state.errorMessage"
      :title="profileStore.state.errorMessage"
      description="设置页已经从静态配置抽成独立 store。"
      tone="error"
    />

    <template v-else>
      <view class="message-group">
        <text class="message-group-title">今天</text>
      <view class="message-list card-surface">
        <view v-for="item in todayNotifications" :key="item.title" class="message-item">
          <view class="message-icon-wrap">
              <view class="message-icon">
                <AppIcon :name="item.iconName" :size="30" color="#0a9e88" />
              </view>
              <view v-if="item.unread" class="message-dot" />
            </view>
            <view class="message-copy">
              <text class="message-title">{{ item.title }}</text>
              <text class="message-desc">{{ item.description }}</text>
              <text class="message-time">{{ item.time }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="message-group">
        <text class="message-group-title">昨天</text>
        <view class="message-list card-surface">
        <view v-for="item in yesterdayNotifications" :key="item.title" class="message-item message-item-muted">
          <view class="message-icon-wrap">
              <view class="message-icon">
                <AppIcon :name="item.iconName" :size="30" color="#0a9e88" />
              </view>
            </view>
            <view class="message-copy">
              <text class="message-title">{{ item.title }}</text>
              <text class="message-desc">{{ item.description }}</text>
              <text class="message-time">{{ item.time }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="message-group">
        <text class="message-group-title">提醒偏好</text>
        <view class="message-settings">
          <SettingRow
            v-for="item in messageSettings"
            :key="item.key"
            :title="item.title"
            :description="item.description"
            :switch-value="item.enabled"
            mode="switch"
            @toggle="profileStore.toggleMessageSetting(item.key, $event)"
          />
        </view>
      </view>

      <StatusCard
        v-if="profileStore.state.savingSettings"
        title="正在保存"
        description="当前是 mock 保存逻辑，后续可无缝替换成真实接口。"
        tone="success"
      />
    </template>

    <BottomNav current="messageSettings" />
  </view>
</template>

<style scoped>
.message-shell {
  padding-bottom: calc(188rpx + env(safe-area-inset-bottom));
}

.message-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.message-nav-title {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.message-nav-action {
  display: inline-flex;
  align-items: center;
  min-height: 40rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: var(--lh-teal-light);
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-primary-strong);
}

.message-group {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 16rpx;
}

.message-group-title {
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: var(--lh-text-soft);
}

.message-list,
.message-settings {
  display: flex;
  flex-direction: column;
}

.message-settings {
  gap: 12rpx;
}

.message-item {
  display: flex;
  gap: 14rpx;
  padding: 18rpx 20rpx;
}

.message-item + .message-item {
  border-top: 1rpx solid rgba(26, 38, 51, 0.06);
}

.message-item-muted {
  opacity: 0.72;
}

.message-icon-wrap {
  position: relative;
  flex-shrink: 0;
}

.message-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84rpx;
  height: 84rpx;
  border-radius: 28rpx;
  background: var(--lh-primary-soft);
}

.message-dot {
  position: absolute;
  top: 4rpx;
  right: 4rpx;
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: var(--lh-accent);
}

.message-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5rpx;
}

.message-title {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.message-desc {
  font-size: 22rpx;
  line-height: 1.55;
  color: var(--lh-text-muted);
}

.message-time {
  font-size: 18rpx;
  color: var(--lh-text-soft);
}

.message-settings {
  padding: 8rpx 0;
}
</style>
