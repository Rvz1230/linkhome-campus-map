<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue'
import BottomNav from '@/components/common/BottomNav.vue'
import PublishActionsSection from '@/components/publish/PublishActionsSection.vue'
import PublishActivitySection from '@/components/publish/PublishActivitySection.vue'
import PublishApplicationSection from '@/components/publish/PublishApplicationSection.vue'
import PublishBaseInfoSection from '@/components/publish/PublishBaseInfoSection.vue'
import PublishConfigSection from '@/components/publish/PublishConfigSection.vue'
import PublishHeroCard from '@/components/publish/PublishHeroCard.vue'
import PublishChecklistSection from '@/components/publish/PublishChecklistSection.vue'
import PublishPreviewSection from '@/components/publish/PublishPreviewSection.vue'
import PublishQuickEntryGrid from '@/components/publish/PublishQuickEntryGrid.vue'
import PublishReviewSection from '@/components/publish/PublishReviewSection.vue'
import PublishStatusSection from '@/components/publish/PublishStatusSection.vue'
import { ROUTES } from '@/constants/routes'
import {
  fetchPublisherApplicationLatest,
  submitPublisherApplication,
} from '@/services/publisher'
import {
  createPublisherActivity,
  deletePublisherActivity,
  fetchPublisherActivities,
  restorePublisherActivity,
  submitPublisherActivity,
  takeDownPublisherActivity,
  updatePublisherActivity,
} from '@/services/publisher-activities'
import { fetchMapSuggestions } from '@/services/map'
import { navigateTo } from '@/utils/router'
import type {
  ActivityWorkflowFilterKey,
  CreatePublisherApplicationRequest,
  CreatePublisherActivityRequest,
  PublisherApplicationSnapshot,
  PublisherActivitySnapshot,
} from '@/types/api'
import type { StatusTone } from '@/types/domain'
import type { LucideIconName } from '@/types/icon'
import type { GeoPoint } from '@/types/map'

type PublishState = 'editing' | 'saved' | 'submitted'

interface PublishForm {
  subjectType: string
  subjectName: string
  organizationName: string
  publishQuota: string
  title: string
  summary: string
  organizer: string
  location: string
  startAt: string
  feeText: string
  seatsLeft: string
  contact: string
  note: string
  mode: string
  audience: string
  category: string
  channels: string[]
}

interface PublishDraftSnapshot extends PublishForm {
  publishState: PublishState
  lastActionLabel: string
}

interface ChecklistItem {
  title: string
  detail: string
  done: boolean
}

interface PublishWorkbenchExpose {
  handlePageShow: () => void
}

const STORAGE_KEY = 'linkhome:publish-draft:v1'

const quickEntries: Array<{ title: string; subtitle: string; iconName: LucideIconName; anchor: string }> = [
  {
    title: '发布申请',
    subtitle: '先补主体信息和发布额度',
    iconName: 'CirclePlus',
    anchor: 'publish-application',
  },
  {
    title: '活动草稿',
    subtitle: '检查草稿和提交状态',
    iconName: 'ClipboardList',
    anchor: 'publish-form',
  },
  {
    title: '数据预览',
    subtitle: '先看当前完成度和预览',
    iconName: 'BarChart3',
    anchor: 'publish-preview',
  },
  {
    title: '活动管理',
    subtitle: '同步草稿并管理状态',
    iconName: 'NotebookText',
    anchor: 'publish-activities',
  },
]

const subjectTypeOptions = ['校园组织', '社团', '教师课程组', '实验室', '经认证学生']
const modeOptions = ['审核后发布', '保存为草稿', '限定可见']
const categoryOptions = ['社交', '运动', '文艺', '学习', '公益']
const audienceOptions = ['全校', '新生', '社团', '教师', '校友']
const channelOptions = ['首页推荐', '地图曝光', '消息提醒']
const DEFAULT_ACTIVITY_CENTER: GeoPoint = {
  latitude: 31.2851,
  longitude: 121.5037,
}
const activityWorkflowFilterOptions: Array<{ key: ActivityWorkflowFilterKey; label: string }> = [
  {
    key: 'ALL',
    label: '全部',
  },
  {
    key: 'DRAFT',
    label: '草稿',
  },
  {
    key: 'PENDING_REVIEW',
    label: '待审核',
  },
  {
    key: 'ONLINE',
    label: '已上线',
  },
  {
    key: 'OFFLINE',
    label: '已下架',
  },
  {
    key: 'REJECTED',
    label: '已驳回',
  },
]

const form = reactive<PublishForm>({
  subjectType: '校园组织',
  subjectName: '邻聚里校园工作台',
  organizationName: '同济大学',
  publishQuota: '3',
  title: '',
  summary: '',
  organizer: '邻聚里校园工作台',
  location: '',
  startAt: '',
  feeText: '免费',
  seatsLeft: '30',
  contact: '',
  note: '',
  mode: '审核后发布',
  audience: '全校',
  category: '社交',
  channels: ['首页推荐', '地图曝光'],
})

