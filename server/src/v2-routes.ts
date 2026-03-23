import type { FastifyInstance, FastifyRequest } from 'fastify'
import { ActivityWorkflowStatus, ApplicationStatus, ReviewStatus } from '@prisma/client'
import { AppError } from './errors.js'
import { ensureTraceId, sendSuccess } from './response.js'
import {
  createManualActivities,
  createPublisherActivity,
  createIdentityApplication,
  createPublisherApplication,
  ensureUserRecord,
  getActorBootstrap,
  listActivityReviewsForReview,
  listAuditLogs,
  listManualActivities,
  listPublisherActivitiesByUserId,
  listIdentityApplicationsByUserId,
  listIdentityApplicationsForReview,
  listPublisherApplicationsByUserId,
  listPublisherApplicationsForReview,
  listReviewQueue,
  deletePublisherActivity,
  banUser,
  restorePublisherActivity,
  submitPublisherActivity,
  reviewActivityReview,
  reviewIdentityApplication,
  reviewPublisherApplication,
  unbanUser,
  takeDownPublisherActivity,
  updatePublisherActivity,
} from './governance-repository.js'
import {
  listActivitySignupsByActivityId,
  listCheckInRecordsByActivityId,
  recordActivityCheckIn,
} from './check-in-repository.js'
import { performWechatLogin, performWechatLogout, performWechatRefresh } from './auth-service.js'
import { resolveCurrentAuthContext, resolveCurrentUserId } from './session.js'

function readString(value: unknown, field: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError('VALIDATION_ERROR', `${field} 不能为空`, 400, {
      field,
    })
  }

  return value.trim()
}

function readStringArray(value: unknown, field: string) {
  if (value === undefined || value === null) {
    return []
  }

  if (!Array.isArray(value)) {
    throw new AppError('VALIDATION_ERROR', `${field} 必须是数组`, 400, {
      field,
    })
  }

  return value.map((item, index) => {
    if (typeof item !== 'string' || item.trim().length === 0) {
      throw new AppError('VALIDATION_ERROR', `${field}[${index}] 不能为空`, 400, {
        field,
      })
    }

    return item.trim()
  })
}

function readOptionalString(value: unknown) {
  if (typeof value !== 'string') {
    return undefined
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function readPublishQuota(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return 0
  }

  const quota = typeof value === 'number' ? value : Number(value)

  if (!Number.isInteger(quota) || quota < 0) {
    throw new AppError('VALIDATION_ERROR', 'publishQuota 必须是非负整数', 400, {
      field: 'publishQuota',
    })
  }

  return quota
}

function readDecision(body: unknown) {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '审核请求不能为空', 400)
  }

  const payload = body as Record<string, unknown>
  const decision = payload.decision

  if (decision !== 'approve' && decision !== 'reject') {
    throw new AppError('VALIDATION_ERROR', 'decision 必须是 approve 或 reject', 400, {
      field: 'decision',
    })
  }

  const rejectReason = typeof payload.rejectReason === 'string' ? payload.rejectReason.trim() : undefined

  return {
    decision,
    rejectReason,
  } as {
    decision: 'approve' | 'reject'
    rejectReason?: string
  }
}

function readBanReason(body: unknown) {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '封禁信息不能为空', 400)
  }

  const payload = body as Record<string, unknown>
  const reason = readString(payload.reason, 'reason')

  return reason
}

type ReviewState = 'PENDING' | 'APPROVED' | 'REJECTED'

function readStatusQuery(value: unknown): ReviewState | undefined {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return undefined
  }

  const upper = value.trim().toUpperCase()

  if (upper === 'PENDING' || upper === 'APPROVED' || upper === 'REJECTED') {
    return upper as ReviewState
  }

  throw new AppError('VALIDATION_ERROR', 'status 仅支持 PENDING / APPROVED / REJECTED', 400, {
    field: 'status',
  })
}

