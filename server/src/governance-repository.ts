import {
  ApplicationStatus,
  AuditActionType,
  AuditTargetType,
  Prisma,
  ReviewStatus,
  ActivityWorkflowStatus,
  UserAccountStatus,
  UserRole,
} from '@prisma/client'
import { AppError } from './errors.js'
import { prisma } from './prisma.js'

export interface RoleMeta {
  key: UserRole
  label: string
}

export interface StatusMeta<T extends string> {
  key: T | 'NONE'
  label: string
}

export interface ProfileSnapshot {
  nickname: string
  city: string
  tagline: string
  avatarText: string
}

export interface AccountSnapshot {
  status: StatusMeta<UserAccountStatus>
  bannedAt: string | null
  bannedBy: string | null
  banReason: string | null
}

export interface IdentityApplicationSnapshot {
  id: string
  status: StatusMeta<ApplicationStatus>
  institutionName: string
  identityType: string
  credentialType: string
  credentialValue: string
  attachments: string[]
  reviewedAt: string | null
  rejectReason: string | null
  submittedAt: string
  updatedAt: string
}

export interface PublisherApplicationSnapshot {
  id: string
  status: StatusMeta<ApplicationStatus>
  subjectType: string
  subjectName: string
  organizationName: string
  materials: string[]
  publishQuota: number
  reviewedAt: string | null
  rejectReason: string | null
  submittedAt: string
  updatedAt: string
}

export interface PublisherActivitySnapshot {
  id: string
  status: StatusMeta<'OPENING' | 'UPCOMING' | 'LIMITED'>
  workflowStatus: StatusMeta<ActivityWorkflowStatus>
  reviewStatus: StatusMeta<ReviewStatus>
  title: string
  summary: string
  organizerName: string
  district: string
  locationName: string
  latitude: number
  longitude: number
  distanceKm: number
  startLabel: string
  signupCount: number
  accentColor: string | null
  feeText: string | null
  seatsTotal: number | null
  seatsLeft: number | null
  hostNote: string | null
  highlights: string[]
  agendaItems: string[]
  tags: string[]
  schedules: Array<{
    id: string
    displayLabel: string
    startAt: string
  }>
  publisherUserId: string | null
  publisherApplicationId: string | null
  publishedAt: string | null
  importSource: string | null
  createdAt: string
  updatedAt: string
}

export interface PublisherActivityInput {
  title: string
  summary: string
  organizerName: string
  district: string
  locationName: string
  latitude: number
  longitude: number
  distanceKm: number
  startLabel: string
  status: 'OPENING' | 'UPCOMING' | 'LIMITED'
  accentColor?: string | null
  feeText?: string | null
  seatsTotal?: number | null
  seatsLeft?: number | null
  hostNote?: string | null
  highlights: string[]
  agendaItems: string[]
  tags: string[]
  schedules: Array<{
    displayLabel: string
    startAt: string
  }>
  importSource?: string | null
}

export interface ActorBootstrapSnapshot {
  id: string
  role: RoleMeta
  account: AccountSnapshot
  permissions: string[]
  profile: ProfileSnapshot | null
  identity: {
    status: StatusMeta<ApplicationStatus>
    latestApplication: IdentityApplicationSnapshot | null
  }
  publisher: {
    status: StatusMeta<ApplicationStatus>
    latestApplication: PublisherApplicationSnapshot | null
  }
}

export interface ReviewQueueItem {
  kind: 'IDENTITY_APPLICATION' | 'PUBLISHER_APPLICATION' | 'ACTIVITY_REVIEW'
  id: string
  title: string
  userId: string
  status: StatusMeta<'PENDING' | 'APPROVED' | 'REJECTED'>
  submittedAt: string
}

export interface AuditLogSnapshot {
  id: string
  actorUserId: string
  actorRole: RoleMeta
  actionType: AuditActionType
  targetType: AuditTargetType
  targetId: string
  beforeSnapshot: Prisma.JsonValue | null
  afterSnapshot: Prisma.JsonValue | null
  traceId: string
  createdAt: string
}

const roleLabelMap: Record<UserRole, string> = {
  STUDENT: '学生用户',
  PUBLISHER: '认证发布方',
  ADMIN: '平台管理员',
}

const accountStatusLabelMap: Record<UserAccountStatus, string> = {
  ACTIVE: '正常',
  BANNED: '已封禁',
}

const applicationStatusLabelMap: Record<ApplicationStatus, string> = {
  PENDING: '审核中',
  APPROVED: '已通过',
  REJECTED: '已驳回',
}

const reviewStatusLabelMap: Record<ReviewStatus, string> = {
  PENDING: '审核中',
  APPROVED: '已通过',
  REJECTED: '已驳回',
}

const workflowStatusLabelMap: Record<ActivityWorkflowStatus, string> = {
  DRAFT: '草稿',
  PENDING_REVIEW: '待审核',
  ONLINE: '已上线',
  OFFLINE: '已下架',
  REJECTED: '已驳回',
}

function toRoleMeta(role: UserRole): RoleMeta {
  return {
    key: role,
    label: roleLabelMap[role],
  }
}

function toApplicationStatusMeta(status?: ApplicationStatus | null): StatusMeta<ApplicationStatus> {
  if (!status) {
    return {
      key: 'NONE',
      label: '未提交',
    }
  }

  return {
    key: status,
    label: applicationStatusLabelMap[status],
  }
}

function toAccountStatusMeta(status: UserAccountStatus): StatusMeta<UserAccountStatus> {
  return {
    key: status,
    label: accountStatusLabelMap[status],
  }
}

function toReviewStatusMeta(status: ReviewStatus): StatusMeta<'PENDING' | 'APPROVED' | 'REJECTED'> {
  return {
    key: status,
    label: reviewStatusLabelMap[status],
  }
}

function toWorkflowStatusMeta(
  status: ActivityWorkflowStatus,
): StatusMeta<ActivityWorkflowStatus> {
  return {
    key: status,
    label: workflowStatusLabelMap[status],
  }
}

function toProfileSnapshot(profile: {
  nickname: string
  city: string | null
  tagline: string | null
  avatarText: string | null
}): ProfileSnapshot {
  return {
    nickname: profile.nickname,
    city: profile.city ?? '',
    tagline: profile.tagline ?? '',
    avatarText: profile.avatarText ?? '',
  }
}

