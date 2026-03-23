<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { onLoad } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import FormField from '@/components/common/FormField.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import { ROUTES } from '@/constants/routes'
import { useActivityStore } from '@/stores/activity'
import { useSignupStore } from '@/stores/signup'
import { redirectTo, relaunchTo } from '@/utils/router'
import { resolveActivityIconName } from '@/utils/activity-icon'

const signupStore = useSignupStore()
const activityStore = useActivityStore()

const { draft } = storeToRefs(signupStore)
const { currentDetail } = storeToRefs(activityStore)

const form = reactive({
  name: '',
  phone: '',
  campus: '',
  emergencyContact: '',
  note: '',
})

const paymentMethod = shallowRef<'wechat' | 'alipay'>('wechat')
const attempted = shallowRef(false)

const fieldErrors = computed(() => {
  return {
    name: attempted.value && !form.name.trim() ? '姓名不能为空' : '',
    phone: attempted.value && !/^1\d{10}$/.test(form.phone.trim()) ? '请输入正确的手机号' : '',
    campus: attempted.value && !form.campus.trim() ? '学校/校区不能为空' : '',
  }
})

const formReady = computed(() => {
  return !!form.name.trim() && /^1\d{10}$/.test(form.phone.trim()) && !!form.campus.trim()
})

const summaryIconName = computed(() => {
  if (!currentDetail.value) {
    return 'Music2'
  }

  return resolveActivityIconName(currentDetail.value.title, currentDetail.value.tags)
})

// 报名页既可能从详情页进入，也可能被直达；没有返回栈时就回首页，避免空路径跳转。
function handleBack() {
  const pages = getCurrentPages()

  if (pages.length > 1) {
    uni.navigateBack()
    return
  }

  relaunchTo(ROUTES.home)
}

async function handleSubmit() {
  attempted.value = true

  if (!currentDetail.value || !formReady.value) {
    return
  }

  try {
    const record = await signupStore.submit({
      activityId: currentDetail.value.id,
      name: form.name,
      phone: form.phone,
      campus: form.campus,
      emergencyContact: form.emergencyContact,
      note: form.note,
    })

    if (record) {
      redirectTo(ROUTES.applySuccess, { id: currentDetail.value.id, signupId: record.id })
    }
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : signupStore.state.errorMessage || '报名提交失败',
      icon: 'none',
    })
  }
}

watch(
  () => draft.value,
  (value) => {
    if (!value) {
      return
    }

    // 草稿只负责初始化默认值，后续表单编辑保持在本地状态里，不让异步回填反复覆盖用户输入。
    Object.assign(form, value)
  },
  { immediate: true },
)

onLoad((options) => {
  const id = typeof options?.id === 'string' ? options.id : ''

  if (id) {
    activityStore.loadDetail(id)
    signupStore.loadDraft(id)
  }
})
</script>

