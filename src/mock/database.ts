import { ROUTES } from '@/constants/routes'
import type {
  ActivityDetail,
  ActivitySummary,
  FeedItem,
  HeroBanner,
  HomeBundle,
  FeaturedBanner,
  MessageSetting,
  SceneShortcut,
  SignupFormDraft,
  SignupRecord,
  UserProfile,
} from '@/types/domain'

const hero: HeroBanner = {
  title: '你好，张小明 👋',
  subtitle: '邻聚里 · 附近活动，今天就能出发',
  locationLabel: '周四 · 4月3日 · ☀️ 22°C',
  stats: [
    { value: '8', label: '附近活动' },
    { value: '2', label: '已报名' },
    { value: '234', label: '今日参与' },
  ],
  primaryActionLabel: '看看附近活动',
  secondaryActionLabel: '查看报名进度',
}

const featured: FeaturedBanner = {
  kicker: '今日精选',
  title: '春季爵士音乐会',
  subtitle: '朝阳公园夜场特别场次',
  meta: '今晚 19:30 · 朝阳公园 B区 · 剩余44席',
  iconName: 'Music2',
  ctaLabel: '立即报名',
  attendeeNames: ['李', '王', '张'],
  attendeeLabel: '+53人',
  accentColor: '#10c2a8',
}

const scenes: SceneShortcut[] = [
  {
    id: 'scene-1',
    title: '附近热场',
    subtitle: '快速浏览 2km 内活动',
    icon: 'MapPin',
    targetPath: ROUTES.map,
  },
  {
    id: 'scene-2',
    title: '社团拼桌',
    subtitle: '适合第一次破冰',
    icon: 'UsersRound',
    targetPath: ROUTES.search,
    query: {
      keyword: '社团',
    },
  },
  {
    id: 'scene-3',
    title: '运动搭子',
    subtitle: '一起约场地和时间',
    icon: 'Dumbbell',
    targetPath: ROUTES.search,
    query: {
      keyword: '运动',
    },
  },
  {
    id: 'scene-4',
    title: '周末工作坊',
    subtitle: '半天完成一场主题活动',
    icon: 'NotebookText',
    targetPath: ROUTES.search,
    query: {
      keyword: '工作坊',
    },
  },
]

const activities: ActivityDetail[] = [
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
    accentColor: '#10c2a8',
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
    accentColor: '#ff6b35',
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

const feed: FeedItem[] = [
  {
    id: 'feed-1',
    title: '春季爵士音乐会',
    description: '今晚 19:30 · 朝阳公园 · 56人报名',
    actionLabel: '去看详情',
    tone: 'warm',
    activityId: 'act-001',
  },
  {
    id: 'feed-2',
    title: '社区晨跑打卡',
    description: '明日 07:00 · 800m · 免费报名',
    actionLabel: '查看地图',
    tone: 'forest',
    activityId: 'act-001',
  },
  {
    id: 'feed-3',
    title: '校园摄影散步计划',
    description: '周日 16:00 · 2.4km · 名额紧张',
    actionLabel: '去报名',
    tone: 'ocean',
    activityId: 'act-003',
  },
]

const profile: UserProfile = {
  id: 'user-001',
  nickname: '阿琳',
  city: '上海',
  tagline: '喜欢低门槛的城市漫游、摄影和轻运动。',
  avatarText: 'AL',
  signupCount: 6,
  savedCount: 14,
  upcomingCount: 2,
}

const signupDraft: SignupFormDraft = {
  name: '林安',
  phone: '13800000000',
  campus: '同济大学',
  emergencyContact: '妈妈 13900000000',
  note: '第一次参加，希望能认识也喜欢夜跑的新朋友。',
}

let signupRecords: SignupRecord[] = [
  {
    id: 'signup-001',
    activityId: 'act-001',
    activityTitle: '操场夜跑搭子局',
    submittedAt: '今天 11:28',
    scheduleLabel: '今晚 19:30',
    status: '待审核',
  },
  {
    id: 'signup-002',
    activityId: 'act-002',
    activityTitle: '旧书交换微市集',
    submittedAt: '昨天 20:14',
    scheduleLabel: '周六 14:00',
    status: '已通过',
  },
  {
    id: 'signup-003',
    activityId: 'act-003',
    activityTitle: '校园摄影散步计划',
    submittedAt: '前天 18:52',
    scheduleLabel: '周日 16:00',
    status: '已退款',
  },
]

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

export function getHomeBundle(): HomeBundle {
  return {
    hero,
    featured,
    scenes,
    nearby: activities.slice(0, 3),
    feed,
  }
}

export function listActivities(): ActivitySummary[] {
  return activities.map(({ feeText: _, seatsLeft: __, hostNote: ___, highlights: ____, agenda: _____, ...summary }) => summary)
}

export function findActivity(id: string) {
  return activities.find((item) => item.id === id)
}

export function queryActivities(keyword: string) {
  if (!keyword.trim()) {
    return listActivities()
  }

  const normalizedKeyword = keyword.trim().toLowerCase()

  return listActivities().filter((item) => {
    return [item.title, item.summary, item.organizer, item.tags.join(' '), item.district]
      .join(' ')
      .toLowerCase()
      .includes(normalizedKeyword)
  })
}

export function getUserProfile() {
  return profile
}

export function getSignupDraft() {
  return signupDraft
}

export function listSignupRecords() {
  return signupRecords
}

export function appendSignupRecord(record: SignupRecord) {
  signupRecords = [record, ...signupRecords]
  profile.signupCount += 1
  profile.upcomingCount += 1
}

export function getMessageSettings() {
  return messageSettings
}

export function saveMessageSettings(nextSettings: MessageSetting[]) {
  messageSettings = nextSettings
  return messageSettings
}
