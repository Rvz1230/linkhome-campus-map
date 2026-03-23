<script setup lang="ts">
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'

interface PublishPreviewData {
  title: string
  summary: string
  location: string
  startAt: string
  feeText: string
  seatsLeft: string
}

defineProps<{
  publishStateLabel: string
  tags: string[]
  preview: PublishPreviewData
}>()
</script>

<template>
  <view id="publish-preview" class="section card-surface publish-preview">
    <PublishSectionHeader
      title="发布预览"
      subtitle="这块区域是你现在这份活动卡会长什么样子的快速预览。"
    />
    <text class="publish-preview-state">{{ publishStateLabel }}</text>

    <view class="publish-preview-cover">
      <view class="publish-preview-badge-row">
        <text v-for="item in tags" :key="item" class="pill publish-preview-pill">{{ item }}</text>
      </view>
      <text class="publish-preview-title">{{ preview.title || '活动标题会在这里展示' }}</text>
      <text class="publish-preview-subtitle">
        {{ preview.summary || '填写活动摘要后，这里会同步显示报名页的核心文案。' }}
      </text>
    </view>

    <view class="publish-preview-meta">
      <view class="publish-preview-item">
        <text class="publish-preview-label">地点</text>
        <text class="publish-preview-value">{{ preview.location || '待填写' }}</text>
      </view>
      <view class="publish-preview-item">
        <text class="publish-preview-label">时间</text>
        <text class="publish-preview-value">{{ preview.startAt || '待填写' }}</text>
      </view>
      <view class="publish-preview-item">
        <text class="publish-preview-label">费用</text>
        <text class="publish-preview-value">{{ preview.feeText || '待填写' }}</text>
      </view>
      <view class="publish-preview-item">
        <text class="publish-preview-label">名额</text>
        <text class="publish-preview-value">{{ preview.seatsLeft || '待填写' }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.publish-preview {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0d1f2d 0%, #14364a 100%);
}

.publish-preview-state {
  min-height: 40rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.9);
  font-size: 20rpx;
  font-weight: 700;
  line-height: 40rpx;
}

.publish-preview-cover {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 26rpx;
  border-radius: 32rpx;
  background: linear-gradient(145deg, rgba(16, 194, 168, 0.22), rgba(255, 255, 255, 0.06));
  border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.publish-preview-badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.publish-preview-pill {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
}

.publish-preview-title {
  font-size: 34rpx;
  font-weight: 800;
  color: #ffffff;
}

.publish-preview-subtitle {
  font-size: 22rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.78);
}

.publish-preview-meta {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;
}

.publish-preview-item {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.publish-preview-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.68);
}

.publish-preview-value {
  font-size: 24rpx;
  font-weight: 700;
  color: #ffffff;
}
</style>