const publishState = shallowRef<PublishState>('editing')
const lastActionLabel = shallowRef('尚未保存')
const validationAttempted = shallowRef(false)
const latestApplication = shallowRef<PublisherApplicationSnapshot | null>(null)
const latestApplicationLoading = shallowRef(false)
const latestApplicationError = shallowRef('')
const publisherActivities = shallowRef<PublisherActivitySnapshot[]>([])
const publisherActivitiesLoading = shallowRef(false)
const publisherActivitiesError = shallowRef('')
const activitySyncing = shallowRef(false)
const editingActivityId = shallowRef<string | null>(null)
const activityWorkflowFilter = shallowRef<ActivityWorkflowFilterKey>('ALL')
const latestApplicationStatusLabel = computed(() => {
  const statusLabel = latestApplication.value?.status.label
  return statusLabel == null ? '未提交' : statusLabel
})

const publishStateLabel = computed(() => {
  if (publishState.value === 'submitted') {
    return '已提交审核'
  }

  if (publishState.value === 'saved') {
    return '草稿已保存'
  }

  return '编辑中'
})

// 这个顺序必须和 section 锚点保持一致，进度、校验和滚动定位才会指向同一个块。
const completionChecks = computed<boolean[]>(() => [
  Boolean(form.subjectType.trim()),
  Boolean(form.subjectName.trim()),
  Boolean(form.organizationName.trim()),
  Number(form.publishQuota) > 0,
  Boolean(form.title.trim()),
  Boolean(form.summary.trim()),
  Boolean(form.organizer.trim()),
  Boolean(form.location.trim()),
  Boolean(form.startAt.trim()),
  Boolean(form.contact.trim()),
  Boolean(form.feeText.trim()),
  Boolean(form.seatsLeft.trim()),
  Boolean(form.category.trim()),
  Boolean(form.audience.trim()),
  form.channels.length > 0,
  Boolean(form.note.trim()),
])

const completionPercent = computed(() => {
  const total = completionChecks.value.length
  const done = completionChecks.value.filter(Boolean).length

  return Math.round((done / total) * 100)
})

const publishStats = computed(() => [
  {
    value: publishState.value === 'saved' ? '已保存' : publishState.value === 'submitted' ? '已提交' : '编辑中',
    label: '本地草稿',
  },
  {
    value: latestApplicationStatusLabel.value,
    label: '远端申请',
  },
  {
    value: `${completionPercent.value}%`,
    label: '完成度',
  },
])

const editingActivity = computed(() => {
  const activityId = editingActivityId.value

  if (!activityId) {
    return null
  }

  const found = publisherActivities.value.find((item) => item.id === activityId)
  return found == null ? null : found
})

const editingActivityTitle = computed(() => {
  const title = editingActivity.value?.title
  return title == null ? '' : title
})

const activitySyncLabel = computed(() => {
  if (editingActivity.value) {
    return '更新活动草稿'
  }

  return '同步为活动草稿'
})

const activitySyncDisabled = computed(() => {
  if (activitySyncing.value) {
    return true
  }

  const seatsLeft = Number(form.seatsLeft)

  return (
    !form.title.trim()
    || !form.summary.trim()
    || !form.location.trim()
    || !form.startAt.trim()
    || Number.isNaN(seatsLeft)
    || seatsLeft <= 0
  )
})

const preview = computed(() => ({
  title: form.title,
  summary: form.summary,
  location: form.location,
  startAt: form.startAt,
  feeText: form.feeText,
  seatsLeft: form.seatsLeft,
}))

const applicationErrors = computed(() => {
  if (!validationAttempted.value) {
    return {} as Record<string, string>
  }

  const errors: Record<string, string> = {}

  if (!form.subjectType.trim()) {
    errors.subjectType = '请先选择主体类型'
  }

  if (!form.subjectName.trim()) {
    errors.subjectName = '请填写主体名称'
  }

  if (!form.organizationName.trim()) {
    errors.organizationName = '请填写所属组织'
  }

  const publishQuota = Number(form.publishQuota)

  if (!form.publishQuota.trim() || Number.isNaN(publishQuota) || publishQuota <= 0) {
    errors.publishQuota = '请填写大于 0 的发布额度'
  }

  return errors
})

const fieldErrors = computed(() => {
  if (!validationAttempted.value) {
    return {} as Record<string, string>
  }

  const errors: Record<string, string> = {}

  if (!form.title.trim()) {
    errors.title = '请填写活动标题'
  }

  if (!form.summary.trim()) {
    errors.summary = '请补充活动摘要'
  }

  if (!form.location.trim()) {
    errors.location = '请填写活动地点'
  }

  if (!form.startAt.trim()) {
    errors.startAt = '请填写开始时间'
  }

  if (!form.contact.trim()) {
    errors.contact = '请填写联系人'
  }

  const seatsLeft = Number(form.seatsLeft)

  if (!form.seatsLeft.trim() || Number.isNaN(seatsLeft) || seatsLeft <= 0) {
    errors.seatsLeft = '请填写大于 0 的报名名额'
  }

  return errors
})

const checklist = computed<ChecklistItem[]>(() => [
  {
    title: '发布主体',
    detail: '主体类型、名称和组织都已填写',
    done: Boolean(form.subjectType.trim() && form.subjectName.trim() && form.organizationName.trim()),
  },
  {
    title: '发布额度',
    detail: '额度已经设置为正整数',
    done: Number(form.publishQuota) > 0,
  },
  {
    title: '基础信息',
    detail: '标题、摘要和主办方都已填写',
    done: Boolean(form.title.trim() && form.summary.trim() && form.organizer.trim()),
  },
  {
    title: '时间地点',
    detail: '地点和开始时间已写清',
    done: Boolean(form.location.trim() && form.startAt.trim()),
  },
  {
    title: '发布配置',
    detail: '分类、受众和同步渠道已选好',
    done: Boolean(form.category.trim() && form.audience.trim() && form.channels.length > 0),
  },
  {
    title: '联系方式',
    detail: '联系人和名额信息已补齐',
    done: Boolean(form.contact.trim() && form.seatsLeft.trim()),
  },
])

