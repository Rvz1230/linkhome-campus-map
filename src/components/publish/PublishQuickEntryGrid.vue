<script setup lang="ts">
import AppIcon from '@/components/common/AppIcon.vue'
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'
import type { LucideIconName } from '@/types/icon'

interface QuickEntryItem {
  title: string
  subtitle: string
  iconName: LucideIconName
  anchor: string
}

defineProps<{
  items: QuickEntryItem[]
}>()

const emit = defineEmits<{
  select: [string]
}>()
</script>

<template>
  <view class="section">
    <PublishSectionHeader title="快捷入口" link="按需跳转" />
    <view class="publish-quick-grid">
      <view
        v-for="item in items"
        :key="item.title"
        class="publish-quick-card card-surface"
        @tap="emit('select', item.anchor)"
      >
        <view class="publish-quick-icon">
          <AppIcon :name="item.iconName" :size="28" color="#0a9e88" />
        </view>
        <view class="publish-quick-copy">
          <text class="publish-quick-title">{{ item.title }}</text>
          <text class="publish-quick-subtitle">{{ item.subtitle }}</text>
        </view>
        <text class="publish-quick-action">进入</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.publish-quick-grid {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.publish-quick-card {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 22rpx;
  border-radius: 34rpx;
}

.publish-quick-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: 24rpx;
  background: var(--lh-teal-light);
}

.publish-quick-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.publish-quick-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.publish-quick-subtitle {
  font-size: 22rpx;
  color: var(--lh-text-muted);
}

.publish-quick-action {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-primary-strong);
}
</style>