function toIdentitySnapshot(record: {
  id: string
  status: ApplicationStatus
  institutionName: string
  identityType: string
  credentialType: string
  credentialValue: string
  attachments: string[]
  reviewedAt: Date | null
  rejectReason: string | null
  submittedAt: Date
  updatedAt: Date
}): IdentityApplicationSnapshot {
  return {
    id: record.id,
    status: toApplicationStatusMeta(record.status),
    institutionName: record.institutionName,
    identityType: record.identityType,
    credentialType: record.credentialType,
    credentialValue: record.credentialValue,
    attachments: record.attachments,
    reviewedAt: record.reviewedAt?.toISOString() ?? null,
    rejectReason: record.rejectReason,
    submittedAt: record.submittedAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

function toPublisherSnapshot(record: {
  id: string
  status: ApplicationStatus
  subjectType: string
  subjectName: string
  organizationName: string
  materials: string[]
  publishQuota: number
  reviewedAt: Date | null
  rejectReason: string | null
  submittedAt: Date
  updatedAt: Date
}): PublisherApplicationSnapshot {
  return {
    id: record.id,
    status: toApplicationStatusMeta(record.status),
    subjectType: record.subjectType,
    subjectName: record.subjectName,
    organizationName: record.organizationName,
    materials: record.materials,
    publishQuota: record.publishQuota,
    reviewedAt: record.reviewedAt?.toISOString() ?? null,
    rejectReason: record.rejectReason,
    submittedAt: record.submittedAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

const activityStatusLabelMap: Record<'OPENING' | 'UPCOMING' | 'LIMITED', string> = {
  OPENING: '报名中',
  UPCOMING: '即将开始',
  LIMITED: '名额紧张',
}

function toActivityStatusMeta(status: 'OPENING' | 'UPCOMING' | 'LIMITED'): StatusMeta<'OPENING' | 'UPCOMING' | 'LIMITED'> {
  return {
    key: status,
    label: activityStatusLabelMap[status],
  }
}

function toPublisherActivitySnapshot(record: {
  id: string
  title: string
  summary: string
  organizerName: string
  district: string
  locationName: string
  latitude: number
  longitude: number
  distanceKm: number
  startLabel: string
  signupCount: number
  status: 'OPENING' | 'UPCOMING' | 'LIMITED'
  workflowStatus: ActivityWorkflowStatus
  reviewStatus: ReviewStatus
  publisherUserId: string | null
  publisherApplicationId: string | null
  publishedAt: Date | null
  importSource: string | null
  accentColor: string | null
  feeText: string | null
  seatsTotal: number | null
  seatsLeft: number | null
  hostNote: string | null
  highlights: string[]
  agendaItems: string[]
  tags: Array<{ tagName: string }>
  schedules: Array<{
    id: string
    displayLabel: string
    startAt: Date
  }>
  createdAt: Date
  updatedAt: Date
}): PublisherActivitySnapshot {
  return {
    id: record.id,
    status: toActivityStatusMeta(record.status),
    workflowStatus: toWorkflowStatusMeta(record.workflowStatus),
    reviewStatus: toReviewStatusMeta(record.reviewStatus),
    title: record.title,
    summary: record.summary,
    organizerName: record.organizerName,
    district: record.district,
    locationName: record.locationName,
    latitude: record.latitude,
    longitude: record.longitude,
    distanceKm: record.distanceKm,
    startLabel: record.startLabel,
    signupCount: record.signupCount,
    accentColor: record.accentColor,
    feeText: record.feeText,
    seatsTotal: record.seatsTotal,
    seatsLeft: record.seatsLeft,
    hostNote: record.hostNote,
    highlights: record.highlights,
    agendaItems: record.agendaItems,
    tags: record.tags.map((item) => item.tagName),
    schedules: record.schedules.map((item) => ({
      id: item.id,
      displayLabel: item.displayLabel,
      startAt: item.startAt.toISOString(),
    })),
    publisherUserId: record.publisherUserId,
    publisherApplicationId: record.publisherApplicationId,
    publishedAt: record.publishedAt?.toISOString() ?? null,
    importSource: record.importSource,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

function activityEditPayloadFromSnapshot(snapshot: PublisherActivitySnapshot) {
  return {
    id: snapshot.id,
    title: snapshot.title,
    summary: snapshot.summary,
    organizerName: snapshot.organizerName,
    district: snapshot.district,
    locationName: snapshot.locationName,
    latitude: snapshot.latitude,
    longitude: snapshot.longitude,
    distanceKm: snapshot.distanceKm,
    startLabel: snapshot.startLabel,
    signupCount: snapshot.signupCount,
    status: snapshot.status.key,
    workflowStatus: snapshot.workflowStatus.key,
    reviewStatus: snapshot.reviewStatus.key,
    publisherUserId: snapshot.publisherUserId,
    publisherApplicationId: snapshot.publisherApplicationId,
    publishedAt: snapshot.publishedAt,
    importSource: snapshot.importSource,
    accentColor: snapshot.accentColor,
    feeText: snapshot.feeText,
    seatsTotal: snapshot.seatsTotal,
    seatsLeft: snapshot.seatsLeft,
    hostNote: snapshot.hostNote,
    highlights: snapshot.highlights,
    agendaItems: snapshot.agendaItems,
    tags: snapshot.tags,
    schedules: snapshot.schedules,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  }
}

function toAuditLogSnapshot(record: {
  id: string
  actorUserId: string
  actorRole: UserRole
  actionType: AuditActionType
  targetType: AuditTargetType
  targetId: string
  beforeSnapshot: Prisma.JsonValue | null
  afterSnapshot: Prisma.JsonValue | null
  traceId: string
  createdAt: Date
}): AuditLogSnapshot {
  return {
    id: record.id,
    actorUserId: record.actorUserId,
    actorRole: toRoleMeta(record.actorRole),
    actionType: record.actionType,
    targetType: record.targetType,
    targetId: record.targetId,
    beforeSnapshot: record.beforeSnapshot,
    afterSnapshot: record.afterSnapshot,
    traceId: record.traceId,
    createdAt: record.createdAt.toISOString(),
  }
}

function toReviewQueueStatusMeta(status: ReviewStatus): StatusMeta<'PENDING' | 'APPROVED' | 'REJECTED'> {
  return toReviewStatusMeta(status)
}

function toJsonSnapshot(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue
}

function toPermissions(
  accountStatus: StatusMeta<UserAccountStatus>,
  role: UserRole,
  identityStatus: StatusMeta<ApplicationStatus>,
  publisherStatus: StatusMeta<ApplicationStatus>,
) {
  // 权限不是单独存一份，而是由账号状态、角色和最近一次申请结果推导出来。
  // 这样 /me 和 /me/permissions 看到的永远是同一套事实，不会出现写死的权限快照。
  if (accountStatus.key === UserAccountStatus.BANNED) {
    return ['account:banned']
  }

  const permissions = new Set([
    'activity:read',
    'signup:create',
    'profile:read',
    'identity:apply',
    'publisher:apply',
    'message-setting:read',
  ])

  if (identityStatus.key === 'APPROVED') {
    permissions.add('identity:verified')
  }

  if (publisherStatus.key === 'APPROVED' || role === UserRole.PUBLISHER || role === UserRole.ADMIN) {
    permissions.add('publisher:manage')
    permissions.add('activity:create')
    permissions.add('activity:update')
    permissions.add('activity:submit')
    permissions.add('activity:delete')
    permissions.add('activity:take-down')
    permissions.add('signup:review')
  }

  if (role === UserRole.ADMIN) {
    permissions.add('admin:review')
    permissions.add('admin:governance')
    permissions.add('audit:read')
  }

  return Array.from(permissions)
}

export async function ensureUserRecord(
  userId: string,
  options?: {
    wechatOpenId?: string | null
    role?: UserRole
  },
) {
  return prisma.user.upsert({
    where: {
      id: userId,
    },
    update: {
      ...(typeof options?.wechatOpenId === 'string' && options.wechatOpenId.trim().length > 0
        ? { wechatOpenId: options.wechatOpenId.trim() }
        : {}),
    },
    create: {
      id: userId,
      wechatOpenId: options?.wechatOpenId?.trim() || undefined,
      role: options?.role ?? UserRole.STUDENT,
    },
  })
}

export async function ensureUserIsNotBanned(userId: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      accountStatus: true,
      bannedAt: true,
      banReason: true,
    },
  })

  if (!user) {
    throw new AppError('NOT_FOUND', '用户不存在', 404)
  }

  if (user.accountStatus === UserAccountStatus.BANNED) {
    throw new AppError('FORBIDDEN', '账号已被封禁，暂时无法执行该操作', 403, {
      bannedAt: user.bannedAt?.toISOString() ?? null,
      banReason: user.banReason,
    })
  }

  return user
}

async function readActorBootstrap(
  client: typeof prisma | Prisma.TransactionClient,
  userId: string,
): Promise<ActorBootstrapSnapshot | null> {
  const [user, identityApplication, publisherApplication] = await Promise.all([
    client.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        profile: true,
      },
    }),
    client.identityApplication.findFirst({
      where: {
        userId,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    }),
    client.publisherApplication.findFirst({
      where: {
        userId,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    }),
  ])

  if (!user) {
    return null
  }

  const identityStatus = toApplicationStatusMeta(identityApplication?.status ?? null)
  const publisherStatus = toApplicationStatusMeta(publisherApplication?.status ?? null)

  return {
    id: user.id,
    role: toRoleMeta(user.role),
    account: {
      status: toAccountStatusMeta(user.accountStatus),
      bannedAt: user.bannedAt?.toISOString() ?? null,
      bannedBy: user.bannedBy,
      banReason: user.banReason,
    },
    permissions: toPermissions(
      toAccountStatusMeta(user.accountStatus),
      user.role,
      identityStatus,
      publisherStatus,
    ),
    profile: user.profile ? toProfileSnapshot(user.profile) : null,
    identity: {
      status: identityStatus,
      latestApplication: identityApplication ? toIdentitySnapshot(identityApplication) : null,
    },
    publisher: {
      status: publisherStatus,
      latestApplication: publisherApplication ? toPublisherSnapshot(publisherApplication) : null,
    },
  }
}

export async function getActorBootstrap(userId: string): Promise<ActorBootstrapSnapshot | null> {
  return readActorBootstrap(prisma, userId)
}

export async function createIdentityApplication(
  userId: string,
  input: {
    institutionName: string
    identityType: string
    credentialType: string
    credentialValue: string
    attachments: string[]
  },
  traceId: string,
): Promise<IdentityApplicationSnapshot> {
  await ensureUserRecord(userId)
  await ensureUserIsNotBanned(userId)

  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        role: true,
      },
    })

    if (!actor) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    const created = await tx.identityApplication.create({
      data: {
        userId,
        institutionName: input.institutionName,
        identityType: input.identityType,
        credentialType: input.credentialType,
        credentialValue: input.credentialValue,
        attachments: input.attachments,
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId: userId,
        actorRole: actor.role,
        actionType: AuditActionType.IDENTITY_APPLICATION_SUBMITTED,
        targetType: AuditTargetType.IDENTITY_APPLICATION,
        targetId: created.id,
        beforeSnapshot: Prisma.JsonNull,
        afterSnapshot: toJsonSnapshot(created),
        traceId,
      },
    })

    return toIdentitySnapshot(created)
  })
}

