<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { onLoad } from '@dcloudio/uni-app'
import FormField from '@/components/common/FormField.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import { ROUTES } from '@/constants/routes'
import { useActivityStore } from '@/stores/activity'
import { useSignupStore } from '@/stores/signup'
import { redirectTo } from '@/utils/router'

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

const formReady = computed(() => {
  return !!form.name.trim() && !!form.phone.trim() && !!form.campus.trim()
})

async function handleSubmit() {
  if (!currentDetail.value || !formReady.value) {
    return
  }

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
}

watch(
  () => draft.value,
  (value) => {
    if (!value) {
      return
    }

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
  <view class="page-shell">
    <TopNav title="报名表单" subtitle="确认信息后提交申请" />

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
      <view class="card-surface apply-header">
        <text class="apply-title">报名 {{ currentDetail.title }}</text>
        <text class="apply-subtitle">{{ currentDetail.startAt }} · {{ currentDetail.locationName }}</text>
      </view>

      <view class="section card-surface apply-form">
        <FormField v-model:model-value="form.name" label="姓名" placeholder="请输入你的真实姓名" />
        <FormField
          v-model:model-value="form.phone"
          label="手机号"
          type="number"
          placeholder="用于报名确认和紧急联系"
        />
        <FormField
          v-model:model-value="form.campus"
          label="学校/校区"
          placeholder="例如 同济大学四平路校区"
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

      <view class="section card-surface apply-footer">
        <text class="apply-note">后续可以在这里接入表单校验、订阅消息勾选和协议确认。</text>
        <button
          class="primary-button apply-submit"
          :disabled="!formReady || signupStore.state.submitting"
          @tap="handleSubmit"
        >
          {{ signupStore.state.submitting ? '提交中...' : '提交报名' }}
        </button>
      </view>
    </template>
  </view>
</template>

<style scoped>
.apply-header,
.apply-form,
.apply-footer {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 28rpx;
}

.apply-header {
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfd 100%);
}

.apply-title {
  font-size: 40rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.apply-subtitle,
.apply-note {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.apply-submit {
  width: 100%;
}
</style>
