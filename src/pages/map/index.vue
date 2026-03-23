<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { onShow } from '@dcloudio/uni-app'
import AppIcon from '@/components/common/AppIcon.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import StatusCard from '@/components/common/StatusCard.vue'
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

  // 选中的活动要排到最前面，这样底部抽屉、地图气泡和详情入口会始终围绕同一条记录。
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
  const selected = activities.value.find((item) => item.id === selectedActivityId.value)
  if (selected != null) {
    return selected
  }

  const fallback = visibleActivities.value[0]
  return fallback == null ? null : fallback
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

function handleSearchInput(event: Event) {
  const payload = event as Event & {
    detail?: {
      value?: string
    }
  }

  const value = payload.detail?.value
  searchKeyword.value = value == null ? '' : value
}

function handleRegionChange(event: {
  detail?: {
    type?: 'begin' | 'end'
  }
}) {
  // 地图拖拽会连续触发 begin / end，这里只在 end 时同步中心点，并且避开正在同步中的回环。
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
  <view class="page-shell page-shell--dark map-shell">
    <view class="map-search-bar card-surface">
      <view class="map-search-input">
        <AppIcon class="map-search-icon" name="Search" :size="24" color="#8ee8db" />
        <input
          class="map-search-field"
          :value="searchKeyword"
          placeholder="搜索附近活动…"
          placeholder-class="map-search-placeholder"
          confirm-type="search"
          @input="handleSearchInput"
          @confirm="submitPlaceSearch"
        />
      </view>
      <view class="map-search-filter" @tap="submitPlaceSearch">
        <AppIcon class="map-search-filter-icon" name="Filter" :size="22" color="#ffffff" />
      </view>
    </view>

    <view class="map-chips">
      <view
        v-for="item in chips"
        :key="item.key"
        class="map-chip"
        :class="{ 'map-chip-active': item.active }"
        @tap="mapStore.activateChip(item.key)"
      >
        <text class="map-chip-label">{{ item.label }}</text>
      </view>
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

    <view v-if="suggestions.length" class="map-suggestions card-surface">
      <view
        v-for="item in suggestions"
        :key="item.id"
        class="map-suggestion"
        @tap="mapStore.applySuggestion(item)"
      >
        <text class="map-suggestion-title">{{ item.title }}</text>
        <text class="map-suggestion-meta">{{ item.district }} · {{ item.address }}</text>
      </view>
    </view>

    <view v-else class="map-stage card-surface">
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
        <text class="map-stage-kicker">地图视图 · {{ providerLabel }}</text>
        <text class="map-stage-title">
          {{ location ? `${location.city} · ${location.district}` : '未授权位置时，默认展示校区中心附近活动' }}
        </text>
        <text class="map-stage-copy">{{ fallbackMessage || '地图底图、定位和 POI 搜索都已接到 service 层。' }}</text>

        <view v-if="selectedActivity" class="map-selected card-surface">
          <view class="map-selected-head">
            <text class="map-selected-title">{{ selectedActivity.title }}</text>
            <text class="map-selected-tag">{{ selectedActivity.status }}</text>
          </view>
          <text class="map-selected-meta">{{ selectedActivity.locationName }} · {{ selectedActivity.startAt }}</text>
          <view class="map-selected-footer">
            <text class="map-selected-distance">{{ selectedActivity.distanceKm.toFixed(1) }} km</text>
            <button class="map-selected-button" @tap="navigateTo(ROUTES.detail, { id: selectedActivity.id })">
              查看详情
              <AppIcon class="map-selected-button-icon" name="ArrowRight" :size="16" color="#ffffff" />
            </button>
          </view>
        </view>

        <text class="map-provider">provider: {{ providerLabel }}</text>
      </view>

      <view class="map-controls">
        <view class="map-control">
          <AppIcon name="ZoomIn" :size="22" color="#ffffff" />
        </view>
        <view class="map-control">
          <AppIcon name="ZoomOut" :size="22" color="#ffffff" />
        </view>
        <view class="map-control map-control-primary" @tap="mapStore.requestLocation()">
          <AppIcon name="LocateFixed" :size="22" color="#ffffff" />
        </view>
      </view>

      <view class="map-drawer card-surface">
        <view class="map-drawer-handle" />
        <view class="map-drawer-head">
          <text class="map-drawer-title">就在附近</text>
          <text class="map-drawer-subtitle">{{ visibleActivities.length }} 个活动</text>
        </view>
        <view class="map-drawer-list">
          <NearbyCard
            v-for="item in visibleActivities"
            :key="item.id"
            :activity="item"
            variant="compact"
            @select="navigateTo(ROUTES.detail, { id: $event })"
          />
        </view>
      </view>
    </view>

    <BottomNav current="map" theme="dark" />
  </view>
</template>

<style scoped>
.map-shell {
  padding-bottom: calc(206rpx + env(safe-area-inset-bottom));
}

.map-search-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 18rpx;
  background: rgba(15, 22, 20, 0.92);
  border-color: rgba(16, 194, 168, 0.18);
  box-shadow: 0 18rpx 42rpx rgba(10, 16, 32, 0.22);
}