function buildPublisherMaterials() {
  // 当前后端接的是“发布方申请”接口，所以这里把活动草稿整理成申请材料，而不是直接当成活动创建请求。
  const entries = [
    `主体类型：${form.subjectType.trim()}`,
    `主体名称：${form.subjectName.trim()}`,
    `所属组织：${form.organizationName.trim()}`,
    `发布额度：${form.publishQuota.trim()}`,
    `活动标题：${form.title.trim()}`,
    `活动摘要：${form.summary.trim()}`,
    `活动地点：${form.location.trim()}`,
    `开始时间：${form.startAt.trim()}`,
    `费用说明：${form.feeText.trim()}`,
    `报名名额：${form.seatsLeft.trim()}`,
    `联系人：${form.contact.trim()}`,
    `活动说明：${form.note.trim()}`,
    `活动分类：${form.category.trim()}`,
    `受众范围：${form.audience.trim()}`,
    `发布方式：${form.mode.trim()}`,
    `同步渠道：${form.channels.join('、')}`,
  ]

  return entries.filter((item) => !item.endsWith('：'))
}

function buildPublisherApplicationPayload(): CreatePublisherApplicationRequest {
  // 申请接口只需要主体信息、额度和材料，活动草稿本身会由后续的活动接口单独接管。
  return {
    subjectType: form.subjectType.trim(),
    subjectName: form.subjectName.trim(),
    organizationName: form.organizationName.trim(),
    publishQuota: Number(form.publishQuota),
    materials: buildPublisherMaterials(),
  }
}

function getActivityAccentColor() {
  if (form.category === '运动') {
    return '#4d82d9'
  }

  if (form.category === '文艺') {
    return '#ff6b35'
  }

  if (form.category === '学习') {
    return '#8b5cf6'
  }

  if (form.category === '公益') {
    return '#22c55e'
  }

  return '#10c2a8'
}

function normalizeActivityTimeText(value: string) {
  return value.trim().replace(/：/g, ':').replace(/[\s\u3000]+/g, ' ')
}

function createLocalDateTime(year: number, month: number, day: number, hour: number, minute: number) {
  const candidate = new Date(year, month - 1, day, hour, minute, 0, 0)

  if (
    candidate.getFullYear() !== year
    || candidate.getMonth() + 1 !== month
    || candidate.getDate() !== day
  ) {
    return null
  }

  return candidate
}

function calculateDistanceKm(left: GeoPoint, right: GeoPoint) {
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

function readTimeParts(value: string) {
  const match = value.match(/^(\d{1,2}):(\d{2})$/)

  if (!match) {
    return null
  }

  const hour = Number(match[1])
  const minute = Number(match[2])

  if (Number.isNaN(hour) || Number.isNaN(minute) || hour > 23 || minute > 59) {
    return null
  }

  return {
    hour,
    minute,
  }
}

// 这里把自由文本时间尽量转成后端可存储的真实时间戳；转不出来就让页面明确拦截，而不是默默写当前时间。
function resolveActivityScheduleStartAt(startAtLabel: string) {
  const normalized = normalizeActivityTimeText(startAtLabel)

  if (!normalized) {
    return null
  }

  const dateTimeText = normalized.replace('T', ' ')
  const absoluteMatch = dateTimeText.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\s*(\d{1,2}):(\d{2})$/)

  if (absoluteMatch) {
    const year = Number(absoluteMatch[1])
    const month = Number(absoluteMatch[2])
    const day = Number(absoluteMatch[3])
    const timeParts = readTimeParts(`${absoluteMatch[4]}:${absoluteMatch[5]}`)

    if (!timeParts) {
      return null
    }

    const candidate = createLocalDateTime(year, month, day, timeParts.hour, timeParts.minute)

    return candidate ? candidate.toISOString() : null
  }

  const monthDayMatch = dateTimeText.match(/^(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{2})$/)

  if (monthDayMatch) {
    const currentYear = new Date().getFullYear()
    const month = Number(monthDayMatch[1])
    const day = Number(monthDayMatch[2])
    const timeParts = readTimeParts(`${monthDayMatch[3]}:${monthDayMatch[4]}`)

    if (!timeParts) {
      return null
    }

    const candidate = createLocalDateTime(currentYear, month, day, timeParts.hour, timeParts.minute)

    return candidate ? candidate.toISOString() : null
  }

  const relativeMatch = dateTimeText.match(/^(今天|今夜|今晚|明天|明日|后天|后日)\s*(\d{1,2}):(\d{2})$/)

  if (relativeMatch) {
    const relativeLabel = relativeMatch[1]
    const timeParts = readTimeParts(`${relativeMatch[2]}:${relativeMatch[3]}`)

    if (!timeParts) {
      return null
    }

    const offsetMap: Record<string, number> = {
      今天: 0,
      今夜: 0,
      今晚: 0,
      明天: 1,
      明日: 1,
      后天: 2,
      后日: 2,
    }

    const candidate = new Date()
    candidate.setDate(candidate.getDate() + offsetMap[relativeLabel])
    candidate.setHours(timeParts.hour, timeParts.minute, 0, 0)

    if ((relativeLabel === '今夜' || relativeLabel === '今晚') && candidate.getTime() <= Date.now()) {
      candidate.setDate(candidate.getDate() + 1)
    }

    return candidate.toISOString()
  }

  const weekendMatch = dateTimeText.match(/^周末\s*(\d{1,2}):(\d{2})$/)

  if (weekendMatch) {
    const timeParts = readTimeParts(`${weekendMatch[1]}:${weekendMatch[2]}`)

    if (!timeParts) {
      return null
    }

    const candidate = new Date()
    const currentWeekday = candidate.getDay()
    const targetWeekday = 6
    let dayOffset = (targetWeekday - currentWeekday + 7) % 7

    candidate.setDate(candidate.getDate() + dayOffset)
    candidate.setHours(timeParts.hour, timeParts.minute, 0, 0)

    if (dayOffset === 0 && candidate.getTime() <= Date.now()) {
      candidate.setDate(candidate.getDate() + 7)
    }

    return candidate.toISOString()
  }

  const weekdayMatch = dateTimeText.match(/^(?:周|星期|礼拜)([一二三四五六日天])\s*(\d{1,2}):(\d{2})$/)

  if (weekdayMatch) {
    const weekdayMap: Record<string, number> = {
      一: 1,
      二: 2,
      三: 3,
      四: 4,
      五: 5,
      六: 6,
      日: 0,
      天: 0,
    }
    const timeParts = readTimeParts(`${weekdayMatch[2]}:${weekdayMatch[3]}`)

    if (!timeParts) {
      return null
    }

    const candidate = new Date()
    const currentWeekday = candidate.getDay()
    const targetWeekday = weekdayMap[weekdayMatch[1]]
    let dayOffset = (targetWeekday - currentWeekday + 7) % 7

    candidate.setDate(candidate.getDate() + dayOffset)
    candidate.setHours(timeParts.hour, timeParts.minute, 0, 0)

    if (dayOffset === 0 && candidate.getTime() <= Date.now()) {
      candidate.setDate(candidate.getDate() + 7)
    }

    return candidate.toISOString()
  }

  const parsedTimestamp = Date.parse(dateTimeText)

  if (!Number.isNaN(parsedTimestamp)) {
    return new Date(parsedTimestamp).toISOString()
  }

  return null
}