export async function listIdentityApplicationsByUserId(userId: string): Promise<IdentityApplicationSnapshot[]> {
  const items = await prisma.identityApplication.findMany({
    where: {
      userId,
    },
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return items.map(toIdentitySnapshot)
}

export async function listIdentityApplicationsForReview(status?: ApplicationStatus) {
  const items = await prisma.identityApplication.findMany({
    where: status
      ? {
          status,
        }
      : undefined,
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return items.map(toIdentitySnapshot)
}

export async function reviewIdentityApplication(
  reviewerUserId: string,
  applicationId: string,
  decision: 'approve' | 'reject',
  traceId: string,
  rejectReason?: string,
): Promise<IdentityApplicationSnapshot> {
  await ensureUserIsNotBanned(reviewerUserId)

  return prisma.$transaction(async (tx) => {
    const reviewer = await tx.user.findUnique({
      where: {
        id: reviewerUserId,
      },
      select: {
        role: true,
      },
    })

    if (!reviewer) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (reviewer.role !== 'ADMIN') {
      throw new AppError('FORBIDDEN', '只有管理员可以审核身份申请', 403)
    }

    const current = await tx.identityApplication.findUnique({
      where: {
        id: applicationId,
      },
    })

    if (!current) {
      throw new AppError('NOT_FOUND', '身份申请不存在', 404)
    }

    if (current.status !== 'PENDING') {
      throw new AppError('VALIDATION_ERROR', '该申请已经处理过了', 409)
    }

    const nextStatus = decision === 'approve' ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED

    if (nextStatus === ApplicationStatus.REJECTED && !rejectReason?.trim()) {
      throw new AppError('VALIDATION_ERROR', '驳回身份申请时需要填写原因', 400, {
        field: 'rejectReason',
      })
    }

    const updated = await tx.identityApplication.update({
      where: {
        id: applicationId,
      },
      data: {
        status: nextStatus,
        reviewedBy: reviewerUserId,
        reviewedAt: new Date(),
        rejectReason: nextStatus === ApplicationStatus.REJECTED ? rejectReason?.trim() ?? null : null,
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId: reviewerUserId,
        actorRole: reviewer.role,
        actionType: AuditActionType.IDENTITY_APPLICATION_REVIEWED,
        targetType: AuditTargetType.IDENTITY_APPLICATION,
        targetId: applicationId,
        beforeSnapshot: toJsonSnapshot(current),
        afterSnapshot: toJsonSnapshot(updated),
        traceId,
      },
    })

    return toIdentitySnapshot(updated)
  })
}

export async function createPublisherApplication(
  userId: string,
  input: {
    subjectType: string
    subjectName: string
    organizationName: string
    materials: string[]
    publishQuota: number
  },
  traceId: string,
): Promise<PublisherApplicationSnapshot> {
  await ensureUserRecord(userId)
  await ensureUserIsNotBanned(userId)

  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        role: true,
      },
    })

    if (!actor) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    const created = await tx.publisherApplication.create({
      data: {
        userId,
        subjectType: input.subjectType,
        subjectName: input.subjectName,
        organizationName: input.organizationName,
        materials: input.materials,
        publishQuota: input.publishQuota,
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId: userId,
        actorRole: actor.role,
        actionType: AuditActionType.PUBLISHER_APPLICATION_SUBMITTED,
        targetType: AuditTargetType.PUBLISHER_APPLICATION,
        targetId: created.id,
        beforeSnapshot: Prisma.JsonNull,
        afterSnapshot: toJsonSnapshot(created),
        traceId,
      },
    })

    return toPublisherSnapshot(created)
  })
}

