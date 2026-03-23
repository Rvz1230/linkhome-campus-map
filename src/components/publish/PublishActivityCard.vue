<script setup lang="ts">
import { computed } from 'vue'
import type { PublisherActivitySnapshot } from '@/types/api'

const props = defineProps<{
  activity: PublisherActivitySnapshot
  editing?: boolean
}>()

const emit = defineEmits<{
  edit: []
  submit: []
  takeDown: []
  restore: []
  delete: []
}>()

const workflowTagClass = computed(() => {
  const key = props.activity.workflowStatus.key

  if (key === 'PENDING_REVIEW') {
    return 'amber'
  }

  if (key === 'ONLINE') {
    return 'green'
  }

  if (key === 'OFFLINE') {
    return 'blue'
  }

  if (key === 'REJECTED') {
    return 'red'
  }

  return 'gray'
})

const reviewTagClass = computed(() => {
  const key = props.activity.reviewStatus.key

  if (key === 'APPROVED') {
    return 'green'
  }

  if (key === 'REJECTED') {
    return 'red'
  }

  return 'amber'
})

const submitButtonLabel = computed(() => {
  const key = props.activity.workflowStatus.key

  if (key === 'REJECTED') {
    return '重新提交'
  }

  if (key === 'PENDING_REVIEW') {
    return '再次提交'
  }

  return '提交审核'
})

const canSubmit = computed(() => props.activity.workflowStatus.key !== 'ONLINE')
const canTakeDown = computed(() => props.activity.workflowStatus.key === 'ONLINE')
const canRestore = computed(() => props.activity.workflowStatus.key === 'OFFLINE')
const canDelete = computed(
  () => props.activity.workflowStatus.key !== 'ONLINE' && props.activity.signupCount === 0,
)

const workflowHint = computed(() => {
  const key = props.activity.workflowStatus.key

  if (key === 'PENDING_REVIEW') {
    return '已提交审核，等待管理员处理。'
  }

  if (key === 'ONLINE') {
    return '当前已上线，必要时可以先下架再调整。'
  }

  if (key === 'OFFLINE') {
    return '当前已下架，恢复后会回到草稿态。'
  }

  if (key === 'REJECTED') {
    return '当前已驳回，修改后即可重新提交。'
  }

  return '当前还是草稿态，编辑完成后可以提交审核。'
})

function formatTimestamp(value: string | null) {
  if (!value) {
    return '暂无'
  }

  return value.slice(0, 16).replace('T', ' ')
}
</script>

<template>
  <view class="activity-card card-surface" :class="{ 'activity-card--editing': props.editing }">
    <view class="activity-card-head">
      <view class="activity-card-copy">
        <view class="activity-card-title-row">
          <text class="activity-card-title">{{ props.activity.title }}</text>
          <text v-if="props.editing" class="tag orange">当前编辑</text>
        </view>
        <text class="activity-card-summary">{{ props.activity.summary }}</text>
      </view>

      <view class="activity-card-statuses">
        <text class="tag" :class="workflowTagClass">{{ props.activity.workflowStatus.label }}</text>
        <text class="tag" :class="reviewTagClass">{{ props.activity.reviewStatus.label }}</text>
      </view>
    </view>

    <view class="activity-card-meta">
      <view class="activity-card-meta-item">
        <text class="activity-card-meta-label">主办方</text>
        <text class="activity-card-meta-value">{{ props.activity.organizerName }}</text>
      </view>
      <view class="activity-card-meta-item">
        <text class="activity-card-meta-label">校区 / 场地</text>
        <text class="activity-card-meta-value">{{ props.activity.district }} · {{ props.activity.locationName }}</text>
      </view>
      <view class="activity-card-meta-item">
        <text class="activity-card-meta-label">开始时间</text>
        <text class="activity-card-meta-value">{{ props.activity.startLabel }}</text>
      </view>
      <view class="activity-card-meta-item">
        <text class="activity-card-meta-label">名额</text>
        <text class="activity-card-meta-value">
          {{ props.activity.seatsLeft == null ? '未设置' : `${props.activity.seatsLeft} / ${props.activity.seatsTotal == null ? '未设总量' : props.activity.seatsTotal}` }}
        </text>
      </view>
    </view>

    <view class="activity-card-tags">
      <text v-for="item in props.activity.tags" :key="item" class="pill activity-card-pill">
        {{ item }}
      </text>
    </view>

    <text class="activity-card-note">
      {{ props.activity.hostNote || `更新时间 ${formatTimestamp(props.activity.updatedAt)}` }}
    </text>

    <text class="activity-card-workflow-hint">
      {{ workflowHint }}
    </text>

    <view class="activity-card-actions">
      <button class="ghost-button activity-card-button" @tap="emit('edit')">
        编辑
      </button>

      <button v-if="canSubmit" class="secondary-button activity-card-button" @tap="emit('submit')">
        {{ submitButtonLabel }}
      </button>

      <button v-if="canTakeDown" class="secondary-button activity-card-button" @tap="emit('takeDown')">
        下架
      </button>

      <button v-if="canRestore" class="secondary-button activity-card-button" @tap="emit('restore')">
        恢复
      </button>

      <button v-if="canDelete" class="ghost-button activity-card-button" @tap="emit('delete')">
        删除
      </button>

      <text v-if="!canDelete && props.activity.signupCount > 0" class="activity-card-hint">
        已有报名记录，不能删除
      </text>
    </view>
  </view>
</template>

<style scoped>
.activity-card {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 28rpx;
  border-radius: 36rpx;
}

.activity-card--editing {
  border-color: rgba(16, 194, 168, 0.42);
  box-shadow: 0 20rpx 44rpx rgba(16, 194, 168, 0.12);
}

.activity-card-head {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.activity-card-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.activity-card-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10rpx;
}

.activity-card-title {
  font-size: 30rpx;
  font-weight: 800;
  color: var(--lh-text);
}

.activity-card-summary {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.activity-card-statuses {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
}

.activity-card-meta {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;
}

.activity-card-meta-item {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  padding: 18rpx;
  border-radius: 24rpx;
  background: var(--lh-bg-soft);
}

.activity-card-meta-label {
  font-size: 20rpx;
  color: var(--lh-text-soft);
}

.activity-card-meta-value {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.activity-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.activity-card-pill {
  color: var(--lh-text-muted);
  background: var(--lh-bg-soft);
}

.activity-card-note {
  font-size: 20rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.activity-card-workflow-hint {
  font-size: 20rpx;
  line-height: 1.6;
  color: var(--lh-text-soft);
}

.activity-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.activity-card-button {
  flex: 1;
  min-width: 152rpx;
}

.activity-card-hint {
  width: 100%;
  font-size: 20rpx;
  color: var(--lh-text-soft);
}
</style>
