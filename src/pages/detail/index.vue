<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'
import { onLoad } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import { ROUTES } from '@/constants/routes'
import { useActivityStore } from '@/stores/activity'
import { formatSeatsLeft } from '@/utils/format'
import { navigateTo, relaunchTo } from '@/utils/router'
import { resolveActivityIconName } from '@/utils/activity-icon'

const activityStore = useActivityStore()
const { currentDetail } = storeToRefs(activityStore)

type TicketKey = 'regular' | 'vip'

interface TicketOption {
  key: TicketKey
  label: string
  price: string
  subtitle: string
  quantity: number
  selected: boolean
}

const ticketQuantities = reactive<Record<TicketKey, number>>({
  regular: 1,
  vip: 0,
})

const ticketOptions = computed<TicketOption[]>(() => {
  if (!currentDetail.value) {
    return []
  }

  return [
    {
      key: 'regular',
      label: '普通票',
      price: currentDetail.value.feeText,
      subtitle: '含 1 杯饮品 · 现场签到',
      quantity: ticketQuantities.regular,
      selected: ticketQuantities.regular > 0,
    },
    {
      key: 'vip',
      label: 'VIP 席',
      price: '¥158',
      subtitle: '前排座位 · 含餐饮',
      quantity: ticketQuantities.vip,
      selected: ticketQuantities.vip > 0,
    },
  ]
})

const selectedTicketCount = computed(() => ticketQuantities.regular + ticketQuantities.vip)

const ticketTotalText = computed(() => {
  if (!currentDetail.value) {
    return ''
  }

  const selectedTickets = ticketOptions.value.filter((ticket) => ticket.quantity > 0)

  if (!selectedTickets.length) {
    return '请选择票种'
  }

  let total = 0
  let hasParseablePrice = false

  for (const ticket of selectedTickets) {
    const price = parseTicketPrice(ticket.price)

    if (price == null) {
      continue
    }

    hasParseablePrice = true
    total += price * ticket.quantity
  }

  if (!hasParseablePrice) {
    return `${selectedTicketCount.value} 张`
  }

  if (total <= 0) {
    return '免费'
  }

  return `¥${total}`
})

function parseTicketPrice(priceText: string) {
  const normalized = priceText.trim().replace(/[\s,]/g, '').replace(/起$/, '')

  if (normalized === '免费') {
    return 0
  }

  const match = normalized.match(/^¥?(\d+(?:\.\d+)?)$/)

  if (!match) {
    return null
  }

  return Number(match[1])
}

function incrementTicket(ticketKey: TicketKey) {
  ticketQuantities[ticketKey] += 1
}

function decrementTicket(ticketKey: TicketKey) {
  if (ticketQuantities[ticketKey] <= 0) {
    return
  }

  ticketQuantities[ticketKey] -= 1
}

const activityIconName = computed(() => {
  if (!currentDetail.value) {
    return 'Music2'
  }

  return resolveActivityIconName(currentDetail.value.title, currentDetail.value.tags)
})

const signupProgressPercent = computed(() => {
  if (!currentDetail.value) {
    return 0
  }

  const totalSeats = currentDetail.value.signupCount + currentDetail.value.seatsLeft

  if (totalSeats <= 0) {
    return 0
  }

  return Math.min(100, Math.round((currentDetail.value.signupCount / totalSeats) * 100))
})

// 详情页既可能从列表层级进入，也可能被直达；没有返回栈时回首页，避免空白返回。
function handleBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
    return
  }

  relaunchTo(ROUTES.home)
}

function handleFavorite() {
  uni.showToast({
    title: '已收藏',
    icon: 'none',
  })
}

function handleShare() {
  uni.showToast({
    title: '已分享',
    icon: 'none',
  })
}

onLoad((options) => {
  const id = typeof options?.id === 'string' ? options.id : ''

  if (id) {
    activityStore.loadDetail(id)
  }
})
</script>