export async function listPublisherApplicationsByUserId(userId: string): Promise<PublisherApplicationSnapshot[]> {
  const items = await prisma.publisherApplication.findMany({
    where: {
      userId,
    },
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return items.map(toPublisherSnapshot)
}

export async function listPublisherApplicationsForReview(status?: ApplicationStatus) {
  const items = await prisma.publisherApplication.findMany({
    where: status
      ? {
          status,
        }
      : undefined,
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return items.map(toPublisherSnapshot)
}

export async function reviewPublisherApplication(
  reviewerUserId: string,
  applicationId: string,
  decision: 'approve' | 'reject',
  traceId: string,
  rejectReason?: string,
): Promise<PublisherApplicationSnapshot> {
  await ensureUserIsNotBanned(reviewerUserId)

  return prisma.$transaction(async (tx) => {
    const reviewer = await tx.user.findUnique({
      where: {
        id: reviewerUserId,
      },
      select: {
        role: true,
      },
    })

    if (!reviewer) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (reviewer.role !== 'ADMIN') {
      throw new AppError('FORBIDDEN', '只有管理员可以审核发布申请', 403)
    }

    const current = await tx.publisherApplication.findUnique({
      where: {
        id: applicationId,
      },
      include: {
        user: {
          select: {
            role: true,
          },
        },
      },
    })

    if (!current) {
      throw new AppError('NOT_FOUND', '发布申请不存在', 404)
    }

    if (current.status !== 'PENDING') {
      throw new AppError('VALIDATION_ERROR', '该申请已经处理过了', 409)
    }

    const nextStatus = decision === 'approve' ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED

    if (nextStatus === ApplicationStatus.REJECTED && !rejectReason?.trim()) {
      throw new AppError('VALIDATION_ERROR', '驳回发布申请时需要填写原因', 400, {
        field: 'rejectReason',
      })
    }

    const updated = await tx.publisherApplication.update({
      where: {
        id: applicationId,
      },
      data: {
        status: nextStatus,
        reviewedBy: reviewerUserId,
        reviewedAt: new Date(),
        rejectReason: nextStatus === ApplicationStatus.REJECTED ? rejectReason?.trim() ?? null : null,
      },
    })

    if (nextStatus === ApplicationStatus.APPROVED && current.user.role !== UserRole.ADMIN) {
      await tx.user.update({
        where: {
          id: current.userId,
        },
        data: {
          role: UserRole.PUBLISHER,
        },
      })
    }

    await tx.auditLog.create({
      data: {
        actorUserId: reviewerUserId,
        actorRole: reviewer.role,
        actionType: AuditActionType.PUBLISHER_APPLICATION_REVIEWED,
        targetType: AuditTargetType.PUBLISHER_APPLICATION,
        targetId: applicationId,
        beforeSnapshot: toJsonSnapshot(current),
        afterSnapshot: toJsonSnapshot(updated),
        traceId,
      },
    })

    return toPublisherSnapshot(updated)
  })
}

async function findLatestApprovedPublisherApplicationId(
  tx: Prisma.TransactionClient,
  userId: string,
) {
  const latest = await tx.publisherApplication.findFirst({
    where: {
      userId,
      status: ApplicationStatus.APPROVED,
    },
    orderBy: {
      submittedAt: 'desc',
    },
    select: {
      id: true,
    },
  })

  return latest?.id ?? null
}

async function findManagedActivity(
  tx: Prisma.TransactionClient,
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
) {
  const activity = await tx.activity.findUnique({
    where: {
      id: activityId,
    },
    include: {
      tags: {
        orderBy: {
          id: 'asc',
        },
      },
      schedules: {
        orderBy: {
          startAt: 'asc',
        },
      },
    },
  })

  if (!activity) {
    throw new AppError('NOT_FOUND', '活动不存在', 404)
  }

  if (actorRole !== UserRole.ADMIN && activity.publisherUserId !== actorUserId) {
    throw new AppError('FORBIDDEN', '只能管理自己发布的活动', 403)
  }

  return activity
}

function buildActivityWriteData(
  input: PublisherActivityInput,
  options: {
    workflowStatus: ActivityWorkflowStatus
    reviewStatus: ReviewStatus
    publishedAt: Date | null
    publisherUserId?: string
    publisherApplicationId?: string | null
    importSource?: string | null
  },
) {
  return {
    title: input.title,
    summary: input.summary,
    organizerName: input.organizerName,
    district: input.district,
    locationName: input.locationName,
    latitude: input.latitude,
    longitude: input.longitude,
    distanceKm: input.distanceKm,
    startLabel: input.startLabel,
    status: input.status,
    workflowStatus: options.workflowStatus,
    reviewStatus: options.reviewStatus,
    ...(options.publisherUserId ? { publisherUserId: options.publisherUserId } : {}),
    ...(Object.prototype.hasOwnProperty.call(options, 'publisherApplicationId')
      ? { publisherApplicationId: options.publisherApplicationId }
      : {}),
    publishedAt: options.publishedAt,
    ...(Object.prototype.hasOwnProperty.call(options, 'importSource')
      ? { importSource: options.importSource }
      : {}),
    accentColor: input.accentColor ?? null,
    feeText: input.feeText ?? null,
    seatsTotal: input.seatsTotal ?? null,
    seatsLeft: input.seatsLeft ?? null,
    hostNote: input.hostNote ?? null,
    highlights: input.highlights,
    agendaItems: input.agendaItems,
    tags: {
      create: input.tags.map((tagName) => ({
        tagName,
      })),
    },
    schedules: {
      create: input.schedules.map((schedule) => ({
        displayLabel: schedule.displayLabel,
        startAt: new Date(schedule.startAt),
      })),
    },
  }
}

function buildActivityRelationReplaceData(input: PublisherActivityInput) {
  return {
    tags: {
      deleteMany: {},
      create: input.tags.map((tagName) => ({
        tagName,
      })),
    },
    schedules: {
      deleteMany: {},
      create: input.schedules.map((schedule) => ({
        displayLabel: schedule.displayLabel,
        startAt: new Date(schedule.startAt),
      })),
    },
  }
}

function toActivityAuditPayload(activity: Awaited<ReturnType<typeof findManagedActivity>>) {
  return activityEditPayloadFromSnapshot(toPublisherActivitySnapshot(activity))
}

async function upsertPendingActivityReview(
  tx: Prisma.TransactionClient,
  activityId: string,
  publisherUserId: string,
  payload: Prisma.InputJsonValue,
) {
  const existingPending = await tx.activityReview.findFirst({
    where: {
      activityId,
      status: ReviewStatus.PENDING,
    },
    orderBy: {
      submittedAt: 'desc',
    },
  })

  if (existingPending) {
    const updated = await tx.activityReview.update({
      where: {
        id: existingPending.id,
      },
      data: {
        publisherUserId,
        reviewType: 'PUBLISH_SUBMISSION',
        payload,
        submittedAt: new Date(),
      },
    })

    return updated
  }

  const created = await tx.activityReview.create({
    data: {
      activityId,
      publisherUserId,
      reviewType: 'PUBLISH_SUBMISSION',
      payload,
    },
  })

  return created
}

export async function listPublisherActivitiesByUserId(
  userId: string,
  actorRole: UserRole,
  workflowStatus?: ActivityWorkflowStatus,
): Promise<PublisherActivitySnapshot[]> {
  const where = {
    ...(actorRole === UserRole.ADMIN ? {} : { publisherUserId: userId }),
    ...(workflowStatus ? { workflowStatus } : {}),
  }

  const items = await prisma.activity.findMany({
    where,
    include: {
      tags: {
        orderBy: {
          id: 'asc',
        },
      },
      schedules: {
        orderBy: {
          startAt: 'asc',
        },
      },
    },
    orderBy: [
      {
        updatedAt: 'desc',
      },
      {
        id: 'desc',
      },
    ],
  })

  return items.map(toPublisherActivitySnapshot)
}

export async function listManualActivities(options?: {
  source?: string
  workflowStatus?: ActivityWorkflowStatus
}): Promise<PublisherActivitySnapshot[]> {
  const where: Prisma.ActivityWhereInput = {
    importSource: options?.source
      ? options.source
      : {
          not: null,
        },
    ...(options?.workflowStatus ? { workflowStatus: options.workflowStatus } : {}),
  }

  const items = await prisma.activity.findMany({
    where,
    include: {
      tags: {
        orderBy: {
          id: 'asc',
        },
      },
      schedules: {
        orderBy: {
          startAt: 'asc',
        },
      },
    },
    orderBy: [
      {
        updatedAt: 'desc',
      },
      {
        id: 'desc',
      },
    ],
  })

  return items.map(toPublisherActivitySnapshot)
}

export async function createPublisherActivity(
  actorUserId: string,
  input: PublisherActivityInput,
  traceId: string,
): Promise<PublisherActivitySnapshot> {
  await ensureUserRecord(actorUserId)
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: {
        id: actorUserId,
      },
      select: {
        role: true,
      },
    })

    if (!actor) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    const publisherApplicationId =
      actor.role === UserRole.ADMIN ? null : await findLatestApprovedPublisherApplicationId(tx, actorUserId)

    const created = await tx.activity.create({
      data: buildActivityWriteData(input, {
        workflowStatus: ActivityWorkflowStatus.DRAFT,
        reviewStatus: ReviewStatus.PENDING,
        publishedAt: null,
        publisherUserId: actorUserId,
        publisherApplicationId,
        importSource: null,
      }),
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
        schedules: {
          orderBy: {
            startAt: 'asc',
          },
        },
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole: actor.role,
        actionType: AuditActionType.ACTIVITY_CREATED,
        targetType: AuditTargetType.ACTIVITY,
        targetId: created.id,
        beforeSnapshot: Prisma.JsonNull,
        afterSnapshot: toJsonSnapshot(toActivityAuditPayload(created)),
        traceId,
      },
    })

    return toPublisherActivitySnapshot(created)
  })
}