async function resolveActivityLocationPoint(location: string, organizationName: string): Promise<GeoPoint | null> {
  // 地点文本先走一次 POI 关键词搜索拿坐标，拿不到就明确拦截，避免继续写死上海中心点。
  const region = organizationName.trim() || '上海'
  const keywords = Array.from(
    new Set(
      [location, organizationName].map((item) => item.trim()).filter((item) => item.length > 0),
    ),
  )

  for (const keyword of keywords) {
    const suggestions = await fetchMapSuggestions({
      keyword,
      region,
    })

    if (suggestions.length > 0) {
      return suggestions[0].location
    }
  }

  return null
}

function buildPublisherActivityPayload(locationPoint: GeoPoint, startAtIso: string): CreatePublisherActivityRequest {
  const seatsLeft = Number(form.seatsLeft)
  const title = form.title.trim()
  const summary = form.summary.trim()
  const location = form.location.trim()
  const startLabel = form.startAt.trim()
  const organizerName = form.organizer.trim() || form.subjectName.trim() || '邻聚里校园工作台'
  const district = form.organizationName.trim() || '未填写校区'
  const category = form.category.trim()
  const audience = form.audience.trim()
  const mode = form.mode.trim()
  const note = form.note.trim()

  return {
    title,
    summary,
    organizerName,
    district,
    locationName: location,
    latitude: locationPoint.latitude,
    longitude: locationPoint.longitude,
    distanceKm: Number(calculateDistanceKm(DEFAULT_ACTIVITY_CENTER, locationPoint).toFixed(1)),
    startLabel,
    status: mode === '限定可见' ? 'LIMITED' : mode === '保存为草稿' ? 'UPCOMING' : 'OPENING',
    accentColor: getActivityAccentColor(),
    feeText: form.feeText.trim() || '免费',
    seatsTotal: seatsLeft,
    seatsLeft,
    hostNote: note || null,
    highlights: [category, audience, mode].filter((item): item is string => Boolean(item)),
    agendaItems: note ? [note] : [startLabel],
    tags: [category, audience, mode].filter((item): item is string => Boolean(item)),
    schedules: [
      {
        displayLabel: startLabel,
        startAt: startAtIso,
      },
    ],
  }
}

function formatRemoteTimestamp(value?: string | null) {
  if (!value) {
    return ''
  }

  return value.slice(0, 16).replace('T', ' ')
}

function getLatestApplicationTone(): StatusTone {
  const key = latestApplication.value?.status.key

  if (key === 'APPROVED') {
    return 'success'
  }

  if (key === 'REJECTED') {
    return 'error'
  }

  if (key === 'PENDING') {
    return 'warning'
  }

  return 'info'
}

function getLatestApplicationTitle() {
  const application = latestApplication.value

  if (!application) {
    return latestApplicationLoading.value ? '正在读取发布申请' : '还没有提交过发布申请'
  }

  return `最新申请 · ${application.status.label}`
}