<template>
  <view class="page-shell apply-shell">
    <view class="apply-nav">
      <view class="apply-nav-back" @tap="handleBack">
        <AppIcon name="ChevronLeft" :size="22" color="#1a2633" />
      </view>
      <view class="apply-nav-copy">
        <text class="apply-nav-title">填写报名信息</text>
        <text class="apply-nav-subtitle">确认信息后提交申请</text>
      </view>
      <view class="apply-nav-action">保存</view>
    </view>

    <StatusCard
      v-if="signupStore.state.loadingDraft || activityStore.state.loadingDetail"
      title="报名信息准备中"
      description="正在从个人资料和活动详情 service 中组合默认表单。"
      tone="info"
    />

    <StatusCard
      v-else-if="signupStore.state.errorMessage || activityStore.state.errorMessage"
      :title="signupStore.state.errorMessage || activityStore.state.errorMessage"
      description="报名表单仍然只依赖 store 和 service，后续接后端不需要重写页面。"
      tone="error"
    />

    <template v-else-if="currentDetail">
      <view class="apply-alert" :class="{ 'apply-alert-error': signupStore.state.errorMessage || activityStore.state.errorMessage }">
        <view class="apply-alert-icon">
          <AppIcon name="BadgeInfo" :size="22" color="#e05628" />
        </view>
        <view class="apply-alert-copy">
          <text class="apply-alert-title">请确认报名信息</text>
          <text class="apply-alert-desc">提交后会生成电子票，并在“我的报名”里继续跟进审核结果。</text>
        </view>
      </view>

      <view class="apply-stepper card-surface">
        <view class="apply-step done">
          <view class="apply-step-dot">
            <AppIcon name="CircleCheckBig" :size="18" color="#ffffff" />
          </view>
          <text class="apply-step-label">选票</text>
        </view>
        <view class="apply-step-line done" />
        <view class="apply-step active">
          <view class="apply-step-dot">2</view>
          <text class="apply-step-label">信息</text>
        </view>
        <view class="apply-step-line" />
        <view class="apply-step">
          <view class="apply-step-dot">3</view>
          <text class="apply-step-label">支付</text>
        </view>
      </view>

      <view class="apply-summary card-surface">
        <view class="apply-summary-cover">
          <AppIcon :name="summaryIconName" :size="36" color="#ffffff" />
        </view>
        <view class="apply-summary-copy">
          <text class="apply-summary-title">{{ currentDetail.title }}</text>
          <text class="apply-summary-meta">{{ currentDetail.startAt }} · {{ currentDetail.locationName }}</text>
          <text class="apply-summary-price">{{ currentDetail.feeText }}</text>
        </view>
      </view>

      <view class="apply-section card-surface">
        <text class="apply-section-title">报名信息</text>
        <FormField
          v-model:model-value="form.name"
          label="真实姓名"
          placeholder="请输入与身份证一致的姓名"
          :error="fieldErrors.name"
        />
        <FormField
          v-model:model-value="form.phone"
          label="手机号"
          type="number"
          placeholder="11位手机号"
          :error="fieldErrors.phone"
        />
        <FormField
          v-model:model-value="form.campus"
          label="学校/校区"
          placeholder="例如 同济大学四平路校区"
          :error="fieldErrors.campus"
        />
        <FormField
          v-model:model-value="form.emergencyContact"
          label="紧急联系人"
          placeholder="选填，提升安全感"
        />
        <FormField
          v-model:model-value="form.note"
          label="补充说明"
          type="textarea"
          placeholder="介绍一下你的参与期待，方便主理人快速了解你"
        />
      </view>

      <view class="apply-section card-surface">
        <text class="apply-section-title">支付方式</text>
        <view class="pay-option" :class="{ 'pay-option-active': paymentMethod === 'wechat' }" @tap="paymentMethod = 'wechat'">
          <view class="pay-option-left">
            <view class="pay-option-icon pay-option-wechat">
              <AppIcon name="Wallet" :size="22" color="#07c160" />
            </view>
            <view>
              <text class="pay-option-title">微信支付</text>
              <text class="pay-option-subtitle">推荐 · 速度最快</text>
            </view>
          </view>
          <view class="pay-option-check" :class="{ active: paymentMethod === 'wechat' }">
            <AppIcon v-if="paymentMethod === 'wechat'" name="CircleCheckBig" :size="18" color="#ffffff" />
          </view>
        </view>
        <view class="pay-option" :class="{ 'pay-option-active': paymentMethod === 'alipay' }" @tap="paymentMethod = 'alipay'">
          <view class="pay-option-left">
            <view class="pay-option-icon pay-option-alipay">
              <AppIcon name="CreditCard" :size="22" color="#1677ff" />
            </view>
            <view>
              <text class="pay-option-title">支付宝</text>
              <text class="pay-option-subtitle">备用支付方式</text>
            </view>
          </view>
          <view class="pay-option-check" :class="{ active: paymentMethod === 'alipay' }">
            <AppIcon v-if="paymentMethod === 'alipay'" name="CircleCheckBig" :size="18" color="#ffffff" />
          </view>
        </view>
      </view>

      <view class="apply-section card-surface">
        <text class="apply-section-title">温馨提示</text>
        <text class="apply-note">提交前请确认手机号和学校信息无误，后续可以在消息中心收到活动提醒与审核结果。</text>
      </view>

      <view class="apply-sticky-footer card-surface">
        <view>
          <text class="apply-sticky-label">实付</text>
          <text class="apply-sticky-price">{{ currentDetail.feeText }}</text>
        </view>
        <button
          class="primary-button apply-submit"
          :disabled="!formReady || signupStore.state.submitting"
          @tap="handleSubmit"
        >
          {{ signupStore.state.submitting ? '提交中...' : '去支付' }}
        </button>
      </view>
    </template>
  </view>