export async function createManualActivities(
  actorUserId: string,
  inputs: PublisherActivityInput[],
  traceId: string,
): Promise<PublisherActivitySnapshot[]> {
  await ensureUserRecord(actorUserId)
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: {
        id: actorUserId,
      },
      select: {
        role: true,
      },
    })

    if (!actor) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (actor.role !== UserRole.ADMIN) {
      throw new AppError('FORBIDDEN', '只有管理员可以执行冷启动导入', 403)
    }

    const now = new Date()
    const items: PublisherActivitySnapshot[] = []

    for (const input of inputs) {
      const importSource = input.importSource?.trim() || 'manual'
      const created = await tx.activity.create({
        data: buildActivityWriteData(input, {
          workflowStatus: ActivityWorkflowStatus.ONLINE,
          reviewStatus: ReviewStatus.APPROVED,
          publishedAt: now,
          publisherUserId: actorUserId,
          publisherApplicationId: null,
          importSource,
        }),
        include: {
          tags: {
            orderBy: {
              id: 'asc',
            },
          },
          schedules: {
            orderBy: {
              startAt: 'asc',
            },
          },
        },
      })

      await tx.auditLog.create({
        data: {
          actorUserId,
          actorRole: actor.role,
          actionType: AuditActionType.ACTIVITY_CREATED,
          targetType: AuditTargetType.ACTIVITY,
          targetId: created.id,
          beforeSnapshot: Prisma.JsonNull,
          afterSnapshot: toJsonSnapshot(toActivityAuditPayload(created)),
          traceId,
        },
      })

      items.push(toPublisherActivitySnapshot(created))
    }

    return items
  })
}