function readLimit(value: unknown) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return 50
  }

  const limit = Number(value)

  if (!Number.isInteger(limit) || limit <= 0) {
    throw new AppError('VALIDATION_ERROR', 'limit 必须是正整数', 400, {
      field: 'limit',
    })
  }

  return Math.min(limit, 100)
}

function readNullableString(value: unknown, field: string) {
  if (value === undefined || value === null || value === '') {
    return null
  }

  if (typeof value !== 'string') {
    throw new AppError('VALIDATION_ERROR', `${field} 必须是字符串`, 400, {
      field,
    })
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function readNonNegativeInteger(value: unknown, field: string) {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    (typeof value === 'string' && value.trim().length === 0)
  ) {
    return null
  }

  const numberValue = typeof value === 'number' ? value : Number(value)

  if (!Number.isInteger(numberValue) || numberValue < 0) {
    throw new AppError('VALIDATION_ERROR', `${field} 必须是非负整数`, 400, {
      field,
    })
  }

  return numberValue
}

function readNumberInRange(value: unknown, field: string, min: number, max: number) {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    (typeof value === 'string' && value.trim().length === 0)
  ) {
    throw new AppError('VALIDATION_ERROR', `${field} 不能为空`, 400, {
      field,
    })
  }

  const numberValue = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(numberValue) || numberValue < min || numberValue > max) {
    throw new AppError('VALIDATION_ERROR', `${field} 超出范围`, 400, {
      field,
    })
  }

  return numberValue
}

function readDistanceKm(value: unknown) {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    (typeof value === 'string' && value.trim().length === 0)
  ) {
    return 0
  }

  const numberValue = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(numberValue) || numberValue < 0) {
    throw new AppError('VALIDATION_ERROR', 'distanceKm 必须是非负数字', 400, {
      field: 'distanceKm',
    })
  }

  return numberValue
}

function readPublicActivityStatus(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return 'OPENING' as const
  }

  if (typeof value !== 'string') {
    throw new AppError('VALIDATION_ERROR', 'status 必须是字符串', 400, {
      field: 'status',
    })
  }

  const normalized = value.trim().toUpperCase()

  if (normalized === '报名中') {
    return 'OPENING' as const
  }

  if (normalized === '即将开始') {
    return 'UPCOMING' as const
  }

  if (normalized === '名额紧张') {
    return 'LIMITED' as const
  }

  if (normalized === 'OPENING' || normalized === 'UPCOMING' || normalized === 'LIMITED') {
    return normalized as 'OPENING' | 'UPCOMING' | 'LIMITED'
  }

  throw new AppError('VALIDATION_ERROR', 'status 仅支持 OPENING / UPCOMING / LIMITED', 400, {
    field: 'status',
  })
}

function readWorkflowStatus(value: unknown) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return undefined
  }

  const normalized = value.trim().toUpperCase()

  const workflowMap: Record<string, ActivityWorkflowStatus> = {
    DRAFT: ActivityWorkflowStatus.DRAFT,
    草稿: ActivityWorkflowStatus.DRAFT,
    PENDING: ActivityWorkflowStatus.PENDING_REVIEW,
    PENDING_REVIEW: ActivityWorkflowStatus.PENDING_REVIEW,
    待审核: ActivityWorkflowStatus.PENDING_REVIEW,
    ONLINE: ActivityWorkflowStatus.ONLINE,
    已上线: ActivityWorkflowStatus.ONLINE,
    OFFLINE: ActivityWorkflowStatus.OFFLINE,
    已下架: ActivityWorkflowStatus.OFFLINE,
    REJECTED: ActivityWorkflowStatus.REJECTED,
    已驳回: ActivityWorkflowStatus.REJECTED,
  }

  const workflowStatus = workflowMap[normalized] ?? workflowMap[value.trim()]

  if (!workflowStatus) {
    throw new AppError('VALIDATION_ERROR', 'status 仅支持 DRAFT / PENDING_REVIEW / ONLINE / OFFLINE / REJECTED', 400, {
      field: 'status',
    })
  }

  return workflowStatus
}

