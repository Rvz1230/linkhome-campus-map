import { prisma } from './prisma.js'
import type { SignupFormDraft } from './domain.js'

export interface UserProfileBase {
  id: string
  nickname: string
  city: string
  tagline: string
  avatarText: string
}

export async function findUserProfileBaseByUserId(userId: string): Promise<UserProfileBase | null> {
  // 用户资料这里先只取“基础展示信息”，
  // 报名数等统计字段在路由层结合当前可见报名记录再计算。
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      profile: true,
    },
  })

  if (!user?.profile) {
    return null
  }

  return {
    id: user.id,
    nickname: user.profile.nickname,
    city: user.profile.city ?? '',
    tagline: user.profile.tagline ?? '',
    avatarText: user.profile.avatarText ?? '',
  }
}

export async function findSignupDraftByUserId(userId: string): Promise<SignupFormDraft | null> {
  // 报名草稿目前先建模成“用户默认报名资料”，
  // 这样不需要新建专门的 draft 表，也更方便后续接真实用户中心。
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      profile: true,
    },
  })

  if (!user?.profile) {
    return null
  }

  return {
    name: user.profile.realName ?? user.profile.nickname,
    phone: user.profile.phone ?? '',
    campus: user.profile.campus ?? '',
    emergencyContact: user.profile.emergencyContact ?? '',
    note: user.profile.defaultSignupNote ?? '',
  }
}
