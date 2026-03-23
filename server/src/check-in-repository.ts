import { AuditActionType, AuditTargetType, Prisma, SignupStatus, UserRole } from '@prisma/client'
import { AppError } from './errors.js'
import { prisma } from './prisma.js'
import { ensureUserIsNotBanned } from './governance-repository.js'
import type { StatusMeta } from './governance-repository.js'

export interface CheckInRecordSnapshot {
  id: string
  activityId: string
  signupId: string
  userId: string
  checkedInBy: string | null
  status: StatusMeta<'CHECKED_IN'>
  checkedAt: string
  source: string
  createdAt: string
  updatedAt: string
}

export interface ActivitySignupSnapshot {
  id: string
  activityId: string
  userId: string
  name: string
  phone: string
  campus: string | null
  emergencyContact: string | null
  note: string | null
  status: StatusMeta<SignupStatus>
  submittedAt: string
  checkIn: CheckInRecordSnapshot | null
}

export interface CheckInRecordWithSignupSnapshot extends CheckInRecordSnapshot {
  signup: {
    id: string
    activityId: string
    userId: string
    name: string
    phone: string
    campus: string | null
    emergencyContact: string | null
    note: string | null
    status: StatusMeta<SignupStatus>
    submittedAt: string
  }
}

const signupStatusLabelMap: Record<SignupStatus, string> = {
  PENDING: '待审核',
  APPROVED: '已通过',
  COMPLETED: '已完成',
}

function toSignupStatusMeta(status: SignupStatus): StatusMeta<SignupStatus> {
  return {
    key: status,
    label: signupStatusLabelMap[status],
  }
}

function toCheckInStatusMeta(): StatusMeta<'CHECKED_IN'> {
  return {
    key: 'CHECKED_IN',
    label: '已核销',
  }
}