<template>
  <view class="page-shell detail-shell">
    <StatusCard
      v-if="activityStore.state.loadingDetail"
      title="活动详情加载中"
      description="正在读取 mock service 中的完整详情数据。"
      tone="info"
    />

    <StatusCard
      v-else-if="activityStore.state.errorMessage"
      :title="activityStore.state.errorMessage"
      description="详情页和报名页已拆成独立路由，后端接入只需替换 service。"
      tone="error"
      action-label="回到首页"
      @action="relaunchTo(ROUTES.home)"
    />

    <template v-else-if="currentDetail">
      <view class="detail-hero card-surface" :style="{ background: `linear-gradient(145deg, ${currentDetail.accentColor} 0%, #1f3648 78%)` }">
        <view class="detail-hero-nav">
          <view class="detail-nav-btn" @tap="handleBack">
            <AppIcon name="ChevronLeft" :size="22" color="#ffffff" />
          </view>
          <view class="detail-nav-actions">
            <view class="detail-nav-btn" @tap="handleFavorite">
              <AppIcon name="Heart" :size="20" color="#ffffff" />
            </view>
            <view class="detail-nav-btn" @tap="handleShare">
              <AppIcon name="Share2" :size="20" color="#ffffff" />
            </view>
          </view>
        </view>
        <view class="detail-hero-body">
          <text class="detail-hero-kicker">{{ currentDetail.status }}</text>
          <text class="detail-hero-title">{{ currentDetail.title }}</text>
          <text class="detail-hero-subtitle">{{ currentDetail.summary }}</text>
        </view>
      </view>

      <view class="detail-stats">
        <view class="detail-stat card-surface">
          <text class="detail-stat-value">{{ currentDetail.signupCount }}</text>
          <text class="detail-stat-label">已报名</text>
        </view>
        <view class="detail-stat card-surface">
          <text class="detail-stat-value">{{ currentDetail.seatsLeft }}</text>
          <text class="detail-stat-label">剩余</text>
        </view>
        <view class="detail-stat card-surface">
          <text class="detail-stat-value">4.9</text>
          <text class="detail-stat-label">评分</text>
        </view>
        <view class="detail-stat card-surface">
          <text class="detail-stat-value">{{ currentDetail.feeText }}</text>
          <text class="detail-stat-label">起</text>
        </view>
      </view>

      <view class="detail-section card-surface">
        <view class="detail-row">
          <view class="detail-icon">
            <AppIcon name="CalendarDays" :size="20" color="#0a9e88" />
          </view>
          <view class="detail-row-copy">
            <text class="detail-row-label">活动时间</text>
            <text class="detail-row-value">{{ currentDetail.startAt }}</text>
          </view>
        </view>
        <view class="detail-row">
          <view class="detail-icon">
            <AppIcon name="MapPin" :size="20" color="#0a9e88" />
          </view>
          <view class="detail-row-copy">
            <text class="detail-row-label">活动地点</text>
            <text class="detail-row-value">{{ currentDetail.locationName }}</text>
          </view>
          <view class="detail-row-link detail-row-link-icon" @tap="navigateTo(ROUTES.map)">
            <text>导航</text>
            <AppIcon name="ArrowRight" :size="16" color="#0a9e88" />
          </view>
        </view>
        <view class="detail-row detail-row-progress">
          <view class="detail-row-copy">
            <text class="detail-row-label">报名情况</text>
            <view class="detail-progress-text">
              <text class="detail-row-value">{{ currentDetail.signupCount }} / {{ currentDetail.signupCount + currentDetail.seatsLeft }} 人</text>
              <text class="detail-row-link">{{ formatSeatsLeft(currentDetail.seatsLeft) }}</text>
            </view>
          </view>
          <view class="detail-progress">
            <view class="detail-progress-fill" :style="{ width: `${signupProgressPercent}%` }" />
          </view>
        </view>
      </view>

      <view class="detail-section card-surface">
        <view class="detail-host">
          <view class="detail-host-avatar">
            <AppIcon :name="activityIconName" :size="34" color="#ffffff" />
          </view>
          <view class="detail-host-copy">
            <text class="detail-section-title">主理人</text>
            <text class="detail-host-name">{{ currentDetail.organizer }}</text>
            <text class="detail-host-note">{{ currentDetail.hostNote }}</text>
          </view>
          <button class="detail-follow">关注</button>
        </view>
      </view>

      <view class="detail-section card-surface">
        <text class="detail-section-title">活动介绍</text>
        <text class="detail-copy">{{ currentDetail.summary }}</text>
        <view class="detail-tags">
          <text v-for="tag in currentDetail.tags" :key="tag" class="pill">{{ tag }}</text>
        </view>
      </view>

      <view class="detail-section card-surface">
        <text class="detail-section-title">流程安排</text>
        <view class="detail-list">
          <view v-for="item in currentDetail.agenda" :key="item" class="detail-list-item">
            <view class="detail-list-dot" />
            <text class="detail-list-text">{{ item }}</text>
          </view>
        </view>
      </view>

      <view class="detail-section card-surface">
        <text class="detail-section-title">选择票种</text>
        <view class="ticket-list">
          <view
            v-for="ticket in ticketOptions"
            :key="ticket.key"
            class="ticket-card"
            :class="{ 'ticket-card-active': ticket.selected }"
          >
            <view>
              <text class="ticket-title">{{ ticket.label }}</text>
              <text class="ticket-subtitle">{{ ticket.subtitle }}</text>
            </view>
            <view class="ticket-meta">
              <text class="ticket-price">{{ ticket.price }}</text>
              <view class="ticket-stepper">
                <view
                  class="ticket-stepper-btn"
                  :class="{ 'ticket-stepper-btn-disabled': ticket.quantity <= 0 }"
                  @tap="decrementTicket(ticket.key)"
                >
                  <AppIcon name="Minus" :size="16" color="#1a2633" />
                </view>
                <text class="ticket-stepper-count">{{ ticket.quantity }}</text>
                <view class="ticket-stepper-btn" @tap="incrementTicket(ticket.key)">
                  <AppIcon name="Plus" :size="16" color="#1a2633" />
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="detail-sticky-footer card-surface">
        <view>
          <text class="detail-sticky-label">合计 · {{ selectedTicketCount }} 张</text>
          <text class="detail-sticky-price">{{ ticketTotalText }}</text>
        </view>
        <button class="primary-button detail-sticky-button" @tap="navigateTo(ROUTES.apply, { id: currentDetail.id })">
          <text>立即报名</text>
          <AppIcon name="ArrowRight" :size="18" color="#ffffff" />
        </button>
      </view>
    </template>
  </view>
