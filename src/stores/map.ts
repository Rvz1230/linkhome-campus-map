import { defineStore } from 'pinia'
import { computed, reactive, shallowRef } from 'vue'
import { fetchMapSnapshot, fetchMapSuggestions, fetchReverseGeocode } from '@/services/map'
import type {
  MapActivityPin,
  MapFilterChip,
  MapLocationSummary,
  MapMarker,
  MapProviderType,
  MapSuggestion,
  MapViewport,
} from '@/types/map'
import type { ActivitySummary } from '@/types/domain'

export const useMapStore = defineStore('map', () => {
  const provider = shallowRef<MapProviderType>('wechat-native')
  const providerLabel = shallowRef('')
  const location = shallowRef<MapLocationSummary | null>(null)
  const viewport = shallowRef<MapViewport>({
    latitude: 31.2851,
    longitude: 121.5037,
    scale: 14,
  })
  const fallbackMessage = shallowRef('')
  const chips = shallowRef<MapFilterChip[]>([])
  const activities = shallowRef<ActivitySummary[]>([])
  const pins = shallowRef<MapActivityPin[]>([])
  const selectedActivityId = shallowRef('')
  const searchKeyword = shallowRef('')
  const suggestions = shallowRef<MapSuggestion[]>([])
  const state = reactive({
    loading: false,
    loaded: false,
    locating: false,
    searching: false,
    syncingCenter: false,
    errorMessage: '',
  })

  function getActiveRadiusKm() {
    // 当前激活的半径 chip 会直接影响后续地图快照查询参数。
    const radiusChip = chips.value.find((chip) => chip.active && chip.key.startsWith('radius-'))

    if (!radiusChip) {
      return undefined
    }

    const radiusValue = Number(radiusChip.key.replace('radius-', ''))
    return Number.isFinite(radiusValue) ? radiusValue : undefined
  }

  function distanceKm(left: { latitude: number; longitude: number }, right: { latitude: number; longitude: number }) {
    const toRadians = (value: number) => (value * Math.PI) / 180
    const earthRadiusKm = 6371
    const latDiff = toRadians(right.latitude - left.latitude)
    const lngDiff = toRadians(right.longitude - left.longitude)
    const a =
      Math.sin(latDiff / 2) ** 2 +
      Math.cos(toRadians(left.latitude)) *
        Math.cos(toRadians(right.latitude)) *
        Math.sin(lngDiff / 2) ** 2

    return 2 * earthRadiusKm * Math.asin(Math.sqrt(a))
  }

  async function applySnapshot(params?: {
    lat?: number
    lng?: number
    radiusKm?: number
  }) {
    // 先把整包快照替换掉，再统一挑选默认选中项，避免 marker / 列表 / 详情态不同步。
    const snapshot = await fetchMapSnapshot(params)
    provider.value = snapshot.provider
    providerLabel.value = snapshot.providerLabel
    location.value = snapshot.location
    viewport.value = snapshot.viewport
    fallbackMessage.value = snapshot.fallbackMessage
    chips.value = snapshot.chips
    activities.value = snapshot.activities
    pins.value = snapshot.pins
    const firstPinActivityId = snapshot.pins[0]?.activityId
    const firstActivityId = snapshot.activities[0]?.id
    selectedActivityId.value =
      firstPinActivityId == null ? (firstActivityId == null ? '' : firstActivityId) : firstPinActivityId
    state.loaded = true
  }

  const markers = computed<MapMarker[]>(() => {
    return pins.value.map((pin, index) => {
      const isActive = pin.activityId === selectedActivityId.value

      return {
        id: index + 1,
        latitude: pin.point.latitude,
        longitude: pin.point.longitude,
        width: isActive ? 36 : 30,
        height: isActive ? 36 : 30,
        anchor: {
          x: 0.5,
          y: 1,
        },
        callout: {
          content: `${pin.title}\n${pin.status}`,
          color: isActive ? '#ffffff' : '#131b36',
          fontSize: 11,
          borderRadius: 16,
          bgColor: isActive ? pin.accentColor : '#ffffff',
          padding: 8,
          display: isActive ? 'ALWAYS' : 'BYCLICK',
          textAlign: 'center',
        },
      }
    })
  })

  async function loadSnapshot(force = false) {
    if (state.loaded && !force) {
      return
    }

    state.loading = true
    state.errorMessage = ''

    try {
      await applySnapshot()
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '地图快照加载失败'
    } finally {
      state.loading = false
    }
  }

  async function activateChip(key: string) {
    // 半径类 chip 互斥，其它 chip 只做开关。
    const isRadiusChip = key.startsWith('radius-')

    chips.value = chips.value.map((chip) => {
      if (isRadiusChip && chip.key.startsWith('radius-')) {
        return {
          ...chip,
          active: chip.key === key,
        }
      }

      if (!isRadiusChip && chip.key === key) {
        return {
          ...chip,
          active: !chip.active,
        }
      }

      return chip
    })

    if (viewport.value) {
      await syncCenter(viewport.value, {
        reason: 'radius',
        force: true,
      })
    }
  }

  function selectActivity(activityId: string) {
    selectedActivityId.value = activityId

    const pin = pins.value.find((item) => item.activityId === activityId)
    if (!pin) {
      return
    }

    viewport.value = {
      latitude: pin.point.latitude,
      longitude: pin.point.longitude,
      scale: 15,
    }
  }

  function selectMarker(markerId: number) {
    const pin = pins.value[markerId - 1]

    if (pin) {
      selectActivity(pin.activityId)
    }
  }

  async function requestLocation() {
    if (state.locating) {
      return
    }

    state.locating = true

    try {
      const result = await uni.getLocation({
        type: 'gcj02',
      })

      const nextPoint = {
        latitude: result.latitude,
        longitude: result.longitude,
      }

      await syncCenter(
        {
          latitude: nextPoint.latitude,
          longitude: nextPoint.longitude,
          scale: 15,
        },
        {
          reason: 'location',
          force: true,
        },
      )
    } catch {
      // 定位失败时保留可读 fallback，而不是把地图页直接打成错误页。
      fallbackMessage.value =
        '暂未获得定位权限，当前先展示校区中心附近活动。真机联调时再补 no-location / 拒绝授权状态页。'
    } finally {
      state.locating = false
    }
  }

  async function searchPlaces(keyword?: string) {
    // POI 搜索既吃关键词也吃当前城市 / 定位点，保持上下文更自然。
    searchKeyword.value = typeof keyword === 'string' ? keyword : searchKeyword.value

    if (!searchKeyword.value.trim()) {
      suggestions.value = []
      return
    }

    state.searching = true
    state.errorMessage = ''

    try {
      suggestions.value = await fetchMapSuggestions({
        keyword: searchKeyword.value,
        region: location.value?.city || '上海',
        location: location.value?.point,
      })
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '地点搜索失败'
    } finally {
      state.searching = false
    }
  }

  function applySuggestion(suggestion: MapSuggestion) {
    searchKeyword.value = suggestion.title
    suggestions.value = []
    void syncCenter(
      {
        latitude: suggestion.location.latitude,
        longitude: suggestion.location.longitude,
        scale: 16,
      },
      {
        reason: 'suggestion',
        force: true,
      },
    )
  }

  async function syncCenter(
    center: { latitude: number; longitude: number; scale?: number },
    options: {
      reason: 'drag' | 'location' | 'suggestion' | 'radius'
      force?: boolean
    },
  ) {
    const locationPoint = location.value?.point
    const currentPoint = locationPoint == null ? viewport.value : locationPoint
    const nextPoint = {
      latitude: center.latitude,
      longitude: center.longitude,
    }

    // 中心点只要变化超过很小阈值就重新查，避免拖拽抖动触发重复请求。
    if (!options.force && currentPoint && distanceKm(currentPoint, nextPoint) < 0.05) {
      return
    }

    state.syncingCenter = true
    state.errorMessage = ''

    try {
      const radiusKm = getActiveRadiusKm()
      const [snapshot, resolvedLocation] = await Promise.all([
        fetchMapSnapshot({
          lat: nextPoint.latitude,
          lng: nextPoint.longitude,
          radiusKm,
        }),
        fetchReverseGeocode(nextPoint),
      ])

      provider.value = snapshot.provider
      providerLabel.value = snapshot.providerLabel
      chips.value = snapshot.chips
      activities.value = snapshot.activities
      pins.value = snapshot.pins
      const firstPinActivityId = snapshot.pins[0]?.activityId
      const firstActivityId = snapshot.activities[0]?.id
      selectedActivityId.value =
        firstPinActivityId == null ? (firstActivityId == null ? '' : firstActivityId) : firstPinActivityId
      state.loaded = true

      viewport.value = {
        latitude: nextPoint.latitude,
        longitude: nextPoint.longitude,
        scale: center.scale == null ? viewport.value.scale : center.scale,
      }

      location.value = {
        city: resolvedLocation.city,
        district: resolvedLocation.district,
        label: resolvedLocation.address,
        point: nextPoint,
      }

      fallbackMessage.value =
        options.reason === 'location'
          ? resolvedLocation.source === 'tencent'
            ? '已切换到你的当前位置，地址信息来自腾讯位置服务。'
            : '已切换到你的当前位置，当前地址信息来自 mock 兜底。'
          : resolvedLocation.source === 'tencent'
            ? '已根据地图中心点刷新附近活动，地址信息来自腾讯位置服务。'
            : '已根据地图中心点刷新附近活动，当前地址信息来自 mock 兜底。'
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '地图中心点同步失败'
    } finally {
      state.syncingCenter = false
    }
  }

  return {
    provider,
    providerLabel,
    location,
    viewport,
    fallbackMessage,
    chips,
    activities,
    pins,
    markers,
    selectedActivityId,
    searchKeyword,
    suggestions,
    state,
    loadSnapshot,
    activateChip,
    selectActivity,
    selectMarker,
    requestLocation,
    searchPlaces,
    applySuggestion,
    syncCenter,
  }
})