.map-search-input {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-height: 72rpx;
  padding: 0 18rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.76);
}

.map-search-field {
  flex: 1;
  font-size: 24rpx;
  color: #ffffff;
}

.map-search-icon,
.map-search-filter-icon {
  width: 24rpx;
  height: 24rpx;
}

.map-search-placeholder {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.34);
}

.map-search-filter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  border-radius: 22rpx;
  background: linear-gradient(145deg, var(--lh-teal), var(--lh-teal-dark));
  color: #ffffff;
}

.map-chips {
  display: flex;
  gap: 10rpx;
  overflow-x: auto;
  padding: 20rpx 2rpx 0;
  scrollbar-width: none;
}

.map-chips::-webkit-scrollbar {
  display: none;
}

.map-chip {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  min-height: 44rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.08);
  border: 1rpx solid rgba(255, 255, 255, 0.06);
}

.map-chip-active {
  background: rgba(16, 194, 168, 0.18);
  border-color: rgba(16, 194, 168, 0.22);
}

.map-chip-label {
  font-size: 20rpx;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.58);
}

.map-chip-active .map-chip-label {
  color: #8ee8db;
}

.map-suggestions {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 18rpx;
  margin-top: 14rpx;
  background: rgba(255, 255, 255, 0.96);
}

.map-suggestion {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  padding: 14rpx 16rpx;
  border-radius: 18rpx;
  background: var(--lh-primary-soft);
}

.map-suggestion-title {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.map-suggestion-meta {
  font-size: 18rpx;
  color: var(--lh-text-muted);
}

.map-stage {
  position: relative;
  overflow: hidden;
  min-height: 1100rpx;
  margin-top: 18rpx;
  background: linear-gradient(180deg, #0f172a 0%, #121c2f 100%);
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 24rpx 60rpx rgba(0, 0, 0, 0.28);
}

.map-canvas {
  width: 100%;
  height: 1100rpx;
}

.map-stage-overlay {
  position: absolute;
  top: 18rpx;
  left: 18rpx;
  right: 18rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 20rpx;
  border-radius: 24rpx;
  background: rgba(10, 16, 32, 0.74);
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 20rpx 52rpx rgba(10, 16, 32, 0.38);
}

.map-stage-kicker {
  font-size: 18rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  color: #8ee8db;
}

.map-stage-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #ffffff;
}

.map-stage-copy,
.map-provider {
  font-size: 20rpx;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.74);
}

.map-selected {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 18rpx;
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: none;
}

.map-selected-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.map-selected-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #ffffff;
}

.map-selected-tag {
  font-size: 18rpx;
  font-weight: 700;
  color: #ffb36f;
}

.map-selected-meta {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.74);
}

.map-selected-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.map-selected-distance {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.68);
}

.map-selected-button {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  min-height: 60rpx;
  padding: 0 20rpx;
  border-radius: 999rpx;
  background: var(--lh-accent);
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 700;
}

.map-selected-button-icon {
  width: 16rpx;
  height: 16rpx;
}

.map-controls {
  position: absolute;
  right: 18rpx;
  top: 156rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.map-control {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 52rpx;
  border-radius: 18rpx;
  background: rgba(10, 16, 32, 0.8);
  border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.map-control-primary {
  background: rgba(16, 194, 168, 0.92);
}

.map-drawer {
  position: absolute;
  left: 18rpx;
  right: 18rpx;
  bottom: calc(106rpx + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 16rpx 16rpx 18rpx;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 38rpx 38rpx 0 0;
  box-shadow: 0 -16rpx 40rpx rgba(10, 16, 32, 0.16);
}

.map-drawer-handle {
  width: 42rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: rgba(26, 38, 51, 0.16);
  align-self: center;
}

.map-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.map-drawer-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.map-drawer-subtitle {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.map-drawer-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  max-height: 392rpx;
  overflow-y: auto;
  padding-bottom: 4rpx;
  scrollbar-width: none;
}

.map-drawer-list::-webkit-scrollbar {
  display: none;
}
</style>