function readScheduleArray(value: unknown, field: string) {
  if (value === undefined || value === null) {
    return []
  }

  if (!Array.isArray(value)) {
    throw new AppError('VALIDATION_ERROR', `${field} 必须是数组`, 400, {
      field,
    })
  }

  return value.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new AppError('VALIDATION_ERROR', `${field}[${index}] 必须是对象`, 400, {
        field,
      })
    }

    const record = item as Record<string, unknown>
    const displayLabel = readString(record.displayLabel, `${field}[${index}].displayLabel`)
    const startAt = readString(record.startAt, `${field}[${index}].startAt`)

    if (Number.isNaN(Date.parse(startAt))) {
      throw new AppError('VALIDATION_ERROR', `${field}[${index}].startAt 必须是有效时间`, 400, {
        field,
      })
    }

    return {
      displayLabel,
      startAt,
    }
  })
}

function readPublisherActivityInput(body: unknown) {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '活动信息不能为空', 400)
  }

  const payload = body as Record<string, unknown>

  return {
    title: readString(payload.title, 'title'),
    summary: readString(payload.summary, 'summary'),
    organizerName: readString(payload.organizerName, 'organizerName'),
    district: readString(payload.district, 'district'),
    locationName: readString(payload.locationName, 'locationName'),
    latitude: readNumberInRange(payload.latitude, 'latitude', -90, 90),
    longitude: readNumberInRange(payload.longitude, 'longitude', -180, 180),
    distanceKm: readDistanceKm(payload.distanceKm),
    startLabel: readString(payload.startLabel, 'startLabel'),
    status: readPublicActivityStatus(payload.status),
    accentColor: readNullableString(payload.accentColor, 'accentColor'),
    feeText: readNullableString(payload.feeText, 'feeText'),
    seatsTotal: readNonNegativeInteger(payload.seatsTotal, 'seatsTotal'),
    seatsLeft: readNonNegativeInteger(payload.seatsLeft, 'seatsLeft'),
    hostNote: readNullableString(payload.hostNote, 'hostNote'),
    highlights: readStringArray(payload.highlights, 'highlights'),
    agendaItems: readStringArray(payload.agendaItems, 'agendaItems'),
    tags: readStringArray(payload.tags, 'tags'),
    schedules: readScheduleArray(payload.schedules, 'schedules'),
  }
}

function readManualActivityInputs(body: unknown, defaultImportSource: string) {
  if (!body || typeof body !== 'object') {
    throw new AppError('VALIDATION_ERROR', '导入活动信息不能为空', 400)
  }

  const payload = body as Record<string, unknown>
  const source = readOptionalString(payload.source) ?? defaultImportSource
  const hasItemsField = Object.prototype.hasOwnProperty.call(payload, 'items')

  if (hasItemsField && !Array.isArray(payload.items)) {
    throw new AppError('VALIDATION_ERROR', 'items 必须是数组', 400, {
      field: 'items',
    })
  }

  const rawItems = hasItemsField ? (payload.items as unknown[]) : [payload]

  if (rawItems.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'items 不能为空', 400, {
      field: 'items',
    })
  }

  return rawItems.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new AppError('VALIDATION_ERROR', `items[${index}] 必须是对象`, 400, {
        field: 'items',
      })
    }

    const record = item as Record<string, unknown>

    return {
      ...readPublisherActivityInput(record),
      importSource: readOptionalString(record.importSource) ?? source,
    }
  })
}

async function ensureCurrentActor(request: FastifyRequest) {
  // v2 这一层负责“身份、发布、审核、治理”的权限门禁。
  // 路由只做参数整理和调用编排，真正的状态流转都下沉到 repository。
  const userId = await resolveCurrentUserId(request)
  await ensureUserRecord(userId)
  const actor = await getActorBootstrap(userId)

  if (!actor) {
    throw new AppError('NOT_FOUND', '当前用户不存在', 404)
  }

  return actor
}

