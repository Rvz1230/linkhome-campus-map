import type { MessageSetting } from './domain.js'
import { prisma } from './prisma.js'
import { ensureUserIsNotBanned } from './governance-repository.js'

const settingKeyToDatabaseMap: Record<string, 'ACTIVITY_START' | 'REVIEW_STATUS' | 'FRIEND_MATCH'> = {
  'activity-start': 'ACTIVITY_START',
  'review-status': 'REVIEW_STATUS',
  'friend-match': 'FRIEND_MATCH',
}

const databaseKeyToSettingMap: Record<'ACTIVITY_START' | 'REVIEW_STATUS' | 'FRIEND_MATCH', Omit<MessageSetting, 'enabled'>> = {
  ACTIVITY_START: {
    key: 'activity-start',
    title: '活动开始提醒',
    description: '活动开始前 2 小时发送提醒。',
  },
  REVIEW_STATUS: {
    key: 'review-status',
    title: '报名审核结果',
    description: '报名状态变化时立即提醒。',
  },
  FRIEND_MATCH: {
    key: 'friend-match',
    title: '同路人匹配推荐',
    description: '根据兴趣和位置推荐可能一起参加的人。',
  },
}

function toDomainSetting(input: {
  settingKey: 'ACTIVITY_START' | 'REVIEW_STATUS' | 'FRIEND_MATCH'
  enabled: boolean
}): MessageSetting {
  return {
    ...databaseKeyToSettingMap[input.settingKey],
    enabled: input.enabled,
  }
}

export async function listMessageSettingsByUserId(userId: string): Promise<MessageSetting[]> {
  // 配置型数据的读取通常很直接：
  // 按 userId 拿出当前用户的设置，再把数据库 key 翻译成前端 key。
  const items = await prisma.userMessageSetting.findMany({
    where: {
      userId,
    },
    orderBy: {
      settingKey: 'asc',
    },
  })

  return items.map((item) =>
    toDomainSetting({
      settingKey: item.settingKey,
      enabled: item.enabled,
    }),
  )
}

export async function saveMessageSettingsByUserId(
  userId: string,
  settings: Array<Pick<MessageSetting, 'key' | 'enabled'>>,
): Promise<MessageSetting[]> {
  // 这类“配置型数据”适合做成 upsert：
  // 有记录就更新，没有记录就补建，不需要前端关心记录是否已存在。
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

  await prisma.$transaction(
    settings.map((item) =>
      prisma.userMessageSetting.upsert({
        where: {
          userId_settingKey: {
            userId,
            settingKey: settingKeyToDatabaseMap[item.key],
          },
        },
        update: {
          enabled: item.enabled,
        },
        create: {
          userId,
          settingKey: settingKeyToDatabaseMap[item.key],
          enabled: item.enabled,
        },
      }),
    ),
  )

  return listMessageSettingsByUserId(userId)
}