</template>

<style scoped>
.detail-shell {
  padding-bottom: calc(208rpx + env(safe-area-inset-bottom));
}

.detail-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding: 30rpx;
  color: #ffffff;
  overflow: hidden;
  border: none;
  box-shadow: 0 26rpx 60rpx rgba(16, 194, 168, 0.2);
}

.detail-hero::before,
.detail-hero::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.detail-hero::before {
  top: -30rpx;
  right: -16rpx;
  width: 126rpx;
  height: 126rpx;
}

.detail-hero::after {
  right: 50rpx;
  bottom: -16rpx;
  width: 72rpx;
  height: 72rpx;
}

.detail-hero-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.detail-nav-actions {
  display: flex;
  gap: 10rpx;
}

.detail-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.detail-hero-body {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.detail-hero-kicker {
  font-size: 18rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: rgba(255, 255, 255, 0.82);
}

.detail-hero-title {
  font-size: 42rpx;
  font-weight: 700;
  line-height: 1.18;
}

.detail-hero-subtitle {
  font-size: 24rpx;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.82);
}

.detail-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10rpx;
  margin-top: 16rpx;
}

.detail-stat {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx 12rpx;
  text-align: center;
  border-radius: 24rpx;
}

.detail-stat-value {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.detail-stat-label {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 24rpx;
  margin-top: 16rpx;
}

.detail-section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
}

.detail-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 52rpx;
  border-radius: 18rpx;
  background: var(--lh-primary-soft);
  flex-shrink: 0;
}

.detail-row-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.detail-row-label {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.detail-row-value,
.detail-copy,
.detail-host-note {
  font-size: 22rpx;
  line-height: 1.65;
  color: var(--lh-text-muted);
}

.detail-row-link {
  font-size: 20rpx;
  font-weight: 700;
  color: var(--lh-primary-strong);
  flex-shrink: 0;
}

.detail-row-link-icon {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
}

.detail-progress-text {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
}

.detail-progress {
  height: 10rpx;
  border-radius: 999rpx;
  background: #edf3f7;
  overflow: hidden;
}

.detail-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(135deg, var(--lh-primary), var(--lh-accent));
}

.detail-host {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.detail-host-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84rpx;
  height: 84rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, var(--lh-primary), #0a9e88);
  color: #ffffff;
  flex-shrink: 0;
}

.detail-host-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.detail-host-name {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.detail-follow {
  min-height: 60rpx;
  padding: 0 20rpx;
  border-radius: 28rpx;
  background: var(--lh-teal-light);
  color: var(--lh-teal-dark);
  font-size: 22rpx;
  font-weight: 700;
  border: none;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.detail-list-item {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
}

.detail-list-dot {
  width: 12rpx;
  height: 12rpx;
  margin-top: 10rpx;
  border-radius: 50%;
  background: var(--lh-primary);
  flex-shrink: 0;
}

.detail-list-text {
  flex: 1;
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.ticket-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.ticket-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 20rpx;
  border-radius: 28rpx;
  background: #ffffff;
  border: 1rpx solid rgba(26, 38, 51, 0.06);
}

.ticket-card-active {
  border-color: rgba(16, 194, 168, 0.32);
  box-shadow: 0 14rpx 32rpx rgba(16, 194, 168, 0.12);
}

.ticket-title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.ticket-subtitle {
  display: block;
  margin-top: 6rpx;
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.ticket-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10rpx;
}

.ticket-price {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-orange-dark);
}

.ticket-stepper {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-height: 48rpx;
  padding: 0 12rpx;
  border-radius: 999rpx;
  background: var(--lh-bg);
}

.ticket-stepper-btn,
.ticket-stepper-count {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.ticket-stepper-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: rgba(26, 38, 51, 0.08);
}

.ticket-stepper-btn-disabled {
  opacity: 0.35;
}

.detail-sticky-footer {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: calc(20rpx + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 18rpx 20rpx;
  z-index: 20;
  border-radius: 40rpx;
}

.detail-sticky-label {
  display: block;
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.detail-sticky-price {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-orange-dark);
}

.detail-sticky-button {
  min-width: 248rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}
</style>
