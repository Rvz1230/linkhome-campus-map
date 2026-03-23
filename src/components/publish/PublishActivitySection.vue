<script setup lang="ts">
import { computed } from 'vue'
import StatusCard from '@/components/common/StatusCard.vue'
import PublishActivityCard from '@/components/publish/PublishActivityCard.vue'
import PublishSectionHeader from '@/components/publish/PublishSectionHeader.vue'
import type { ActivityWorkflowFilterKey, PublisherActivitySnapshot } from '@/types/api'

interface ActivityWorkflowFilterOption {
  key: ActivityWorkflowFilterKey
  label: string
}

const props = withDefaults(
  defineProps<{
    loading: boolean
    errorMessage: string
    items: PublisherActivitySnapshot[]
    syncLabel: string
    syncDisabled?: boolean
    editingActivityId: string | null
    editingActivityTitle: string
    workflowFilter: ActivityWorkflowFilterKey
    workflowFilterOptions: ActivityWorkflowFilterOption[]
  }>(),
  {
    syncDisabled: false,
  },
)

const emit = defineEmits<{
  reload: []
  sync: []
  edit: [string]
  submit: [string]
  takeDown: [string]
  restore: [string]
  delete: [string]
  changeFilter: [ActivityWorkflowFilterKey]
}>()

const activeFilterLabel = computed(() => {
  return props.workflowFilterOptions.find((item) => item.key === props.workflowFilter)?.label ?? '全部'
})

const sectionSubtitle = computed(() => {
  if (props.workflowFilter === 'ALL') {
    return props.items.length > 0
      ? '把当前表单同步成活动草稿，再继续编辑、提交、下架和恢复。'
      : '先同步一条活动草稿，再在这里继续管理。'
  }

  if (props.items.length > 0) {
    return `当前只显示 ${activeFilterLabel.value} 活动，方便快速定位和处理。`
  }

  return `当前筛选下还没有 ${activeFilterLabel.value} 活动。`
})

const headerLink = computed(() => {
  if (props.workflowFilter === 'ALL') {
    return `共 ${props.items.length} 条`
  }

  return `${activeFilterLabel.value} · ${props.items.length} 条`
})

const emptyTitle = computed(() => {
  if (props.workflowFilter === 'ALL') {
    return '还没有活动草稿'
  }

  return `还没有 ${activeFilterLabel.value} 活动`
})

const emptyDescription = computed(() => {
  if (props.workflowFilter === 'ALL') {
    return '先从当前表单同步一个活动草稿，然后在这里继续编辑、提交、下架或恢复。'
  }

  return `当前筛选下暂时没有 ${activeFilterLabel.value} 活动草稿，可以切回全部看看其它状态。`
})

const emptyActionLabel = computed(() => {
  if (props.workflowFilter === 'ALL') {
    return props.syncLabel
  }

  return '查看全部'
})

function handleEmptyAction() {
  if (props.workflowFilter === 'ALL') {
    emit('sync')
    return
  }

  emit('changeFilter', 'ALL')
}
</script>

<template>
  <view id="publish-activities" class="section card-surface publish-activity-section">
    <PublishSectionHeader
      title="活动草稿库"
      :subtitle="sectionSubtitle"
      :link="headerLink"
    />

    <view class="publish-activity-filters">
      <view
        v-for="item in props.workflowFilterOptions"
        :key="item.key"
        class="publish-activity-filter"
        :class="{ 'publish-activity-filter--active': props.workflowFilter === item.key }"
        @tap="emit('changeFilter', item.key)"
      >
        <text class="publish-activity-filter-text">{{ item.label }}</text>
      </view>
    </view>

    <view class="publish-activity-toolbar">
      <button
        class="secondary-button publish-activity-sync"
        :disabled="props.syncDisabled"
        @tap="emit('sync')"
      >
        {{ props.syncLabel }}
      </button>

      <button class="ghost-button publish-activity-refresh" @tap="emit('reload')">
        重新读取
      </button>
    </view>

    <text v-if="props.editingActivityTitle" class="publish-activity-editing">
      当前编辑：{{ props.editingActivityTitle }}
    </text>

    <StatusCard
      v-if="props.loading"
      title="正在读取活动草稿"
      description="正在从后端读取当前用户的活动草稿和发布状态。"
      tone="info"
    />

    <StatusCard
      v-else-if="props.errorMessage"
      title="活动草稿读取失败"
      :description="props.errorMessage"
      tone="error"
      action-label="重新读取"
      @action="emit('reload')"
    />

    <StatusCard
      v-else-if="!props.items.length"
      :title="emptyTitle"
      :description="emptyDescription"
      tone="info"
      :action-label="emptyActionLabel"
      @action="handleEmptyAction"
    />

    <view v-else class="publish-activity-list">
      <PublishActivityCard
        v-for="item in props.items"
        :key="item.id"
        :activity="item"
        :editing="props.editingActivityId === item.id"
        @edit="emit('edit', item.id)"
        @submit="emit('submit', item.id)"
        @takeDown="emit('takeDown', item.id)"
        @restore="emit('restore', item.id)"
        @delete="emit('delete', item.id)"
      />
    </view>
  </view>
</template>

<style scoped>
.publish-activity-section {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 28rpx;
  border-radius: 40rpx;
}

.publish-activity-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.publish-activity-filter {
  display: inline-flex;
  align-items: center;
  min-height: 54rpx;
  padding: 0 18rpx;
  border-radius: 999rpx;
  background: var(--lh-bg-soft);
  color: var(--lh-text-muted);
}

.publish-activity-filter--active {
  background: rgba(16, 194, 168, 0.12);
  color: var(--lh-teal);
  box-shadow: inset 0 0 0 1rpx rgba(16, 194, 168, 0.18);
}

.publish-activity-filter-text {
  font-size: 20rpx;
  font-weight: 700;
  line-height: 54rpx;
}

.publish-activity-toolbar {
  display: flex;
  gap: 12rpx;
}

.publish-activity-sync,
.publish-activity-refresh {
  flex: 1;
}

.publish-activity-editing {
  font-size: 20rpx;
  color: var(--lh-text-soft);
}

.publish-activity-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
</style>
