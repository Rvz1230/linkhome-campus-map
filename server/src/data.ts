import type {
  ActivityDetail,
  ActivitySummary,
  HomeBundle,
  MessageSetting,
  MapSuggestion,
  MapSnapshot,
  PaginatedData,
  ReverseGeocodeResult,
  SignupFormDraft,
  SignupPayload,
  SignupRecord,
  UserProfile,
} from './domain.js'
import { AppError } from './errors.js'
import { serverConfig } from './config.js'

const activityPins = [
  {
    activityId: 'act-001',
    title: '操场夜跑搭子局',
    status: '报名中',
    accentColor: '#1b9c85',
    point: {
      latitude: 31.2862,
      longitude: 121.5031,
    },
  },
  {
    activityId: 'act-002',
    title: '旧书交换微市集',
    status: '即将开始',
    accentColor: '#ef8b42',
    point: {
      latitude: 31.2924,
      longitude: 121.5001,
    },
  },
  {
    activityId: 'act-003',
    title: '校园摄影散步计划',
    status: '名额紧张',
    accentColor: '#4d82d9',
    point: {
      latitude: 31.2814,
      longitude: 121.5118,
    },
  },
] as const

function toRadians(value: number) {
  return (value * Math.PI) / 180
}

function calculateDistanceKm(
  left: { latitude: number; longitude: number },
  right: { latitude: number; longitude: number },
) {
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

const hero = {
  title: '把附近的校园活动，变成今天就能出发的社交链接',
  subtitle: '今晚就能去，附近就能到。',
  locationLabel: '上海 · 杨浦',
  stats: ['今日推荐 12 场', '附近 2km 内', '可即时报名 8 场'],
  primaryActionLabel: '看看附近活动',
  secondaryActionLabel: '查看报名进度',
}

const scenes = [
  {
    id: 'scene-1',
    title: '附近热场',
    subtitle: '快速浏览 2km 内活动',
    icon: 'MapPin',
    targetPath: '/pages/map/index',
  },
  {
    id: 'scene-2',
    title: '社团拼桌',
    subtitle: '适合第一次破冰',
    icon: 'UsersRound',
    targetPath: '/pages/search/index',
    query: {
      keyword: '社团',
    },
  },
  {
    id: 'scene-3',
    title: '运动搭子',
    subtitle: '一起约场地和时间',
    icon: 'Dumbbell',
    targetPath: '/pages/search/index',
    query: {
      keyword: '运动',
    },
  },
  {
    id: 'scene-4',
    title: '周末工作坊',
    subtitle: '半天完成一场主题活动',
    icon: 'NotebookText',
    targetPath: '/pages/search/index',
    query: {
      keyword: '工作坊',
    },
  },
] as const

export const activities: ActivityDetail[] = [
  {
    id: 'act-001',
    title: '操场夜跑搭子局',
    summary: '晚饭后 5km 轻社交夜跑，新人也能跟上。',
    organizer: '同济运动联盟',
    district: '同济大学四平路校区',
    locationName: '本部操场北门集合',
    distanceKm: 0.9,
    startAt: '今晚 19:30',
    signupCount: 24,
    tags: ['低门槛', '运动社交', '女生友好'],
    status: '报名中',
    accentColor: '#1b9c85',
    feeText: '免费',
    seatsLeft: 11,
    hostNote: '第一次来不用紧张，现场会按配速自动分组。',
    highlights: ['5km 轻松组/进阶组', '结束后自发喝水聊天', '支持一键拉群'],
    agenda: ['19:20 北门集合', '19:30 热身破冰', '19:40 夜跑出发', '20:30 拉伸收尾'],
  },
  {
    id: 'act-002',
    title: '旧书交换微市集',
    summary: '带一本到两本旧书来，换一个陌生人的新故事。',
    organizer: '邻聚内容实验室',
    district: '复旦大学邯郸校区',
    locationName: '第三教学楼连廊',
    distanceKm: 1.6,
    startAt: '周六 14:00',
    signupCount: 38,
    tags: ['文艺', '轻组织', '适合独自参加'],
    status: '即将开始',
    accentColor: '#ef8b42',
    feeText: '免费',
    seatsLeft: 7,
    hostNote: '书上可以写一句匿名寄语，现场交换更有趣。',
    highlights: ['旧书交换区', '明信片留言桌', '主持人 15 分钟暖场'],
    agenda: ['13:45 开始签到', '14:00 交换规则说明', '14:20 自由交换', '15:30 留言合影'],
  },
  {
    id: 'act-003',
    title: '校园摄影散步计划',
    summary: '从建筑线条到街角光影，边走边拍也边认识新朋友。',
    organizer: 'UPA 摄影小组',
    district: '上海财经大学',
    locationName: '国定路南门咖啡车旁',
    distanceKm: 2.4,
    startAt: '周日 16:00',
    signupCount: 19,
    tags: ['拍照', '内容共创', '周末'],
    status: '名额紧张',
    accentColor: '#4d82d9',
    feeText: 'AA 咖啡 18 元起',
    seatsLeft: 3,
    hostNote: '手机就够用，我们会准备 5 个拍摄主题卡。',
    highlights: ['城市漫游路线', '手机拍摄 tips', '照片互投和精选共创'],
    agenda: ['16:00 集合抽主题', '16:15 校园漫游', '17:20 作品分享', '17:50 自由结伴继续'],
  },
]

let signupRecords: SignupRecord[] = [
  {
    id: 'signup-001',
    activityId: 'act-001',
    activityTitle: '操场夜跑搭子局',
    submittedAt: '2026-03-16T11:28:00+08:00',
    scheduleLabel: '今晚 19:30',
    status: '待审核',
  },
  {
    id: 'signup-002',
    activityId: 'act-002',
    activityTitle: '旧书交换微市集',
    submittedAt: '2026-03-16T20:14:00+08:00',
    scheduleLabel: '周六 14:00',
    status: '已通过',
  },
]

const signupDraft: SignupFormDraft = {
  name: '林安',
  phone: '13800000000',
  campus: '同济大学',
  emergencyContact: '妈妈 13900000000',
  note: '第一次参加，希望能认识也喜欢夜跑的新朋友。',
}

export const profile: UserProfile = {
  id: 'user-001',
  nickname: '阿琳',
  city: '上海',
  tagline: '喜欢低门槛的城市漫游、摄影和轻运动。',
  avatarText: 'AL',
  signupCount: 6,
  savedCount: 14,
  upcomingCount: 2,
}

let messageSettings: MessageSetting[] = [
  {
    key: 'activity-start',
    title: '活动开始提醒',
    description: '活动开始前 2 小时发送提醒。',
    enabled: true,
  },
  {
    key: 'review-status',
    title: '报名审核结果',
    description: '报名状态变化时立即提醒。',
    enabled: true,
  },
  {
    key: 'friend-match',
    title: '同路人匹配推荐',
    description: '根据兴趣和位置推荐可能一起参加的人。',
    enabled: false,
  },
]

function toActivitySummary(activity: ActivityDetail): ActivitySummary {
  const { feeText: _feeText, seatsLeft: _seatsLeft, hostNote: _hostNote, highlights: _highlights, agenda: _agenda, ...summary } =
    activity
  return summary
}

export function getHomeBundle(): HomeBundle {
  return {
    hero,
    scenes: [...scenes],
    nearby: activities.map(toActivitySummary),
    feed: [
      {
        id: 'feed-1',
        title: '本周值得报名',
        description: '围绕破冰效率高的活动做了一轮精选。',
        actionLabel: '去看详情',
        tone: 'warm',
        activityId: 'act-002',
      },
      {
        id: 'feed-2',
        title: '地图服务已预留',
        description: '地图页将通过后端 provider adapter 接入腾讯位置服务。',
        actionLabel: '查看地图页',
        tone: 'ocean',
      },
      {
        id: 'feed-3',
        title: '报名链路已可联调',
        description: '提交报名后会直接回到统一响应 envelope，方便前后端联调。',
        actionLabel: '去报名',
        tone: 'forest',
        activityId: 'act-001',
      },
    ],
  }
}

export function listActivities(params?: {
  keyword?: string
  status?: string
  district?: string
  page?: number
  pageSize?: number
}): PaginatedData<ActivitySummary> {
  const page = Math.max(1, Number(params?.page || 1))
  const pageSize = Math.max(1, Number(params?.pageSize || 20))
  const keyword = params?.keyword?.trim().toLowerCase() || ''
  const status = params?.status?.trim() || ''
  const district = params?.district?.trim() || ''

  const filtered = activities
    .map(toActivitySummary)
    .filter((item) => {
      if (keyword) {
        const haystack = [item.title, item.summary, item.organizer, item.district, item.tags.join(' ')]
          .join(' ')
          .toLowerCase()

        if (!haystack.includes(keyword)) {
          return false
        }
      }

      if (status && item.status !== status) {
        return false
      }

      if (district && !item.district.includes(district)) {
        return false
      }

      return true
    })

  const start = (page - 1) * pageSize
  const items = filtered.slice(start, start + pageSize)

  return {
    items,
    pagination: {
      page,
      pageSize,
      total: filtered.length,
      hasMore: start + pageSize < filtered.length,
    },
  }
}

export function getMapSnapshot(params?: {
  lat?: number
  lng?: number
  radiusKm?: number
  keyword?: string
}): MapSnapshot {
  const centerPoint = {
    latitude: typeof params?.lat === 'number' ? params.lat : 31.2851,
    longitude: typeof params?.lng === 'number' ? params.lng : 121.5037,
  }
  const radiusKm = typeof params?.radiusKm === 'number' ? params.radiusKm : 1.5
  const normalizedKeyword = params?.keyword?.trim().toLowerCase() || ''
  const providerLabel =
    serverConfig.mapProvider === 'tencent'
      ? serverConfig.tencentMapKey
        ? '微信原生地图 + 腾讯位置服务'
        : '微信原生地图 + 腾讯位置服务（待填 key）'
      : '微信原生地图 + 高德 Web Service'

  const fallbackMessage =
    serverConfig.mapProvider === 'tencent'
      ? serverConfig.tencentMapKey
        ? '腾讯位置服务 key 已配置，下一步可以开始接逆地理编码、搜索和选点能力。'
        : '当前腾讯位置服务 key 还没写进后端 .env，地图先走静态快照。'
      : '当前 provider 已切到高德预留模式。'

  const orderedPins = activityPins
    .map((pin) => ({
      ...pin,
      distanceKm: calculateDistanceKm(centerPoint, pin.point),
    }))
    .filter((pin) => {
      if (pin.distanceKm > radiusKm) {
        return false
      }

      if (!normalizedKeyword) {
        return true
      }

      const activity = activities.find((item) => item.id === pin.activityId)

      if (!activity) {
        return false
      }

      return [activity.title, activity.summary, activity.organizer, activity.tags.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(normalizedKeyword)
    })
    .sort((left, right) => left.distanceKm - right.distanceKm)

  const nearbyActivities = orderedPins
    .map((pin) => {
      const activity = activities.find((item) => item.id === pin.activityId)

      if (!activity) {
        return null
      }

      return {
        ...toActivitySummary(activity),
        distanceKm: Number(pin.distanceKm.toFixed(1)),
      }
    })
    .filter((item): item is ActivitySummary => Boolean(item))

  const activeRadiusKey = `radius-${radiusKm}`

  return {
    provider: 'wechat-native',
    providerLabel,
    location: {
      city: '上海',
      district: '杨浦',
      label: '同济大学四平路校区',
      point: {
        latitude: centerPoint.latitude,
        longitude: centerPoint.longitude,
      },
    },
    viewport: {
      latitude: centerPoint.latitude,
      longitude: centerPoint.longitude,
      scale: 14,
    },
    fallbackMessage:
      params?.lat && params?.lng
        ? `${fallbackMessage} 当前已按地图中心点刷新附近活动。`
        : fallbackMessage,
    chips: [
      {
        key: 'radius-1.5',
        label: '1.5km',
        active: activeRadiusKey === 'radius-1.5',
      },
      {
        key: 'radius-3',
        label: '3km',
        active: activeRadiusKey === 'radius-3',
      },
      {
        key: 'week',
        label: '本周',
        active: true,
      },
    ],
    pins: orderedPins.map(({ distanceKm: _distanceKm, ...pin }) => pin),
    activities: nearbyActivities,
  }
}

export function getMockMapSuggestions(keyword: string): MapSuggestion[] {
  if (!keyword.trim()) {
    return []
  }

  const suggestions: MapSuggestion[] = [
    {
      id: 'mock-place-1',
      title: '同济大学四平路校区',
      address: '上海市杨浦区四平路 1239 号',
      city: '上海市',
      district: '杨浦区',
      location: {
        latitude: 31.2851,
        longitude: 121.5037,
      },
      source: 'mock',
    },
    {
      id: 'mock-place-2',
      title: '复旦大学邯郸校区',
      address: '上海市杨浦区邯郸路 220 号',
      city: '上海市',
      district: '杨浦区',
      location: {
        latitude: 31.2989,
        longitude: 121.5031,
      },
      source: 'mock',
    },
    {
      id: 'mock-place-3',
      title: '上海财经大学国定路校区',
      address: '上海市杨浦区国定路 777 号',
      city: '上海市',
      district: '杨浦区',
      location: {
        latitude: 31.3023,
        longitude: 121.5072,
      },
      source: 'mock',
    },
  ]

  return suggestions.filter((item) => {
    return [item.title, item.address, item.district].join(' ').toLowerCase().includes(keyword.trim().toLowerCase())
  })
}

export function getMockReverseGeocode(point: { latitude: number; longitude: number }): ReverseGeocodeResult {
  const isTongjiArea = Math.abs(point.latitude - 31.2851) < 0.03 && Math.abs(point.longitude - 121.5037) < 0.03

  return {
    city: '上海市',
    district: '杨浦区',
    address: isTongjiArea ? '同济大学四平路校区附近' : '上海市杨浦区附近',
    adcode: '310110',
    location: point,
    source: 'mock',
  }
}

export function getActivityDetail(activityId: string) {
  const activity = activities.find((item) => item.id === activityId)

  if (!activity) {
    throw new AppError('ACTIVITY_NOT_FOUND', '活动不存在或已下线', 404)
  }

  return activity
}

export function getSignupDraft() {
  return signupDraft
}

export function getUserProfile() {
  return profile
}

export function buildUserProfileFromBase(
  baseProfile: Pick<UserProfile, 'id' | 'nickname' | 'city' | 'tagline' | 'avatarText'>,
  mergedSignupPage: PaginatedData<SignupRecord>,
): UserProfile {
  // 用户资料这一步只把“基础身份信息”迁到数据库，
  // 统计数字则继续按迁移期的合并报名结果来计算，避免页面突然失真。
  const signupCount = mergedSignupPage.items.length
  const upcomingCount = mergedSignupPage.items.filter((item) => item.status !== '已完成').length

  return {
    ...baseProfile,
    signupCount,
    savedCount: profile.savedCount,
    upcomingCount,
  }
}

export function applySignupRecordToMockState(record: SignupRecord) {
  // 这是迁移期的兼容逻辑：
  // 报名已经写进数据库，但仍有页面依赖内存态，所以这里同步一份。
  const duplicate = signupRecords.find((item) => item.id === record.id)

  if (!duplicate) {
    signupRecords = [record, ...signupRecords]
  }

  profile.signupCount += 1
  profile.upcomingCount += 1

  const activity = activities.find((item) => item.id === record.activityId)

  if (activity) {
    activity.signupCount += 1
    activity.seatsLeft = Math.max(0, activity.seatsLeft - 1)
  }
}

export function listSignupRecords(): PaginatedData<SignupRecord> {
  return {
    items: signupRecords,
    pagination: {
      page: 1,
      pageSize: signupRecords.length || 10,
      total: signupRecords.length,
      hasMore: false,
    },
  }
}

export function mergeSignupRecordPages(
  databasePage: PaginatedData<SignupRecord>,
  mockPage: PaginatedData<SignupRecord>,
): PaginatedData<SignupRecord> {
  // 迁移期同时保留数据库记录和历史 mock 记录。
  // 如果同一条记录在数据库和 mock 中都存在，优先保留数据库结果，避免旧 mock 状态覆盖新状态。
  const mergedMap = new Map<string, SignupRecord>()

  for (const item of [...mockPage.items, ...databasePage.items]) {
    mergedMap.set(item.id, item)
  }

  const items = [...mergedMap.values()].sort((left, right) => {
    return new Date(right.submittedAt).getTime() - new Date(left.submittedAt).getTime()
  })

  return {
    items,
    pagination: {
      page: 1,
      pageSize: items.length || 10,
      total: items.length,
      hasMore: false,
    },
  }
}

export function getMessageSettings() {
  return {
    settings: messageSettings,
  }
}

export function updateMessageSettings(
  settings: Array<Pick<MessageSetting, 'key' | 'enabled'>>,
) {
  messageSettings = messageSettings.map((item) => {
    const next = settings.find((entry) => entry.key === item.key)
    return next ? { ...item, enabled: next.enabled } : item
  })

  return {
    settings: messageSettings,
  }
}

export function createSignup(payload: SignupPayload) {
  const activity = activities.find((item) => item.id === payload.activityId)

  if (!activity) {
    throw new AppError('ACTIVITY_NOT_FOUND', '活动不存在或已下线', 404)
  }

  if (activity.seatsLeft <= 0) {
    throw new AppError('SIGNUP_CLOSED', '活动已截止报名', 409)
  }

  const duplicate = signupRecords.find(
    (record) => record.activityId === payload.activityId && record.activityTitle === activity.title,
  )

  if (duplicate) {
    throw new AppError('DUPLICATE_SIGNUP', '你已经报过这场活动了', 409)
  }

  const record: SignupRecord = {
    id: `signup-${Date.now()}`,
    activityId: payload.activityId,
    activityTitle: activity.title,
    submittedAt: new Date().toISOString(),
    scheduleLabel: activity.startAt,
    status: '待审核',
  }

  applySignupRecordToMockState(record)

  return record
}