export async function updatePublisherActivity(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
  input: PublisherActivityInput,
  traceId: string,
): Promise<PublisherActivitySnapshot> {
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const current = await findManagedActivity(tx, actorUserId, actorRole, activityId)

    const nextWorkflowStatus =
      current.workflowStatus === ActivityWorkflowStatus.PENDING_REVIEW
        ? ActivityWorkflowStatus.PENDING_REVIEW
        : ActivityWorkflowStatus.DRAFT

    const updated = await tx.activity.update({
      where: {
        id: activityId,
      },
      data: {
        ...buildActivityWriteData(input, {
          workflowStatus: nextWorkflowStatus,
          reviewStatus: ReviewStatus.PENDING,
          publishedAt: current.publishedAt,
          importSource: current.importSource,
        }),
        ...(current.workflowStatus === ActivityWorkflowStatus.PENDING_REVIEW
          ? {}
          : {
              publisherUserId: current.publisherUserId,
              publisherApplicationId: current.publisherApplicationId,
            }),
        ...buildActivityRelationReplaceData(input),
      },
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
        schedules: {
          orderBy: {
            startAt: 'asc',
          },
        },
      },
    })

    const pendingReview = await tx.activityReview.findFirst({
      where: {
        activityId,
        status: ReviewStatus.PENDING,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    })

    if (pendingReview) {
      await tx.activityReview.update({
        where: {
          id: pendingReview.id,
        },
        data: {
          payload: toJsonSnapshot(toActivityAuditPayload(updated)),
          submittedAt: new Date(),
        },
      })
    }

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole,
        actionType: AuditActionType.ACTIVITY_UPDATED,
        targetType: AuditTargetType.ACTIVITY,
        targetId: activityId,
        beforeSnapshot: toJsonSnapshot(toActivityAuditPayload(current)),
        afterSnapshot: toJsonSnapshot(toActivityAuditPayload(updated)),
        traceId,
      },
    })

    return toPublisherActivitySnapshot(updated)
  })
}

export async function submitPublisherActivity(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
  traceId: string,
): Promise<PublisherActivitySnapshot> {
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const current = await findManagedActivity(tx, actorUserId, actorRole, activityId)

    if (current.workflowStatus === ActivityWorkflowStatus.ONLINE) {
      throw new AppError('VALIDATION_ERROR', '已上线活动请先编辑为草稿后再提交', 409)
    }

    const snapshotBefore = toActivityAuditPayload(current)

    const updated = await tx.activity.update({
      where: {
        id: activityId,
      },
      data: {
        workflowStatus: ActivityWorkflowStatus.PENDING_REVIEW,
        reviewStatus: ReviewStatus.PENDING,
      },
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
        schedules: {
          orderBy: {
            startAt: 'asc',
          },
        },
      },
    })

    const reviewPayload = toJsonSnapshot(toActivityAuditPayload(updated))
    const review = await upsertPendingActivityReview(tx, activityId, actorUserId, reviewPayload)

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole,
        actionType: AuditActionType.ACTIVITY_REVIEW_SUBMITTED,
        targetType: AuditTargetType.ACTIVITY_REVIEW,
        targetId: review.id,
        beforeSnapshot: toJsonSnapshot(snapshotBefore),
        afterSnapshot: reviewPayload,
        traceId,
      },
    })

    return toPublisherActivitySnapshot(updated)
  })
}

export async function takeDownPublisherActivity(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
  traceId: string,
): Promise<PublisherActivitySnapshot> {
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const current = await findManagedActivity(tx, actorUserId, actorRole, activityId)

    if (current.workflowStatus !== ActivityWorkflowStatus.ONLINE) {
      throw new AppError('VALIDATION_ERROR', '只有已上线活动可以下架', 409)
    }

    const updated = await tx.activity.update({
      where: {
        id: activityId,
      },
      data: {
        workflowStatus: ActivityWorkflowStatus.OFFLINE,
        reviewStatus: ReviewStatus.APPROVED,
      },
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
        schedules: {
          orderBy: {
            startAt: 'asc',
          },
        },
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole,
        actionType: AuditActionType.ACTIVITY_TAKEN_DOWN,
        targetType: AuditTargetType.ACTIVITY,
        targetId: activityId,
        beforeSnapshot: toJsonSnapshot(toActivityAuditPayload(current)),
        afterSnapshot: toJsonSnapshot(toActivityAuditPayload(updated)),
        traceId,
      },
    })

    return toPublisherActivitySnapshot(updated)
  })
}

