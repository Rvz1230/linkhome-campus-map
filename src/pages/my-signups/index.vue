<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import { useSignupStore } from '@/stores/signup'
import { resolveActivityIconName } from '@/utils/activity-icon'

type SignupFilter = 'all' | 'pending' | 'done' | 'refund'

const signupStore = useSignupStore()
const { mySignups } = storeToRefs(signupStore)
const selectedFilter = shallowRef<SignupFilter>('all')

const tabs: Array<{ key: SignupFilter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待入场' },
  { key: 'done', label: '已完成' },
  { key: 'refund', label: '已退款' },
]

const visibleSignups = computed(() => {
  if (selectedFilter.value === 'all') {
    return mySignups.value
  }

  if (selectedFilter.value === 'pending') {
    return mySignups.value.filter((item) => item.status === '待审核')
  }

  if (selectedFilter.value === 'done') {
    return mySignups.value.filter((item) => item.status === '已完成')
  }

  // 退款状态已经在 mock 数据里预留出来，后续接真实退款链路时只要保持同一状态枚举即可。
  return mySignups.value.filter((item) => item.status === '已退款')
})

function pickCover(title: string) {
  // 封面色块仍然是 mock 视觉，但会尽量跟标题语义保持一致，方便列表一眼分组。
  if (title.includes('夜跑') || title.includes('晨跑')) {
    return 'linear-gradient(135deg, #0a3d28, #1a6040)'
  }

  if (title.includes('书') || title.includes('阅读')) {
    return 'linear-gradient(135deg, #1a1840, #302860)'
  }

  if (title.includes('美食')) {
    return 'linear-gradient(135deg, #3a2010, #6a3820)'
  }

  return 'linear-gradient(135deg, #0a2a40, #10c2a8)'
}

function getCoverIconName(title: string) {
  return resolveActivityIconName(title)
}

onShow(() => {
  signupStore.loadMySignups()
})
</script>

<template>
  <view class="page-shell signup-shell">
    <view class="signup-nav">
      <text class="signup-nav-title">我的报名</text>
      <text class="signup-nav-action">+ 添加新报名</text>
    </view>

    <view class="signup-tabs card-surface">
      <view
        v-for="item in tabs"
        :key="item.key"
        class="signup-tab"
        :class="{ 'signup-tab-active': selectedFilter === item.key }"
        @tap="selectedFilter = item.key"
      >
        {{ item.label }}
      </view>
    </view>

    <StatusCard
      v-if="signupStore.state.loadingRecords"
      title="报名记录加载中"
      description="正在从独立 signup service 拉取你的报名列表。"
      tone="info"
    />

    <StatusCard
      v-else-if="signupStore.state.errorMessage"
      :title="signupStore.state.errorMessage"
      description="报名列表也已从页面静态数据中抽离。"
      tone="error"
    />

    <StatusCard
      v-else-if="visibleSignups.length === 0"
      title="还没有报名记录"
      description="这里会展示待入场、已完成和已退款的报名状态。"
      tone="warning"
    />

    <view v-else class="signup-list">
      <view v-for="item in visibleSignups" :key="item.id" class="signup-card card-surface">
        <view class="signup-card-head">
          <text class="signup-card-title">{{ item.activityTitle }}</text>
          <text class="signup-card-status">{{ item.status }}</text>
        </view>
        <view class="signup-card-body">
          <view class="signup-card-cover" :style="{ background: pickCover(item.activityTitle) }">
            <AppIcon
              class="signup-card-cover-icon"
              :name="getCoverIconName(item.activityTitle)"
              :size="38"
              color="#ffffff"
            />
          </view>
          <view class="signup-card-copy">
            <text class="signup-card-subtitle">{{ item.scheduleLabel }}</text>
            <text class="signup-card-meta">{{ item.submittedAt }}</text>
            <text class="signup-card-meta">{{ item.status === '已完成' ? '活动已结束' : '报名处理中' }}</text>
          </view>
          <view class="signup-card-price">
            <text class="signup-card-price-value">¥80</text>
            <text class="signup-card-price-note">已支付</text>
          </view>
        </view>
        <view class="signup-card-actions">
          <button v-if="item.status === '待审核'" class="signup-card-button ghost-button">申请退款</button>
          <button v-if="item.status === '已通过'" class="signup-card-button primary-button">入场二维码</button>
          <button v-if="item.status === '已完成'" class="signup-card-button ghost-button">再次报名</button>
          <button class="signup-card-button secondary-button">查看详情</button>
        </view>
      </view>
    </view>

    <BottomNav current="mine" />
  </view>
</template>

<style scoped>
.signup-shell {
  padding-bottom: calc(188rpx + env(safe-area-inset-bottom));
}

.signup-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
  margin-bottom: 16rpx;
}

.signup-nav-title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.signup-nav-action {
  display: inline-flex;
  align-items: center;
  min-height: 40rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: var(--lh-orange-light);
  font-size: 22rpx;
  color: var(--lh-primary-strong);
  font-weight: 700;
}

.signup-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8rpx;
  padding: 10rpx;
  border-radius: 40rpx;
}

.signup-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60rpx;
  border-radius: 20rpx;
  background: #ffffff;
  border: 1rpx solid transparent;
  font-size: 22rpx;
  font-weight: 600;
  color: var(--lh-text-muted);
}

.signup-tab-active {
  background: var(--lh-primary-soft);
  color: var(--lh-primary-strong);
  border-color: rgba(16, 194, 168, 0.14);
}

.signup-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.signup-card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 22rpx;
  border-radius: 40rpx;
}

.signup-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.signup-card-title {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.signup-card-status {
  display: inline-flex;
  align-items: center;
  min-height: 34rpx;
  padding: 0 12rpx;
  border-radius: 999rpx;
  background: var(--lh-primary-soft);
  font-size: 18rpx;
  font-weight: 700;
  color: var(--lh-primary-strong);
}

.signup-card-body {
  display: grid;
  grid-template-columns: 92rpx 1fr auto;
  gap: 14rpx;
  align-items: center;
}

.signup-card-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 92rpx;
  height: 92rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
}

.signup-card-cover-icon {
  width: 38rpx;
  height: 38rpx;
}

.signup-card-copy {
  display: flex;
  flex-direction: column;
  gap: 5rpx;
}

.signup-card-subtitle {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.signup-card-meta {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.signup-card-price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
}

.signup-card-price-value {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.signup-card-price-note {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.signup-card-actions {
  display: flex;
  gap: 10rpx;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.signup-card-button {
  min-height: 60rpx;
  padding: 0 18rpx;
}
</style>