function getLatestApplicationDescription() {
  const application = latestApplication.value

  if (!application) {
    if (latestApplicationError.value) {
      return latestApplicationError.value
    }

    return '当前登录用户还没有留下发布方申请。你可以先补齐主体信息，再把活动草稿一起提交。'
  }

  const parts = [
    `${application.subjectName} · ${application.organizationName}`,
    `额度 ${application.publishQuota}`,
    `提交于 ${formatRemoteTimestamp(application.submittedAt)}`,
  ]

  if (application.reviewedAt) {
    parts.push(`处理于 ${formatRemoteTimestamp(application.reviewedAt)}`)
  }

  if (application.rejectReason) {
    parts.push(`驳回原因：${application.rejectReason}`)
  }

  return parts.join(' · ')
}

function getLatestApplicationActionLabel() {
  const key = latestApplication.value?.status.key

  if (key === 'REJECTED') {
    return '修改后重提'
  }

  if (key === 'PENDING' || key === 'APPROVED') {
    return '去我的页'
  }

  return '前往申请'
}

function handleLatestApplicationAction() {
  const key = latestApplication.value?.status.key

  if (key === 'REJECTED' || !latestApplication.value) {
    jumpToSection('publish-application')
    return
  }

  navigateTo(ROUTES.mine)
}

function getFirstIncompleteSection() {
  const firstIncompleteIndex = completionChecks.value.findIndex((item) => !item)

  if (firstIncompleteIndex < 0) {
    return 'publish-form'
  }

  if (firstIncompleteIndex < 4) {
    return 'publish-application'
  }

  if (firstIncompleteIndex < 9) {
    return 'publish-form'
  }

  return 'publish-config'
}

const statusTone = computed(() => {
  if (publishState.value === 'submitted') {
    return 'success' as const
  }

  return completionPercent.value < 100 ? 'warning' : 'info'
})

const statusTitle = computed(() => {
  if (publishState.value === 'submitted') {
    return '已提交审核'
  }

  if (completionPercent.value < 100) {
    return '先补齐基础信息'
  }

  return '可以保存草稿'
})

const statusDescription = computed(() => {
  if (publishState.value === 'submitted') {
    return '活动内容已进入待审核状态。你仍然可以继续调整内容，改完后再重新提交一次。'
  }

  if (completionPercent.value < 100) {
    return '完整的标题、时间、地点和联系人会让后续审核更顺滑。'
  }

  return '现在可以先保存成草稿，或者直接提交审核进入下一步。'
})

const statusActionLabel = computed(() => {
  if (publishState.value === 'submitted') {
    return '去我的页'
  }

  if (completionPercent.value < 100) {
    return '回到表单'
  }

  return '保存草稿'
})

async function loadRemoteApplication() {
  latestApplicationLoading.value = true
  latestApplicationError.value = ''

  try {
    latestApplication.value = await fetchPublisherApplicationLatest()
  } catch (error) {
    latestApplication.value = null
    latestApplicationError.value = error instanceof Error ? error.message : '发布申请加载失败'
  } finally {
    latestApplicationLoading.value = false
  }
}

async function loadPublisherActivities() {
  publisherActivitiesLoading.value = true
  publisherActivitiesError.value = ''

  try {
    // ALL 表示不加后端筛选，其它状态直接透传成 workflowStatus 查询参数。
    const workflowStatus =
      activityWorkflowFilter.value === 'ALL' ? undefined : activityWorkflowFilter.value
    const items = await fetchPublisherActivities(
      workflowStatus == null ? {} : { workflowStatus },
    )
    publisherActivities.value = items

    if (editingActivityId.value && !items.some((item) => item.id === editingActivityId.value)) {
      editingActivityId.value = null
    }
  } catch (error) {
    publisherActivities.value = []
    publisherActivitiesError.value = error instanceof Error ? error.message : '活动草稿读取失败'
  } finally {
    publisherActivitiesLoading.value = false
  }
}

function handlePageShow() {
  loadDraft()
  void loadRemoteApplication()
  void loadPublisherActivities()
}

