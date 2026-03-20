<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import BottomNav from '@/components/common/BottomNav.vue'
import FormField from '@/components/common/FormField.vue'
import StatusCard from '@/components/common/StatusCard.vue'
import TopNav from '@/components/common/TopNav.vue'
import NearbyCard from '@/components/home/NearbyCard.vue'
import { ROUTES } from '@/constants/routes'
import { useMapStore } from '@/stores/map'
import { navigateTo } from '@/utils/router'

const MAP_ID = 'activity-map'
const mapStore = useMapStore()
const {
  providerLabel,
  location,
  viewport,
  fallbackMessage,
  chips,
  activities,
  markers,
  selectedActivityId,
  searchKeyword,
  suggestions,
} = storeToRefs(mapStore)

const visibleActivities = computed(() => {
  if (!selectedActivityId.value) {
    return activities.value
  }

  return [...activities.value].sort((left, right) => {
    if (left.id === selectedActivityId.value) {
      return -1
    }

    if (right.id === selectedActivityId.value) {
      return 1
    }

    return 0
  })
})

const selectedActivity = computed(() => {
  return activities.value.find((item) => item.id === selectedActivityId.value) ?? visibleActivities.value[0] ?? null
})

onShow(() => {
  mapStore.loadSnapshot()
})

function handleMarkerTap(event: { detail?: { markerId?: number } }) {
  const markerId = event.detail?.markerId

  if (typeof markerId === 'number') {
    mapStore.selectMarker(markerId)
  }
}

function submitPlaceSearch() {
  mapStore.searchPlaces()
}

function handleRegionChange(event: {
  detail?: {
    type?: 'begin' | 'end'
  }
}) {
  if (event.detail?.type !== 'end' || mapStore.state.syncingCenter) {
    return
  }

  const mapContext = uni.createMapContext(MAP_ID)

  mapContext.getCenterLocation({
    success: (result) => {
      if (
        typeof result.latitude === 'number' &&
        typeof result.longitude === 'number'
      ) {
        void mapStore.syncCenter(
          {
            latitude: result.latitude,
            longitude: result.longitude,
            scale: viewport.value.scale,
          },
          {
            reason: 'drag',
          },
        )
      }
    },
  })
}
</script>