export async function restorePublisherActivity(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
  traceId: string,
): Promise<PublisherActivitySnapshot> {
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const current = await findManagedActivity(tx, actorUserId, actorRole, activityId)

    if (current.workflowStatus !== ActivityWorkflowStatus.OFFLINE) {
      throw new AppError('VALIDATION_ERROR', '只有已下架活动可以恢复为草稿', 409)
    }

    const updated = await tx.activity.update({
      where: {
        id: activityId,
      },
      data: {
        workflowStatus: ActivityWorkflowStatus.DRAFT,
        reviewStatus: ReviewStatus.PENDING,
      },
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
        schedules: {
          orderBy: {
            startAt: 'asc',
          },
        },
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole,
        actionType: AuditActionType.ACTIVITY_RESTORED,
        targetType: AuditTargetType.ACTIVITY,
        targetId: activityId,
        beforeSnapshot: toJsonSnapshot(toActivityAuditPayload(current)),
        afterSnapshot: toJsonSnapshot(toActivityAuditPayload(updated)),
        traceId,
      },
    })

    return toPublisherActivitySnapshot(updated)
  })
}

export async function deletePublisherActivity(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
  traceId: string,
): Promise<PublisherActivitySnapshot> {
  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const current = await findManagedActivity(tx, actorUserId, actorRole, activityId)

    if (current.workflowStatus === ActivityWorkflowStatus.ONLINE) {
      throw new AppError('VALIDATION_ERROR', '已上线活动请先下架后再删除', 409)
    }

    if (current.signupCount > 0) {
      throw new AppError('VALIDATION_ERROR', '已有报名记录的活动不能删除', 409)
    }

    await tx.activity.delete({
      where: {
        id: activityId,
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole,
        actionType: AuditActionType.ACTIVITY_DELETED,
        targetType: AuditTargetType.ACTIVITY,
        targetId: activityId,
        beforeSnapshot: toJsonSnapshot(toActivityAuditPayload(current)),
        afterSnapshot: toJsonSnapshot({
          deleted: true,
          activity: toActivityAuditPayload(current),
        }),
        traceId,
      },
    })

    return toPublisherActivitySnapshot(current)
  })
}

export async function banUser(
  actorUserId: string,
  targetUserId: string,
  traceId: string,
  reason: string,
) {
  const normalizedReason = reason.trim()

  if (!normalizedReason) {
    throw new AppError('VALIDATION_ERROR', '封禁原因不能为空', 400, {
      field: 'reason',
    })
  }

  if (actorUserId === targetUserId) {
    throw new AppError('FORBIDDEN', '不能封禁自己', 403)
  }

  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: {
        id: actorUserId,
      },
      select: {
        role: true,
        accountStatus: true,
      },
    })

    if (!actor) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (actor.role !== UserRole.ADMIN) {
      throw new AppError('FORBIDDEN', '只有管理员可以封禁用户', 403)
    }

    if (actor.accountStatus === UserAccountStatus.BANNED) {
      throw new AppError('FORBIDDEN', '账号已被封禁，暂时无法执行该操作', 403)
    }

    const current = await tx.user.findUnique({
      where: {
        id: targetUserId,
      },
    })

    if (!current) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (current.accountStatus === UserAccountStatus.BANNED) {
      throw new AppError('VALIDATION_ERROR', '该用户已经处于封禁状态', 409)
    }

    const updated = await tx.user.update({
      where: {
        id: targetUserId,
      },
      data: {
        accountStatus: UserAccountStatus.BANNED,
        bannedAt: new Date(),
        bannedBy: actorUserId,
        banReason: normalizedReason,
      },
    })

    await tx.authSession.updateMany({
      where: {
        userId: targetUserId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
        revokedReason: 'user_banned',
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole: actor.role,
        actionType: AuditActionType.USER_BANNED,
        targetType: AuditTargetType.USER,
        targetId: targetUserId,
        beforeSnapshot: toJsonSnapshot(current),
        afterSnapshot: toJsonSnapshot(updated),
        traceId,
      },
    })

    const snapshot = await readActorBootstrap(tx, targetUserId)

    if (!snapshot) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    return snapshot
  })
}

export async function unbanUser(
  actorUserId: string,
  targetUserId: string,
  traceId: string,
) {
  if (actorUserId === targetUserId) {
    throw new AppError('FORBIDDEN', '不能自行解封自己', 403)
  }

  await ensureUserIsNotBanned(actorUserId)

  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({
      where: {
        id: actorUserId,
      },
      select: {
        role: true,
        accountStatus: true,
      },
    })

    if (!actor) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (actor.role !== UserRole.ADMIN) {
      throw new AppError('FORBIDDEN', '只有管理员可以解除封禁', 403)
    }

    if (actor.accountStatus === UserAccountStatus.BANNED) {
      throw new AppError('FORBIDDEN', '账号已被封禁，暂时无法执行该操作', 403)
    }

    const current = await tx.user.findUnique({
      where: {
        id: targetUserId,
      },
    })

    if (!current) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (current.accountStatus !== UserAccountStatus.BANNED) {
      throw new AppError('VALIDATION_ERROR', '该用户当前并未处于封禁状态', 409)
    }

    const updated = await tx.user.update({
      where: {
        id: targetUserId,
      },
      data: {
        accountStatus: UserAccountStatus.ACTIVE,
        bannedAt: null,
        bannedBy: null,
        banReason: null,
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole: actor.role,
        actionType: AuditActionType.USER_UNBANNED,
        targetType: AuditTargetType.USER,
        targetId: targetUserId,
        beforeSnapshot: toJsonSnapshot(current),
        afterSnapshot: toJsonSnapshot(updated),
        traceId,
      },
    })

    const snapshot = await readActorBootstrap(tx, targetUserId)

    if (!snapshot) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    return snapshot
  })
}