function formatStamp(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0')

  return `${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function loadDraft() {
  const snapshot = uni.getStorageSync(STORAGE_KEY) as Partial<PublishDraftSnapshot> | null

  if (!snapshot || typeof snapshot !== 'object') {
    return
  }

  // 本地草稿只做“辅助回填”，字段要按存在与否逐项恢复，避免旧版本把新字段冲掉。
  if (typeof snapshot.subjectType === 'string') {
    form.subjectType = snapshot.subjectType
  }

  if (typeof snapshot.subjectName === 'string') {
    form.subjectName = snapshot.subjectName
  }

  if (typeof snapshot.organizationName === 'string') {
    form.organizationName = snapshot.organizationName
  }

  if (typeof snapshot.publishQuota === 'string') {
    form.publishQuota = snapshot.publishQuota
  }

  if (typeof snapshot.title === 'string') {
    form.title = snapshot.title
  }

  if (typeof snapshot.summary === 'string') {
    form.summary = snapshot.summary
  }

  if (typeof snapshot.organizer === 'string') {
    form.organizer = snapshot.organizer
  }

  if (typeof snapshot.location === 'string') {
    form.location = snapshot.location
  }

  if (typeof snapshot.startAt === 'string') {
    form.startAt = snapshot.startAt
  }

  if (typeof snapshot.feeText === 'string') {
    form.feeText = snapshot.feeText
  }

  if (typeof snapshot.seatsLeft === 'string') {
    form.seatsLeft = snapshot.seatsLeft
  }

  if (typeof snapshot.contact === 'string') {
    form.contact = snapshot.contact
  }

  if (typeof snapshot.note === 'string') {
    form.note = snapshot.note
  }

  if (typeof snapshot.mode === 'string') {
    form.mode = snapshot.mode
  }

  if (typeof snapshot.audience === 'string') {
    form.audience = snapshot.audience
  }

  if (typeof snapshot.category === 'string') {
    form.category = snapshot.category
  }

  if (Array.isArray(snapshot.channels)) {
    form.channels = snapshot.channels.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
  }

  if (snapshot.publishState === 'saved' || snapshot.publishState === 'submitted') {
    publishState.value = snapshot.publishState
  }

  if (typeof snapshot.lastActionLabel === 'string' && snapshot.lastActionLabel.trim()) {
    lastActionLabel.value = snapshot.lastActionLabel
  }
}

function persistDraft(nextState: PublishState, actionLabel: string) {
  const snapshot: PublishDraftSnapshot = {
    ...form,
    channels: [...form.channels],
    publishState: nextState,
    lastActionLabel: actionLabel,
  }

  uni.setStorageSync(STORAGE_KEY, snapshot)
  publishState.value = nextState
  lastActionLabel.value = actionLabel
}

function jumpToSection(sectionId: string) {
  uni.pageScrollTo({
    selector: `#${sectionId}`,
    duration: 260,
  })
}

function handleQuickEntry(anchor: string) {
  jumpToSection(anchor)
}

async function handleSyncActivity() {
  // 先做最小必填校验，再把当前表单同步成活动草稿，避免把半成品写进草稿库。
  const validationMessage = getActivitySyncValidationMessage()

  if (validationMessage) {
    uni.showToast({
      title: validationMessage,
      icon: 'none',
    })
    jumpToSection('publish-form')
    return
  }

  const startAtIso = resolveActivityScheduleStartAt(form.startAt.trim())

  if (!startAtIso) {
    uni.showToast({
      title: '请填写可识别的开始时间，例如“周六 19:30”',
      icon: 'none',
    })
    jumpToSection('publish-form')
    return
  }

  const locationPoint = await resolveActivityLocationPoint(form.location.trim(), form.organizationName.trim())

  if (!locationPoint) {
    uni.showToast({
      title: '请把活动地点写得更具体一些，方便生成地图坐标',
      icon: 'none',
    })
    jumpToSection('publish-form')
    return
  }

  activitySyncing.value = true
  const isEditing = editingActivityId.value != null

  try {
    const payload = buildPublisherActivityPayload(locationPoint, startAtIso)
    const snapshot = editingActivityId.value
      ? await updatePublisherActivity(editingActivityId.value, payload)
      : await createPublisherActivity(payload)

    editingActivityId.value = snapshot.id
    await loadPublisherActivities()

    lastActionLabel.value = `活动草稿${isEditing ? '已更新' : '已同步'} ${formatStamp()}`

    jumpToSection('publish-activities')

    uni.showToast({
      title: isEditing ? '活动草稿已更新' : '活动草稿已同步',
      icon: 'success',
    })
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '活动同步失败',
      icon: 'none',
    })
  } finally {
    activitySyncing.value = false
  }
}

function handleEditActivity(activityId: string) {
  const activity = publisherActivities.value.find((item) => item.id === activityId)

  if (!activity) {
    uni.showToast({
      title: '活动草稿不存在',
      icon: 'none',
    })
    return
  }

  editingActivityId.value = activity.id
  hydrateActivityFields(activity)

  lastActionLabel.value = `已载入活动草稿 ${formatStamp()}`

  jumpToSection('publish-form')
}

async function handleReloadActivities() {
  await loadPublisherActivities()
}

async function handleChangeActivityFilter(nextFilter: ActivityWorkflowFilterKey) {
  if (activityWorkflowFilter.value === nextFilter) {
    return
  }

  activityWorkflowFilter.value = nextFilter
  await loadPublisherActivities()
}

async function handleSubmitActivity(activityId: string) {
  try {
    await submitPublisherActivity(activityId)
    await loadPublisherActivities()

    uni.showToast({
      title: '已提交活动审核',
      icon: 'success',
    })
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '提交失败',
      icon: 'none',
    })
  }
}

async function handleTakeDownActivity(activityId: string) {
  try {
    await takeDownPublisherActivity(activityId)
    await loadPublisherActivities()

    uni.showToast({
      title: '活动已下架',
      icon: 'success',
    })
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '下架失败',
      icon: 'none',
    })
  }
}

async function handleRestoreActivity(activityId: string) {
  try {
    await restorePublisherActivity(activityId)
    await loadPublisherActivities()

    uni.showToast({
      title: '活动已恢复为草稿',
      icon: 'success',
    })
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '恢复失败',
      icon: 'none',
    })
  }
}

async function handleDeleteActivity(activityId: string) {
  try {
    await deletePublisherActivity(activityId)

    if (editingActivityId.value === activityId) {
      editingActivityId.value = null
    }

    await loadPublisherActivities()

    uni.showToast({
      title: '活动已删除',
      icon: 'success',
    })
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '删除失败',
      icon: 'none',
    })
  }
}