<template>
  <view class="page-shell">
    <TopNav title="活动地图" subtitle="附近正在发生什么" :show-back="false" />

    <text class="page-title">地图找活动</text>
    <text class="page-subtitle">
      先接微信原生地图和 marker 骨架，下一步再接搜索、定位授权态和后端聚合接口。
    </text>

    <view class="section map-toolbar">
      <view class="map-filters">
        <button
          v-for="item in chips"
          :key="item.key"
          class="pill"
          :class="{ 'map-pill-active': item.active }"
          @tap="mapStore.activateChip(item.key)"
        >
          {{ item.label }}
        </button>
      </view>
      <button class="ghost-button map-locate" :loading="mapStore.state.locating" @tap="mapStore.requestLocation()">
        {{ mapStore.state.locating ? '定位中...' : '定位到我' }}
      </button>
    </view>

    <view class="section card-surface map-search-panel">
      <FormField
        label="搜索地点"
        :model-value="searchKeyword"
        placeholder="输入学校、地标或街道"
        @update:model-value="searchKeyword = $event"
      />
      <button class="primary-button map-search-button" :loading="mapStore.state.searching" @tap="submitPlaceSearch">
        {{ mapStore.state.searching ? '搜索中...' : '搜索地点建议' }}
      </button>

      <view v-if="suggestions.length" class="map-suggestion-list">
        <view
          v-for="item in suggestions"
          :key="item.id"
          class="map-suggestion-item"
          @tap="mapStore.applySuggestion(item)"
        >
          <text class="map-suggestion-title">{{ item.title }}</text>
          <text class="map-suggestion-meta">{{ item.district }} · {{ item.address }}</text>
        </view>
      </view>
    </view>

    <view class="section map-stage card-surface">
      <map
        :id="MAP_ID"
        class="map-canvas"
        :latitude="viewport.latitude"
        :longitude="viewport.longitude"
        :scale="viewport.scale"
        :markers="markers"
        :show-location="true"
        :enable-zoom="true"
        :enable-scroll="true"
        @markertap="handleMarkerTap"
        @regionchange="handleRegionChange"
      />

      <view class="map-stage-overlay">
        <text class="map-hero-title">
          {{ location ? `${location.city} · ${location.district} · ${location.label}` : '未授权位置时，默认展示校内中心附近活动' }}
        </text>
        <text class="map-hero-text">{{ fallbackMessage || '等真机联调完成后，这里会切换成真实地图底图与位置态提示。' }}</text>
        <view v-if="selectedActivity" class="map-selected">
          <text class="map-selected-kicker">当前高亮活动</text>
          <text class="map-selected-title">{{ selectedActivity.title }}</text>
          <text class="map-selected-meta">
            {{ selectedActivity.locationName }} · {{ selectedActivity.startAt }} · {{ selectedActivity.status }}
          </text>
        </view>
        <text class="map-provider">当前 provider: {{ providerLabel }}</text>
      </view>
    </view>

    <view class="section map-hero card-surface">
      <view class="map-hero-actions">
        <button class="secondary-button map-action" @tap="navigateTo(ROUTES.search)">
          去搜索结果页
        </button>
        <button
          v-if="selectedActivity"
          class="primary-button map-action"
          @tap="navigateTo(ROUTES.detail, { id: selectedActivity.id })"
        >
          查看高亮活动详情
        </button>
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">附近活动</text>
        <text class="section-link">{{ activities.length }} 场</text>
      </view>

      <StatusCard
        v-if="mapStore.state.loading"
        title="地图数据加载中"
        description="正在从 mock service 拉取附近活动。"
        tone="info"
      />

      <StatusCard
        v-else-if="mapStore.state.syncingCenter"
        title="正在按地图中心点刷新"
        description="当前位置地址和附近活动会一起更新。"
        tone="info"
      />

      <StatusCard
        v-else-if="mapStore.state.errorMessage"
        :title="mapStore.state.errorMessage"
        description="地图页 service 已拆成独立 provider 层，可直接替换为后端聚合接口。"
        tone="error"
        action-label="重新加载"
        @action="mapStore.loadSnapshot(true)"
      />

      <view v-else class="card-stack">
        <NearbyCard
          v-for="item in visibleActivities"
          :key="item.id"
          :activity="item"
          class="map-activity-card"
          :class="{ 'map-activity-card-active': item.id === selectedActivityId }"
          @select="navigateTo(ROUTES.detail, { id: $event })"
          @tap="mapStore.selectActivity(item.id)"
        />
      </view>
    </view>

    <BottomNav current="map" />
  </view>
</template>

<style scoped>
.map-hero {
  padding: 24rpx;
}

.map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.map-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  flex: 1;
}

.map-locate {
  min-width: 180rpx;
  min-height: 72rpx;
  padding: 0 24rpx;
  font-size: 22rpx;
}

.map-pill-active {
  background: #131b36;
  color: #ffffff;
}

.map-stage {
  position: relative;
  overflow: hidden;
  min-height: 760rpx;
  margin-top: 24rpx;
}

.map-search-panel {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  padding: 24rpx;
}

.map-search-button {
  width: 100%;
}

.map-suggestion-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.map-suggestion-item {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx 20rpx;
  border-radius: 20rpx;
  background: rgba(34, 199, 207, 0.08);
}

.map-suggestion-title {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.map-suggestion-meta {
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--lh-text-muted);
}

.map-canvas {
  width: 100%;
  height: 760rpx;
}

.map-stage-overlay {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
  right: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 22rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 16rpx 40rpx rgba(19, 27, 54, 0.08);
}

.map-hero-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.map-hero-text {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.map-provider {
  font-size: 20rpx;
  color: var(--lh-primary-strong);
}

.map-selected {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, rgba(34, 199, 207, 0.12), rgba(255, 191, 114, 0.12));
}

.map-selected-kicker {
  font-size: 18rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: var(--lh-primary-strong);
}

.map-selected-title {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.map-selected-meta {
  font-size: 22rpx;
  line-height: 1.5;
  color: var(--lh-text-muted);
}

.map-hero-actions {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.map-action {
  width: 100%;
}

.card-stack {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.map-activity-card {
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.map-activity-card-active {
  transform: translateY(-4rpx);
}
</style>