function toCheckInRecordSnapshot(record: {
  id: string
  activityId: string
  signupId: string
  userId: string
  checkedInBy: string | null
  status: 'CHECKED_IN'
  checkedAt: Date
  source: string
  createdAt: Date
  updatedAt: Date
}): CheckInRecordSnapshot {
  return {
    id: record.id,
    activityId: record.activityId,
    signupId: record.signupId,
    userId: record.userId,
    checkedInBy: record.checkedInBy,
    status: toCheckInStatusMeta(),
    checkedAt: record.checkedAt.toISOString(),
    source: record.source,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

function toActivitySignupSnapshot(record: {
  id: string
  activityId: string
  userId: string
  name: string
  phone: string
  campus: string | null
  emergencyContact: string | null
  note: string | null
  status: SignupStatus
  submittedAt: Date
  checkInRecord: {
    id: string
    activityId: string
    signupId: string
    userId: string
    checkedInBy: string | null
    status: 'CHECKED_IN'
    checkedAt: Date
    source: string
    createdAt: Date
    updatedAt: Date
  } | null
}): ActivitySignupSnapshot {
  return {
    id: record.id,
    activityId: record.activityId,
    userId: record.userId,
    name: record.name,
    phone: record.phone,
    campus: record.campus,
    emergencyContact: record.emergencyContact,
    note: record.note,
    status: toSignupStatusMeta(record.status),
    submittedAt: record.submittedAt.toISOString(),
    checkIn: record.checkInRecord ? toCheckInRecordSnapshot(record.checkInRecord) : null,
  }
}

function toCheckInRecordWithSignupSnapshot(record: {
  id: string
  activityId: string
  signupId: string
  userId: string
  checkedInBy: string | null
  status: 'CHECKED_IN'
  checkedAt: Date
  source: string
  createdAt: Date
  updatedAt: Date
  signup: {
    id: string
    activityId: string
    userId: string
    name: string
    phone: string
    campus: string | null
    emergencyContact: string | null
    note: string | null
    status: SignupStatus
    submittedAt: Date
  }
}): CheckInRecordWithSignupSnapshot {
  return {
    ...toCheckInRecordSnapshot(record),
    signup: {
      id: record.signup.id,
      activityId: record.signup.activityId,
      userId: record.signup.userId,
      name: record.signup.name,
      phone: record.signup.phone,
      campus: record.signup.campus,
      emergencyContact: record.signup.emergencyContact,
      note: record.signup.note,
      status: toSignupStatusMeta(record.signup.status),
      submittedAt: record.signup.submittedAt.toISOString(),
    },
  }
}

function toJsonSnapshot(value: unknown) {
  return JSON.parse(JSON.stringify(value))
}

async function ensureActivityManagedByActor(actorUserId: string, actorRole: UserRole, activityId: string) {
  await ensureUserIsNotBanned(actorUserId)

  const activity = await prisma.activity.findUnique({
    where: {
      id: activityId,
    },
    select: {
      id: true,
      publisherUserId: true,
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

export async function listActivitySignupsByActivityId(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
) {
  await ensureActivityManagedByActor(actorUserId, actorRole, activityId)

  const items = await prisma.signup.findMany({
    where: {
      activityId,
    },
    include: {
      checkInRecord: true,
    },
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return {
    items: items.map(toActivitySignupSnapshot),
    total: items.length,
  }
}

export async function listCheckInRecordsByActivityId(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
) {
  await ensureActivityManagedByActor(actorUserId, actorRole, activityId)

  const records = await prisma.checkInRecord.findMany({
    where: {
      activityId,
    },
    include: {
      signup: {
        select: {
          id: true,
          activityId: true,
          userId: true,
          name: true,
          phone: true,
          campus: true,
          emergencyContact: true,
          note: true,
          status: true,
          submittedAt: true,
        },
      },
    },
    orderBy: {
      checkedAt: 'desc',
    },
  })

  return {
    items: records.map(toCheckInRecordWithSignupSnapshot),
    total: records.length,
  }
}

export async function recordActivityCheckIn(
  actorUserId: string,
  actorRole: UserRole,
  activityId: string,
  signupId: string,
  traceId: string,
  source = 'publisher-manual',
) {
  return prisma.$transaction(async (tx) => {
    // 核销是强一致写操作：报名状态、核销记录和审计日志必须一起成功或一起回滚。
    await ensureActivityManagedByActor(actorUserId, actorRole, activityId)

    const currentSignup = await tx.signup.findFirst({
      where: {
        id: signupId,
        activityId,
      },
      include: {
        checkInRecord: true,
      },
    })

    if (!currentSignup) {
      throw new AppError('NOT_FOUND', '报名记录不存在', 404)
    }

    if (currentSignup.status === SignupStatus.COMPLETED || currentSignup.checkInRecord) {
      throw new AppError('VALIDATION_ERROR', '该报名已经核销过了', 409)
    }

    // 先把报名标成完成，再落核销记录，避免读路径看到“已经核销但报名状态还没变”的中间态。
    const updatedSignup = await tx.signup.update({
      where: {
        id: currentSignup.id,
      },
      data: {
        status: SignupStatus.COMPLETED,
      },
    })

    const createdCheckIn = await tx.checkInRecord.create({
      data: {
        activityId,
        signupId: currentSignup.id,
        userId: currentSignup.userId,
        checkedInBy: actorUserId,
        source,
      },
    })

    await tx.auditLog.create({
      data: {
        actorUserId,
        actorRole,
        actionType: AuditActionType.CHECK_IN_RECORDED,
        targetType: AuditTargetType.CHECK_IN_RECORD,
        targetId: createdCheckIn.id,
        beforeSnapshot: Prisma.JsonNull,
        afterSnapshot: toJsonSnapshot({
          signup: toActivitySignupSnapshot({
            ...updatedSignup,
            checkInRecord: createdCheckIn,
          }),
          checkIn: toCheckInRecordSnapshot(createdCheckIn),
        }),
        traceId,
      },
    })

    return {
      signup: toActivitySignupSnapshot({
        ...updatedSignup,
        checkInRecord: createdCheckIn,
      }),
      checkIn: toCheckInRecordSnapshot(createdCheckIn),
    }
  })
}