function saveDraft() {
  validationAttempted.value = false
  persistDraft('saved', `草稿已保存 ${formatStamp()}`)

  uni.showToast({
    title: '草稿已保存',
    icon: 'none',
  })
}

function getValidationMessage() {
  if (applicationErrors.value.subjectType) {
    return applicationErrors.value.subjectType
  }

  if (applicationErrors.value.subjectName) {
    return applicationErrors.value.subjectName
  }

  if (applicationErrors.value.organizationName) {
    return applicationErrors.value.organizationName
  }

  if (applicationErrors.value.publishQuota) {
    return applicationErrors.value.publishQuota
  }

  if (fieldErrors.value.title) {
    return fieldErrors.value.title
  }

  if (fieldErrors.value.summary) {
    return fieldErrors.value.summary
  }

  if (fieldErrors.value.location) {
    return fieldErrors.value.location
  }

  if (fieldErrors.value.startAt) {
    return fieldErrors.value.startAt
  }

  if (fieldErrors.value.contact) {
    return fieldErrors.value.contact
  }

  if (fieldErrors.value.seatsLeft) {
    return fieldErrors.value.seatsLeft
  }

  return '请先补全必填项'
}

function getActivitySyncValidationMessage() {
  if (!form.title.trim()) {
    return '请先填写活动标题'
  }

  if (!form.summary.trim()) {
    return '请先填写活动摘要'
  }

  if (!form.location.trim()) {
    return '请先填写活动地点'
  }

  if (!form.startAt.trim()) {
    return '请先填写开始时间'
  }

  const seatsLeft = Number(form.seatsLeft)

  if (!form.seatsLeft.trim() || Number.isNaN(seatsLeft) || seatsLeft <= 0) {
    return '请先填写大于 0 的报名名额'
  }

  return ''
}

function hydrateActivityFields(activity: PublisherActivitySnapshot) {
  // 发布草稿里的 tags 顺序和 payload 约定一致，所以这里按索引把分类、受众和发布方式拆回去。
  form.title = activity.title
  form.summary = activity.summary
  form.organizer = activity.organizerName
  form.location = activity.locationName
  form.startAt = activity.startLabel
  form.feeText = activity.feeText == null ? form.feeText : activity.feeText
  form.seatsLeft = activity.seatsLeft == null ? form.seatsLeft : String(activity.seatsLeft)
  form.note = activity.hostNote == null ? form.note : activity.hostNote
  form.category = activity.tags[0] == null ? form.category : activity.tags[0]
  form.audience = activity.tags[1] == null ? form.audience : activity.tags[1]
  form.mode = activity.tags[2] == null ? form.mode : activity.tags[2]
}

async function submitForReview() {
  validationAttempted.value = true

  const hasApplicationErrors = Object.keys(applicationErrors.value).length > 0
  const hasFieldErrors = Object.keys(fieldErrors.value).length > 0

  if (hasApplicationErrors || hasFieldErrors) {
    uni.showToast({
      title: getValidationMessage(),
      icon: 'none',
    })
    jumpToSection(getFirstIncompleteSection())
    return
  }

  try {
    const snapshot = await submitPublisherApplication(buildPublisherApplicationPayload())
    latestApplication.value = snapshot
    persistDraft('submitted', `已提交审核 ${formatStamp()}`)

    uni.showToast({
      title: '已提交审核',
      icon: 'success',
    })
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '提交失败',
      icon: 'none',
    })
  }
}

function handleStatusAction() {
  if (publishState.value === 'submitted') {
    navigateTo(ROUTES.mine)
    return
  }

  if (completionPercent.value < 100) {
    jumpToSection(getFirstIncompleteSection())
    return
  }

  saveDraft()
}

watch(
  form,
  () => {
    // 一旦用户继续改表单，就把“已提交”状态拉回编辑中，避免 UI 还停留在旧的提交结果上。
    if (publishState.value === 'submitted') {
      publishState.value = 'editing'
      validationAttempted.value = false
    }
  },
  { deep: true },
)

const previewTags = computed(() => [form.category, form.audience, form.mode].filter(Boolean))

defineExpose<PublishWorkbenchExpose>({
  handlePageShow,
})
</script>

