<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import SettingRow from '@/components/common/SettingRow.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import { useProfileStore } from '@/stores/profile'

const profileStore = useProfileStore()
const { messageSettings } = storeToRefs(profileStore)

onShow(() => {
  profileStore.loadMessageSettings()
})
</script>

<template>
  <view class="page-shell">
    <TopNav title="消息设置" subtitle="为订阅消息联调预留开关" />

    <text class="page-title">消息设置</text>
    <text class="page-subtitle">先用组件化设置行承接提醒偏好，后续直接接订阅消息能力。</text>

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

    <view v-else class="section settings-stack">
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

    <StatusCard
      v-if="profileStore.state.savingSettings"
      title="正在保存"
      description="当前是 mock 保存逻辑，后续可无缝替换成真实接口。"
      tone="success"
    />
  </view>
</template>

<style scoped>
.settings-stack {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
</style>