</template>

<style scoped>
.apply-shell {
  padding-bottom: calc(208rpx + env(safe-area-inset-bottom));
}

.apply-nav {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.apply-nav-back,
.apply-nav-action {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 68rpx;
  height: 68rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid rgba(26, 38, 51, 0.06);
  color: var(--lh-text);
}

.apply-nav-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.apply-nav-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.apply-nav-subtitle {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.apply-alert {
  display: flex;
  gap: 14rpx;
  padding: 18rpx 20rpx;
  border-radius: 28rpx;
  background: #fff3f3;
  border: 1rpx solid rgba(228, 93, 93, 0.16);
}

.apply-alert-icon {
  flex-shrink: 0;
}

.apply-alert-copy {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.apply-alert-title {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.apply-alert-desc,
.apply-note {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.apply-stepper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  padding: 18rpx 22rpx;
  margin-top: 18rpx;
  border-radius: 40rpx;
}

.apply-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.apply-step-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  background: #edf3f7;
  color: var(--lh-text-muted);
  font-weight: 700;
}

.apply-step.done .apply-step-dot,
.apply-step.active .apply-step-dot {
  background: var(--lh-primary);
  color: #ffffff;
}

.apply-step-label {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.apply-step.active .apply-step-label {
  color: var(--lh-primary-strong);
}

.apply-step-line {
  flex: 1;
  height: 2rpx;
  background: #dfe7eb;
  margin-top: -14rpx;
}

.apply-step-line.done {
  background: var(--lh-primary);
}

.apply-summary {
  display: flex;
  gap: 16rpx;
  padding: 22rpx;
  margin-top: 18rpx;
  align-items: center;
  border-radius: 40rpx;
}

.apply-summary-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, var(--lh-teal), var(--lh-teal-dark));
  flex-shrink: 0;
}

.apply-summary-copy {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.apply-summary-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.apply-summary-meta {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}

.apply-summary-price {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-accent);
}

.apply-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 26rpx;
  margin-top: 18rpx;
  border-radius: 40rpx;
}

.apply-section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.pay-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 18rpx 18rpx;
  border-radius: 28rpx;
  background: #ffffff;
  border: 1rpx solid rgba(26, 38, 51, 0.06);
}

.pay-option-active {
  border-color: rgba(16, 194, 168, 0.32);
  background: rgba(16, 194, 168, 0.06);
}

.pay-option-left {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.pay-option-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54rpx;
  height: 54rpx;
  border-radius: 18rpx;
}

.pay-option-wechat {
  background: rgba(7, 193, 96, 0.12);
}

.pay-option-alipay {
  background: rgba(22, 119, 255, 0.12);
}

.pay-option-title {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.pay-option-subtitle {
  display: block;
  margin-top: 4rpx;
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.pay-option-check {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(26, 38, 51, 0.2);
  color: transparent;
}

.pay-option-check.active {
  color: #ffffff;
  border-color: var(--lh-primary);
  background: var(--lh-primary);
}

.apply-sticky-footer {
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

.apply-sticky-label {
  display: block;
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.apply-sticky-price {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: var(--lh-orange-dark);
}

.apply-submit {
  min-width: 248rpx;
}
</style>
