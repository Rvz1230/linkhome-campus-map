import type { ActivityStatus as PrismaActivityStatus } from '@prisma/client'
import { prisma } from './prisma.js'
import { activities, getMessageSettings, getSignupDraft, profile } from './data.js'
import { serverConfig } from './config.js'

const statusMap: Record<string, PrismaActivityStatus> = {
  报名中: 'OPENING',
  即将开始: 'UPCOMING',
  名额紧张: 'LIMITED',
}

function getCoordinatesByActivityId(activityId: string) {
  return activityId === 'act-001'
    ? { latitude: 31.2862, longitude: 121.5031 }
    : activityId === 'act-002'
      ? { latitude: 31.2924, longitude: 121.5001 }
      : { latitude: 31.2814, longitude: 121.5118 }
}

async function seedActivities() {
  for (const activity of activities) {
    const coordinates = getCoordinatesByActivityId(activity.id)

    await prisma.activity.upsert({
      where: {
        id: activity.id,
      },
      update: {
        title: activity.title,
        summary: activity.summary,
        organizerName: activity.organizer,
        district: activity.district,
        locationName: activity.locationName,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        distanceKm: activity.distanceKm,
        startLabel: activity.startAt,
        signupCount: activity.signupCount,
        status: statusMap[activity.status],
        accentColor: activity.accentColor,
        feeText: activity.feeText,
        seatsLeft: activity.seatsLeft,
        hostNote: activity.hostNote,
        highlights: activity.highlights,
        agendaItems: activity.agenda,
        tags: {
          deleteMany: {},
          create: activity.tags.map((tagName) => ({
            tagName,
          })),
        },
        schedules: {
          deleteMany: {},
          create: activity.agenda.map((displayLabel, index) => ({
            displayLabel,
            startAt: new Date(Date.UTC(2026, 2, 19, 10 + index, 0, 0)),
          })),
        },
      },
      create: {
        id: activity.id,
        title: activity.title,
        summary: activity.summary,
        organizerName: activity.organizer,
        district: activity.district,
        locationName: activity.locationName,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        distanceKm: activity.distanceKm,
        startLabel: activity.startAt,
        signupCount: activity.signupCount,
        status: statusMap[activity.status],
        accentColor: activity.accentColor,
        feeText: activity.feeText,
        seatsLeft: activity.seatsLeft,
        hostNote: activity.hostNote,
        highlights: activity.highlights,
        agendaItems: activity.agenda,
        tags: {
          create: activity.tags.map((tagName) => ({
            tagName,
          })),
        },
        schedules: {
          create: activity.agenda.map((displayLabel, index) => ({
            displayLabel,
            startAt: new Date(Date.UTC(2026, 2, 19, 10 + index, 0, 0)),
          })),
        },
      },
    })
  }
}

async function seedDefaultUser() {
  // 默认开发用户让“未接真实登录”的数据库链路也能先跑通。
  await prisma.user.upsert({
    where: {
      id: serverConfig.defaultUserId,
    },
    update: {},
    create: {
      id: serverConfig.defaultUserId,
    },
  })

  const signupDraft = getSignupDraft()

  await prisma.userProfile.upsert({
    where: {
      userId: serverConfig.defaultUserId,
    },
    update: {
      nickname: profile.nickname,
      realName: signupDraft.name,
      phone: signupDraft.phone,
      campus: signupDraft.campus,
      emergencyContact: signupDraft.emergencyContact,
      defaultSignupNote: signupDraft.note,
      city: profile.city,
      tagline: profile.tagline,
      avatarText: profile.avatarText,
    },
    create: {
      userId: serverConfig.defaultUserId,
      nickname: profile.nickname,
      realName: signupDraft.name,
      phone: signupDraft.phone,
      campus: signupDraft.campus,
      emergencyContact: signupDraft.emergencyContact,
      defaultSignupNote: signupDraft.note,
      city: profile.city,
      tagline: profile.tagline,
      avatarText: profile.avatarText,
    },
  })

  const defaults = getMessageSettings().settings

  for (const item of defaults) {
    await prisma.userMessageSetting.upsert({
      where: {
        userId_settingKey: {
          userId: serverConfig.defaultUserId,
          settingKey:
            item.key === 'activity-start'
              ? 'ACTIVITY_START'
              : item.key === 'review-status'
                ? 'REVIEW_STATUS'
                : 'FRIEND_MATCH',
        },
      },
      update: {
        enabled: item.enabled,
      },
      create: {
        userId: serverConfig.defaultUserId,
        settingKey:
          item.key === 'activity-start'
            ? 'ACTIVITY_START'
            : item.key === 'review-status'
              ? 'REVIEW_STATUS'
              : 'FRIEND_MATCH',
        enabled: item.enabled,
      },
    })
  }
}

async function main() {
  await seedDefaultUser()
  await seedActivities()
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
