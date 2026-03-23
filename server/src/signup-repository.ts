import { Prisma } from '@prisma/client'
import { prisma } from './prisma.js'
import { AppError } from './errors.js'
import { ensureUserIsNotBanned } from './governance-repository.js'
import type { PaginatedData, SignupPayload, SignupRecord, SignupStatus } from './domain.js'

const signupStatusMap: Record<string, SignupStatus> = {
  PENDING: '待审核',
  APPROVED: '已通过',
  COMPLETED: '已完成',
}

function toSignupRecord(input: {
  id: string
  activityId: string
  activityTitle: string
  submittedAt: Date
  scheduleLabel: string
  status?: string
}): SignupRecord {
  return {
    id: input.id,
    activityId: input.activityId,
    activityTitle: input.activityTitle,
    submittedAt: input.submittedAt.toISOString(),
    scheduleLabel: input.scheduleLabel,
    status: signupStatusMap[input.status ?? 'PENDING'] ?? '待审核',
  }
}

export async function listSignupRecordsByUserId(userId: string): Promise<PaginatedData<SignupRecord>> {
  const items = await prisma.signup.findMany({
    where: {
      userId,
    },
    include: {
      activity: {
        select: {
          title: true,
          startLabel: true,
        },
      },
    },
    orderBy: {
      submittedAt: 'desc',
    },
  })

  return {
    items: items.map((item) =>
      toSignupRecord({
        id: item.id,
        activityId: item.activityId,
        activityTitle: item.activity.title,
        submittedAt: item.submittedAt,
        scheduleLabel: item.activity.startLabel,
        status: item.status,
      }),
    ),
    pagination: {
      page: 1,
      pageSize: items.length || 10,
      total: items.length,
      hasMore: false,
    },
  }
}

export async function createSignupInDatabase(payload: SignupPayload, userId: string): Promise<SignupRecord> {
  // 报名写路径仍兼容开发期兜底用户；真正的登录态现在优先走 Bearer token。
  await prisma.user.upsert({
    where: {
      id: userId,
    },
    update: {},
    create: {
      id: userId,
    },
  })
  await ensureUserIsNotBanned(userId)

  try {
    return await prisma.$transaction(async (tx) => {
      const activity = await tx.activity.findFirst({
        where: {
          id: payload.activityId,
          reviewStatus: 'APPROVED',
          workflowStatus: 'ONLINE',
        },
        select: {
          id: true,
          title: true,
          startLabel: true,
          seatsLeft: true,
        },
      })

      if (!activity) {
        throw new AppError('ACTIVITY_NOT_FOUND', '活动不存在或已下线', 404)
      }

      // 同一个用户不能对同一活动重复报名。
      const duplicate = await tx.signup.findUnique({
        where: {
          activityId_userId: {
            activityId: payload.activityId,
            userId,
          },
        },
        select: {
          id: true,
        },
      })

      if (duplicate) {
        throw new AppError('DUPLICATE_SIGNUP', '你已经报过这场活动了', 409)
      }

      // 先原子性扣减名额并递增报名人数，避免并发场景下超卖。
      const updatedActivity = await tx.activity.updateMany({
        where: {
          id: payload.activityId,
          seatsLeft: {
            gt: 0,
          },
        },
        data: {
          signupCount: {
            increment: 1,
          },
          seatsLeft: {
            decrement: 1,
          },
        },
      })

      if (updatedActivity.count === 0) {
        throw new AppError('SIGNUP_CLOSED', '活动已截止报名', 409)
      }

      // 名额更新成功后，再真正写入报名记录。
      const signup = await tx.signup.create({
        data: {
          activityId: payload.activityId,
          userId,
          name: payload.name,
          phone: payload.phone,
          campus: payload.campus,
          emergencyContact: payload.emergencyContact,
          note: payload.note,
          status: 'PENDING',
        },
        select: {
          id: true,
          activityId: true,
          submittedAt: true,
        },
      })

      return toSignupRecord({
        id: signup.id,
        activityId: signup.activityId,
        activityTitle: activity.title,
        submittedAt: signup.submittedAt,
        scheduleLabel: activity.startLabel,
      })
    })
  } catch (error) {
    if (error instanceof AppError) {
      throw error
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError('DUPLICATE_SIGNUP', '你已经报过这场活动了', 409)
    }

    throw error
  }
}