export async function listActivityReviewsForReview(status?: ReviewStatus) {
  const items = await prisma.activityReview.findMany({
    where: status
      ? {
          status,
        }
      : undefined,
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return items.map((item) => ({
    id: item.id,
    activityId: item.activityId,
    publisherUserId: item.publisherUserId,
    reviewType: item.reviewType,
    status: toReviewStatusMeta(item.status),
    payload: item.payload,
    reviewedBy: item.reviewedBy,
    reviewedAt: item.reviewedAt?.toISOString() ?? null,
    rejectReason: item.rejectReason,
    submittedAt: item.submittedAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }))
}

export async function reviewActivityReview(
  reviewerUserId: string,
  reviewId: string,
  decision: 'approve' | 'reject',
  traceId: string,
  rejectReason?: string,
) {
  await ensureUserIsNotBanned(reviewerUserId)

  return prisma.$transaction(async (tx) => {
    const reviewer = await tx.user.findUnique({
      where: {
        id: reviewerUserId,
      },
      select: {
        role: true,
      },
    })

    if (!reviewer) {
      throw new AppError('NOT_FOUND', '用户不存在', 404)
    }

    if (reviewer.role !== 'ADMIN') {
      throw new AppError('FORBIDDEN', '只有管理员可以审核活动', 403)
    }

    const current = await tx.activityReview.findUnique({
      where: {
        id: reviewId,
      },
      include: {
        activity: {
          include: {
            tags: {
              orderBy: {
                id: 'asc',
              },
            },
            schedules: {
              orderBy: {
                startAt: 'asc',
              },
            },
          },
        },
      },
    })

    if (!current) {
      throw new AppError('NOT_FOUND', '活动审核记录不存在', 404)
    }

    if (current.status !== ReviewStatus.PENDING) {
      throw new AppError('VALIDATION_ERROR', '该活动审核记录已经处理过了', 409)
    }

    const nextStatus = decision === 'approve' ? ReviewStatus.APPROVED : ReviewStatus.REJECTED

    if (nextStatus === ReviewStatus.REJECTED && !rejectReason?.trim()) {
      throw new AppError('VALIDATION_ERROR', '驳回活动审核时需要填写原因', 400, {
        field: 'rejectReason',
      })
    }

    const updated = await tx.activityReview.update({
      where: {
        id: reviewId,
      },
      data: {
        status: nextStatus,
        reviewedBy: reviewerUserId,
        reviewedAt: new Date(),
        rejectReason: nextStatus === ReviewStatus.REJECTED ? rejectReason?.trim() ?? null : null,
      },
    })

    const updatedActivity = await tx.activity.update({
      where: {
        id: current.activityId,
      },
      data: {
        reviewStatus: nextStatus,
        workflowStatus:
          nextStatus === ReviewStatus.APPROVED
            ? ActivityWorkflowStatus.ONLINE
            : ActivityWorkflowStatus.REJECTED,
        publishedAt: nextStatus === ReviewStatus.APPROVED ? new Date() : current.activity.publishedAt,
      },
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
        schedules: {
          orderBy: {
            startAt: 'asc',
          },
        },
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId: reviewerUserId,
        actorRole: reviewer.role,
        actionType: AuditActionType.ACTIVITY_REVIEW_REVIEWED,
        targetType: AuditTargetType.ACTIVITY_REVIEW,
        targetId: reviewId,
        beforeSnapshot: toJsonSnapshot({
          review: current,
          activity: toActivityAuditPayload(current.activity),
        }),
        afterSnapshot: toJsonSnapshot({
          review: updated,
          activity: toActivityAuditPayload(updatedActivity),
        }),
        traceId,
      },
    })

    return {
      id: updated.id,
      status: toReviewStatusMeta(updated.status),
      activityId: updated.activityId,
      publisherUserId: updated.publisherUserId,
      reviewType: updated.reviewType,
      reviewedAt: updated.reviewedAt?.toISOString() ?? null,
      rejectReason: updated.rejectReason,
      submittedAt: updated.submittedAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    }
  })
}

export async function listReviewQueue() {
  const [identityApplications, publisherApplications, activityReviews] = await Promise.all([
    prisma.identityApplication.findMany({
      where: {
        status: ApplicationStatus.PENDING,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    }),
    prisma.publisherApplication.findMany({
      where: {
        status: ApplicationStatus.PENDING,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    }),
    prisma.activityReview.findMany({
      where: {
        status: ReviewStatus.PENDING,
      },
      orderBy: {
        submittedAt: 'desc',
      },
    }),
  ])

  const items: ReviewQueueItem[] = [
    ...identityApplications.map((item) => ({
      kind: 'IDENTITY_APPLICATION' as const,
      id: item.id,
      title: item.institutionName,
      userId: item.userId,
      status: toReviewQueueStatusMeta(ReviewStatus.PENDING),
      submittedAt: item.submittedAt.toISOString(),
    })),
    ...publisherApplications.map((item) => ({
      kind: 'PUBLISHER_APPLICATION' as const,
      id: item.id,
      title: item.organizationName,
      userId: item.userId,
      status: toReviewQueueStatusMeta(ReviewStatus.PENDING),
      submittedAt: item.submittedAt.toISOString(),
    })),
    ...activityReviews.map((item) => ({
      kind: 'ACTIVITY_REVIEW' as const,
      id: item.id,
      title: typeof item.payload === 'object' && item.payload && 'title' in item.payload ? String((item.payload as { title?: unknown }).title ?? item.activityId) : item.activityId,
      userId: item.publisherUserId,
      status: toReviewQueueStatusMeta(ReviewStatus.PENDING),
      submittedAt: item.submittedAt.toISOString(),
    })),
  ]

  return {
    items: items.sort((left, right) => {
      return new Date(right.submittedAt).getTime() - new Date(left.submittedAt).getTime()
    }),
    total: items.length,
  }
}

export async function listAuditLogs(limit = 50): Promise<AuditLogSnapshot[]> {
  const size = Math.max(1, Math.min(100, Math.floor(limit)))

  const items = await prisma.auditLog.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    take: size,
  })

  return items.map(toAuditLogSnapshot)
}