async function ensureActiveActor(request: FastifyRequest) {
  const actor = await ensureCurrentActor(request)

  if (actor.account.status.key === 'BANNED') {
    throw new AppError('FORBIDDEN', '账号已被封禁，请联系管理员', 403, {
      bannedAt: actor.account.bannedAt,
      banReason: actor.account.banReason,
    })
  }

  return actor
}

async function ensureAdminActor(request: FastifyRequest) {
  const actor = await ensureActiveActor(request)

  if (actor.role.key !== 'ADMIN') {
    throw new AppError('FORBIDDEN', '只有管理员可以访问这个接口', 403)
  }

  return actor
}

async function ensurePublisherActor(request: FastifyRequest) {
  const actor = await ensureActiveActor(request)

  if (!actor.permissions.includes('publisher:manage')) {
    throw new AppError('FORBIDDEN', '只有认证发布方可以访问这个接口', 403)
  }

  return actor
}

export function registerV2Routes(app: FastifyInstance) {
  app.post('/api/v2/auth/wechat/login', async (request, reply) => {
    const result = await performWechatLogin(request.body)
    reply.header('Cache-Control', 'no-store')
    return sendSuccess(request, reply, result)
  })

  app.post('/api/v2/auth/refresh', async (request, reply) => {
    const result = await performWechatRefresh(request.body)
    reply.header('Cache-Control', 'no-store')
    return sendSuccess(request, reply, result)
  })

  app.post('/api/v2/auth/logout', async (request, reply) => {
    const payload = request.body && typeof request.body === 'object' ? (request.body as Record<string, unknown>) : undefined
    const refreshToken = readOptionalString(payload?.refreshToken)

    // 退出优先看 body 里的 refreshToken。
    // 这样即使 access token 已经过期或被客户端自动带上了无效 Bearer，也能直接回收 session。
    const result = refreshToken
      ? await performWechatLogout(null, request.body)
      : await performWechatLogout(await resolveCurrentAuthContext(request), request.body)

    reply.header('Cache-Control', 'no-store')
    return sendSuccess(request, reply, result)
  })

  app.get('/api/v2/me', async (request, reply) => {
    const actor = await ensureCurrentActor(request)
    return sendSuccess(request, reply, actor)
  })

  app.get('/api/v2/me/permissions', async (request, reply) => {
    const actor = await ensureCurrentActor(request)
    return sendSuccess(request, reply, {
      role: actor.role,
      account: actor.account,
      permissions: actor.permissions,
    })
  })

  app.get('/api/v2/identity-applications/me', async (request, reply) => {
    const userId = await resolveCurrentUserId(request)
    await ensureUserRecord(userId)
    const items = await listIdentityApplicationsByUserId(userId)
    return sendSuccess(request, reply, {
      items,
      latest: items[0] ?? null,
    })
  })

  app.post('/api/v2/identity-applications', async (request, reply) => {
    const actor = await ensureActiveActor(request)
    const payload = request.body as Record<string, unknown> | undefined

    if (!payload) {
      throw new AppError('VALIDATION_ERROR', '申请信息不能为空', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await createIdentityApplication(
      actor.id,
      {
        institutionName: readString(payload.institutionName, 'institutionName'),
        identityType: readString(payload.identityType, 'identityType'),
        credentialType: readString(payload.credentialType, 'credentialType'),
        credentialValue: readString(payload.credentialValue, 'credentialValue'),
        attachments: readStringArray(payload.attachments, 'attachments'),
      },
      traceId,
    )

    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/publisher-applications/me', async (request, reply) => {
    const userId = await resolveCurrentUserId(request)
    await ensureUserRecord(userId)
    const items = await listPublisherApplicationsByUserId(userId)
    return sendSuccess(request, reply, {
      items,
      latest: items[0] ?? null,
    })
  })

  app.post('/api/v2/publisher-applications', async (request, reply) => {
    const actor = await ensureActiveActor(request)
    const payload = request.body as Record<string, unknown> | undefined

    if (!payload) {
      throw new AppError('VALIDATION_ERROR', '申请信息不能为空', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await createPublisherApplication(
      actor.id,
      {
        subjectType: readString(payload.subjectType, 'subjectType'),
        subjectName: readString(payload.subjectName, 'subjectName'),
        organizationName: readString(payload.organizationName, 'organizationName'),
        materials: readStringArray(payload.materials, 'materials'),
        publishQuota: readPublishQuota(payload.publishQuota),
      },
      traceId,
    )

    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/publisher/activities', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const query = request.query as { status?: string; workflowStatus?: string } | undefined
    const workflowStatus = readWorkflowStatus(query?.workflowStatus ?? query?.status)
    const items = await listPublisherActivitiesByUserId(actor.id, actor.role.key, workflowStatus)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.post('/api/v2/publisher/activities', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const input = readPublisherActivityInput(request.body)
    const traceId = ensureTraceId(request)
    const record = await createPublisherActivity(actor.id, input, traceId)
    return sendSuccess(request, reply, record)
  })

  app.put('/api/v2/publisher/activities/:activityId', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const input = readPublisherActivityInput(request.body)
    const traceId = ensureTraceId(request)
    const record = await updatePublisherActivity(actor.id, actor.role.key, params.activityId, input, traceId)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/publisher/activities/:activityId/submit', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await submitPublisherActivity(actor.id, actor.role.key, params.activityId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/publisher/activities/:activityId/take-down', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await takeDownPublisherActivity(actor.id, actor.role.key, params.activityId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/publisher/activities/:activityId/restore', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await restorePublisherActivity(actor.id, actor.role.key, params.activityId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/publisher/activities/:activityId/delete', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await deletePublisherActivity(actor.id, actor.role.key, params.activityId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/publisher/activities/:activityId/signups', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const items = await listActivitySignupsByActivityId(actor.id, actor.role.key, params.activityId)
    return sendSuccess(request, reply, items)
  })

  app.get('/api/v2/publisher/activities/:activityId/check-ins', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const items = await listCheckInRecordsByActivityId(actor.id, actor.role.key, params.activityId)
    return sendSuccess(request, reply, items)
  })

  app.post('/api/v2/publisher/activities/:activityId/check-in', async (request, reply) => {
    const actor = await ensurePublisherActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const payload = request.body as Record<string, unknown> | undefined

    if (!payload) {
      throw new AppError('VALIDATION_ERROR', '核销信息不能为空', 400)
    }

    const signupId = readString(payload.signupId, 'signupId')
    const source = typeof payload.source === 'string' && payload.source.trim().length > 0 ? payload.source.trim() : undefined
    const traceId = ensureTraceId(request)
    const record = await recordActivityCheckIn(
      actor.id,
      actor.role.key,
      params.activityId,
      signupId,
      traceId,
      source,
    )

    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/admin/identity-applications', async (request, reply) => {
    await ensureAdminActor(request)
    const query = request.query as { status?: string } | undefined
    const status = readStatusQuery(query?.status)
    const items = await listIdentityApplicationsForReview(status as ApplicationStatus | undefined)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.post('/api/v2/admin/identity-applications/:id/review', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { id?: string }
    const decision = readDecision(request.body)

    if (!params.id) {
      throw new AppError('VALIDATION_ERROR', '缺少申请 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await reviewIdentityApplication(
      actor.id,
      params.id,
      decision.decision,
      traceId,
      decision.rejectReason,
    )

    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/admin/publisher-applications', async (request, reply) => {
    await ensureAdminActor(request)
    const query = request.query as { status?: string } | undefined
    const status = readStatusQuery(query?.status)
    const items = await listPublisherApplicationsForReview(status as ApplicationStatus | undefined)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.post('/api/v2/admin/publisher-applications/:id/review', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { id?: string }
    const decision = readDecision(request.body)

    if (!params.id) {
      throw new AppError('VALIDATION_ERROR', '缺少申请 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await reviewPublisherApplication(
      actor.id,
      params.id,
      decision.decision,
      traceId,
      decision.rejectReason,
    )

    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/admin/review-queue', async (request, reply) => {
    await ensureAdminActor(request)
    const queue = await listReviewQueue()
    return sendSuccess(request, reply, queue)
  })

  app.get('/api/v2/admin/activities', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const query = request.query as { status?: string; workflowStatus?: string } | undefined
    const workflowStatus = readWorkflowStatus(query?.workflowStatus ?? query?.status)
    const items = await listPublisherActivitiesByUserId(actor.id, actor.role.key, workflowStatus)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.post('/api/v2/admin/seed-imports', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const inputs = readManualActivityInputs(request.body, 'seed')
    const traceId = ensureTraceId(request)
    const items = await createManualActivities(actor.id, inputs, traceId)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.post('/api/v2/admin/manual-activities', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const inputs = readManualActivityInputs(request.body, 'manual')
    const traceId = ensureTraceId(request)
    const items = await createManualActivities(actor.id, inputs, traceId)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.get('/api/v2/admin/manual-activities', async (request, reply) => {
    await ensureAdminActor(request)
    const query = request.query as { source?: string; workflowStatus?: string; status?: string } | undefined
    const workflowStatus = readWorkflowStatus(query?.workflowStatus ?? query?.status)
    const source = readOptionalString(query?.source)
    const items = await listManualActivities({
      source,
      workflowStatus,
    })

    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.get('/api/v2/admin/activity-reviews', async (request, reply) => {
    await ensureAdminActor(request)
    const query = request.query as { status?: string } | undefined
    const status = query?.status ? readStatusQuery(query.status) : undefined
    const items = await listActivityReviewsForReview(status as ReviewStatus | undefined)
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })

  app.post('/api/v2/admin/activity-reviews/:id/review', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { id?: string }
    const decision = readDecision(request.body)

    if (!params.id) {
      throw new AppError('VALIDATION_ERROR', '缺少审核记录 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await reviewActivityReview(
      actor.id,
      params.id,
      decision.decision,
      traceId,
      decision.rejectReason,
    )

    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/admin/activities/:activityId/take-down', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await takeDownPublisherActivity(actor.id, actor.role.key, params.activityId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/admin/activities/:activityId/delete', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少活动 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await deletePublisherActivity(actor.id, actor.role.key, params.activityId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/admin/users/:userId/ban', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { userId?: string }

    if (!params.userId) {
      throw new AppError('VALIDATION_ERROR', '缺少用户 id', 400)
    }

    const reason = readBanReason(request.body)
    const traceId = ensureTraceId(request)
    const record = await banUser(actor.id, params.userId, traceId, reason)
    return sendSuccess(request, reply, record)
  })

  app.post('/api/v2/admin/users/:userId/unban', async (request, reply) => {
    const actor = await ensureAdminActor(request)
    const params = request.params as { userId?: string }

    if (!params.userId) {
      throw new AppError('VALIDATION_ERROR', '缺少用户 id', 400)
    }

    const traceId = ensureTraceId(request)
    const record = await unbanUser(actor.id, params.userId, traceId)
    return sendSuccess(request, reply, record)
  })

  app.get('/api/v2/admin/audit-logs', async (request, reply) => {
    await ensureAdminActor(request)
    const query = request.query as { limit?: string } | undefined
    const items = await listAuditLogs(readLimit(query?.limit))
    return sendSuccess(request, reply, {
      items,
      total: items.length,
    })
  })
}