<template>
  <view class="page-shell publish-shell">
    <PublishHeroCard
      :completion-percent="completionPercent"
      :publish-state-label="publishStateLabel"
      :last-action-label="lastActionLabel"
      :stats="publishStats"
    />

    <PublishStatusSection
      :loading="latestApplicationLoading"
      :error-message="latestApplicationError"
      :title="getLatestApplicationTitle()"
      :description="getLatestApplicationDescription()"
      :tone="getLatestApplicationTone()"
      :action-label="getLatestApplicationActionLabel()"
      @retry="loadRemoteApplication"
      @action="handleLatestApplicationAction"
    />

    <PublishQuickEntryGrid :items="quickEntries" @select="handleQuickEntry" />

    <PublishApplicationSection
      :subject-type-options="subjectTypeOptions"
      v-model:subject-type="form.subjectType"
      v-model:subject-name="form.subjectName"
      v-model:organization-name="form.organizationName"
      v-model:publish-quota="form.publishQuota"
      :errors="applicationErrors"
    />

    <PublishReviewSection
      :title="statusTitle"
      :description="statusDescription"
      :tone="statusTone"
      :action-label="statusActionLabel"
      @action="handleStatusAction"
    />

    <PublishBaseInfoSection
      v-model:title="form.title"
      v-model:summary="form.summary"
      v-model:organizer="form.organizer"
      v-model:location="form.location"
      v-model:start-at="form.startAt"
      :errors="fieldErrors"
    />

    <PublishConfigSection
      :mode-options="modeOptions"
      :category-options="categoryOptions"
      :audience-options="audienceOptions"
      :channel-options="channelOptions"
      v-model:mode="form.mode"
      v-model:category="form.category"
      v-model:audience="form.audience"
      v-model:channels="form.channels"
      v-model:contact="form.contact"
      v-model:seats-left="form.seatsLeft"
      v-model:fee-text="form.feeText"
      v-model:note="form.note"
      :errors="fieldErrors"
    />

    <PublishPreviewSection
      :publish-state-label="publishStateLabel"
      :tags="previewTags"
      :preview="preview"
    />

    <PublishChecklistSection :items="checklist" />

    <PublishActivitySection
      :loading="publisherActivitiesLoading"
      :error-message="publisherActivitiesError"
      :items="publisherActivities"
      :sync-label="activitySyncLabel"
      :sync-disabled="activitySyncDisabled"
      :editing-activity-id="editingActivityId"
      :editing-activity-title="editingActivityTitle"
      :workflow-filter="activityWorkflowFilter"
      :workflow-filter-options="activityWorkflowFilterOptions"
      @reload="handleReloadActivities"
      @sync="handleSyncActivity"
      @edit="handleEditActivity"
      @submit="handleSubmitActivity"
      @take-down="handleTakeDownActivity"
      @restore="handleRestoreActivity"
      @delete="handleDeleteActivity"
      @change-filter="handleChangeActivityFilter"
    />

    <PublishActionsSection
      tip="保存草稿会写入本地存储，提交审核会把当前表单状态一起保存。"
      :submit-label="publishState === 'submitted' ? '重新提交' : '提交审核'"
      @save="saveDraft"
      @submit="submitForReview"
    />

    <BottomNav current="publish" />
  </view>
</template>

<style scoped>
.publish-shell {
  padding-bottom: calc(224rpx + env(safe-area-inset-bottom));
}

.publish-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  padding: 30rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0d1f2d 0%, var(--lh-teal) 78%);
  color: #ffffff;
  box-shadow: 0 24rpx 54rpx rgba(10, 20, 32, 0.18);
}

.publish-hero::before,
.publish-hero::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.publish-hero::before {
  top: -28rpx;
  right: -18rpx;
  width: 120rpx;
  height: 120rpx;
}

.publish-hero::after {
  right: 42rpx;
  bottom: -18rpx;
  width: 72rpx;
  height: 72rpx;
}

.publish-hero-head {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.publish-badge {
  display: inline-flex;
  align-self: flex-start;
  min-height: 40rpx;
  padding: 0 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.92);
  font-size: 20rpx;
  font-weight: 700;
  line-height: 40rpx;
}

.publish-title {
  font-size: 40rpx;
  font-weight: 800;
  line-height: 1.18;
}

.publish-subtitle {
  font-size: 24rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.82);
}

.publish-progress {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.publish-progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.publish-progress-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.72);
}

.publish-progress-value {
  font-size: 26rpx;
  font-weight: 700;
  color: #ffffff;
}

.publish-progress-bar {
  width: 100%;
  height: 14rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.16);
}

.publish-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, var(--lh-accent), #ffb36f);
}

.publish-progress-note {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.74);
}

.publish-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
}

.publish-stat {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx 16rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.12);
  border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.publish-stat-value {
  font-size: 34rpx;
  font-weight: 700;
  color: #ffffff;
}

.publish-stat-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.72);
}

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

.publish-preview {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  overflow: hidden;
  background: linear-gradient(145deg, #0d1f2d 0%, #14364a 100%);
}

.publish-preview-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.publish-preview-copy {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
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

.publish-checklist {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 28rpx;
  border-radius: 40rpx;
}

.publish-check-item {
  display: grid;
  grid-template-columns: 20rpx 1fr auto;
  gap: 14rpx;
  align-items: center;
  padding: 18rpx;
  border-radius: 24rpx;
  background: var(--lh-bg-soft);
}

.publish-check-indicator {
  width: 18rpx;
  height: 18rpx;
  border-radius: 999rpx;
  background: rgba(26, 38, 51, 0.18);
}

.publish-check-indicator--done {
  background: var(--lh-success);
}

.publish-check-copy {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.publish-check-title {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--lh-text);
}

.publish-check-detail {
  font-size: 20rpx;
  color: var(--lh-text-muted);
}

.publish-check-state {
  font-size: 20rpx;
  font-weight: 700;
  color: var(--lh-text-muted);
}

.publish-check-indicator--done + .publish-check-copy .publish-check-title {
  color: var(--lh-primary-strong);
}

.publish-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 28rpx;
  border-radius: 40rpx;
}

.publish-actions-tip {
  font-size: 22rpx;
  line-height: 1.6;
  color: var(--lh-text-muted);
}

.publish-action-row {
  display: flex;
  gap: 14rpx;
}

.publish-error {
  font-size: 20rpx;
  color: var(--lh-danger);
}

.publish-secondary,
.publish-primary {
  flex: 1;
}
</style>
