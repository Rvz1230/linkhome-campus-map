import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './app.js'
import { prisma } from './prisma.js'

test('GET /api/v1/home returns unified envelope', async () => {
  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/home',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(typeof payload.traceId, 'string')
  assert.equal(payload.data.hero.title.length > 0, true)

  await app.close()
})

test('GET /api/v1/home prefers database-backed nearby activities when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库首页读取验证')
    return
  }

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/home',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.nearby.length >= 1, true)
  assert.equal(typeof payload.data.hero.stats[0], 'string')

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v1/signups validates phone number', async () => {
  const app = createApp()
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/signups',
    payload: {
      activityId: 'act-001',
      name: '林安',
      phone: '123',
      campus: '同济大学',
      emergencyContact: '妈妈 13900000000',
      note: '第一次参加',
    },
  })

  assert.equal(response.statusCode, 400)

  const payload = response.json()
  assert.equal(payload.success, false)
  assert.equal(payload.error.code, 'VALIDATION_ERROR')

  await app.close()
})

test('GET /api/v1/map/regeo returns reverse geocode payload', async () => {
  const app = createApp()
  const originalFetch = globalThis.fetch

  globalThis.fetch = (async () => {
    return new Response(
      JSON.stringify({
        status: 0,
        message: 'query ok',
        result: {
          address: '上海市杨浦区四平路 1239 号',
          address_component: {
            city: '上海市',
            district: '杨浦区',
            adcode: '310110',
          },
        },
      }),
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
        },
      },
    )
  }) as typeof fetch

  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/map/regeo?lat=31.2851&lng=121.5037',
  })

  const payload = response.json()
  assert.equal(response.statusCode, 200)
  assert.equal(payload.success, true)
  assert.equal(payload.data.city, '上海市')
  assert.equal(payload.data.source, 'tencent')

  globalThis.fetch = originalFetch
  await app.close()
})

test('GET /api/v1/map/snapshot filters nearby activities by center point', async () => {
  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/map/snapshot?lat=31.2851&lng=121.5037&radiusKm=1.5',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.activities.length >= 1, true)
  assert.equal(payload.data.activities[0].id, 'act-001')

  await app.close()
})

test('GET /api/v1/map/snapshot prefers database-backed pins when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库地图快照读取验证')
    return
  }

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/map/snapshot?lat=31.2851&lng=121.5037&radiusKm=1.5',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.pins.length >= 1, true)
  assert.equal(typeof payload.data.fallbackMessage, 'string')

  await app.close()
  await prisma.$disconnect()
})

test('GET /api/v1/activities/:activityId prefers database-backed detail when present', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库回源验证')
    return
  }

  await prisma.activity.upsert({
    where: {
      id: 'act-db-test',
    },
    update: {
      title: '数据库里的活动详情',
      summary: '用于验证活动详情已经能从 Prisma 读出。',
      organizerName: 'LinkHome Backend Lab',
      district: '测试校区',
      locationName: '数据库中心点',
      latitude: 31.2,
      longitude: 121.4,
      distanceKm: 0.3,
      startLabel: '周五 18:30',
      signupCount: 5,
      status: 'OPENING',
      accentColor: '#1b9c85',
      feeText: '免费',
      seatsLeft: 9,
      hostNote: '这是数据库回源验证用活动。',
      highlights: ['数据库读取', 'Prisma 回源'],
      agendaItems: ['18:30 集合', '19:00 交流'],
      tags: {
        deleteMany: {},
        create: [{ tagName: '数据库验证' }, { tagName: '后端学习' }],
      },
      schedules: {
        deleteMany: {},
        create: [
          {
            displayLabel: '18:30 集合',
            startAt: new Date('2026-03-20T10:30:00.000Z'),
          },
        ],
      },
    },
    create: {
      id: 'act-db-test',
      title: '数据库里的活动详情',
      summary: '用于验证活动详情已经能从 Prisma 读出。',
      organizerName: 'LinkHome Backend Lab',
      district: '测试校区',
      locationName: '数据库中心点',
      latitude: 31.2,
      longitude: 121.4,
      distanceKm: 0.3,
      startLabel: '周五 18:30',
      signupCount: 5,
      status: 'OPENING',
      accentColor: '#1b9c85',
      feeText: '免费',
      seatsLeft: 9,
      hostNote: '这是数据库回源验证用活动。',
      highlights: ['数据库读取', 'Prisma 回源'],
      agendaItems: ['18:30 集合', '19:00 交流'],
      tags: {
        create: [{ tagName: '数据库验证' }, { tagName: '后端学习' }],
      },
      schedules: {
        create: [
          {
            displayLabel: '18:30 集合',
            startAt: new Date('2026-03-20T10:30:00.000Z'),
          },
        ],
      },
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/activities/act-db-test',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.title, '数据库里的活动详情')
  assert.deepEqual(payload.data.tags, ['数据库验证', '后端学习'])
  assert.deepEqual(payload.data.highlights, ['数据库读取', 'Prisma 回源'])

  await prisma.activityTag.deleteMany({
    where: {
      activityId: 'act-db-test',
    },
  })
  await prisma.activitySchedule.deleteMany({
    where: {
      activityId: 'act-db-test',
    },
  })
  await prisma.activity.delete({
    where: {
      id: 'act-db-test',
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('GET /api/v1/activities prefers database-backed filtering when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库列表回源验证')
    return
  }

  await prisma.activity.upsert({
    where: {
      id: 'act-db-list',
    },
    update: {
      title: '数据库筛选专用活动',
      summary: '用于验证列表检索已经走数据库查询。',
      organizerName: 'LinkHome Query Lab',
      district: '数据库园区',
      locationName: '查询广场',
      latitude: 31.3,
      longitude: 121.5,
      distanceKm: 1.2,
      startLabel: '周六 09:00',
      signupCount: 12,
      status: 'UPCOMING',
      accentColor: '#4d82d9',
      feeText: '免费',
      seatsLeft: 20,
      hostNote: '数据库列表筛选验证。',
      highlights: ['分页验证'],
      agendaItems: ['09:00 签到'],
      tags: {
        deleteMany: {},
        create: [{ tagName: '数据库检索' }],
      },
      schedules: {
        deleteMany: {},
        create: [
          {
            displayLabel: '09:00 签到',
            startAt: new Date('2026-03-21T01:00:00.000Z'),
          },
        ],
      },
    },
    create: {
      id: 'act-db-list',
      title: '数据库筛选专用活动',
      summary: '用于验证列表检索已经走数据库查询。',
      organizerName: 'LinkHome Query Lab',
      district: '数据库园区',
      locationName: '查询广场',
      latitude: 31.3,
      longitude: 121.5,
      distanceKm: 1.2,
      startLabel: '周六 09:00',
      signupCount: 12,
      status: 'UPCOMING',
      accentColor: '#4d82d9',
      feeText: '免费',
      seatsLeft: 20,
      hostNote: '数据库列表筛选验证。',
      highlights: ['分页验证'],
      agendaItems: ['09:00 签到'],
      tags: {
        create: [{ tagName: '数据库检索' }],
      },
      schedules: {
        create: [
          {
            displayLabel: '09:00 签到',
            startAt: new Date('2026-03-21T01:00:00.000Z'),
          },
        ],
      },
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/activities?keyword=数据库筛选&page=1&pageSize=10',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.items.length, 1)
  assert.equal(payload.data.items[0].id, 'act-db-list')
  assert.equal(payload.data.pagination.total, 1)

  await prisma.activityTag.deleteMany({
    where: {
      activityId: 'act-db-list',
    },
  })
  await prisma.activitySchedule.deleteMany({
    where: {
      activityId: 'act-db-list',
    },
  })
  await prisma.activity.delete({
    where: {
      id: 'act-db-list',
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v1/signups prefers database-backed write when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库报名写入验证')
    return
  }

  await prisma.user.upsert({
    where: {
      id: 'user-dev-001',
    },
    update: {},
    create: {
      id: 'user-dev-001',
    },
  })

  await prisma.activity.upsert({
    where: {
      id: 'act-db-signup',
    },
    update: {
      title: '数据库报名专用活动',
      summary: '用于验证报名提交已经写入数据库。',
      organizerName: 'LinkHome Signup Lab',
      district: '报名校区',
      locationName: '报名中心',
      latitude: 31.31,
      longitude: 121.51,
      distanceKm: 0.6,
      startLabel: '周日 14:00',
      signupCount: 0,
      status: 'OPENING',
      accentColor: '#1b9c85',
      feeText: '免费',
      seatsLeft: 5,
      hostNote: '数据库报名验证活动。',
      highlights: ['写路径验证'],
      agendaItems: ['14:00 集合'],
      tags: {
        deleteMany: {},
        create: [{ tagName: '报名写入' }],
      },
      schedules: {
        deleteMany: {},
        create: [
          {
            displayLabel: '14:00 集合',
            startAt: new Date('2026-03-22T06:00:00.000Z'),
          },
        ],
      },
    },
    create: {
      id: 'act-db-signup',
      title: '数据库报名专用活动',
      summary: '用于验证报名提交已经写入数据库。',
      organizerName: 'LinkHome Signup Lab',
      district: '报名校区',
      locationName: '报名中心',
      latitude: 31.31,
      longitude: 121.51,
      distanceKm: 0.6,
      startLabel: '周日 14:00',
      signupCount: 0,
      status: 'OPENING',
      accentColor: '#1b9c85',
      feeText: '免费',
      seatsLeft: 5,
      hostNote: '数据库报名验证活动。',
      highlights: ['写路径验证'],
      agendaItems: ['14:00 集合'],
      tags: {
        create: [{ tagName: '报名写入' }],
      },
      schedules: {
        create: [
          {
            displayLabel: '14:00 集合',
            startAt: new Date('2026-03-22T06:00:00.000Z'),
          },
        ],
      },
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/signups',
    payload: {
      activityId: 'act-db-signup',
      name: '林安',
      phone: '13800000000',
      campus: '同济大学',
      emergencyContact: '妈妈 13900000000',
      note: '数据库报名链路验证',
    },
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.activityId, 'act-db-signup')
  assert.equal(payload.data.status, '待审核')

  const signupInDatabase = await prisma.signup.findUnique({
    where: {
      activityId_userId: {
        activityId: 'act-db-signup',
        userId: 'user-dev-001',
      },
    },
  })

  assert.equal(Boolean(signupInDatabase), true)

  await prisma.signup.delete({
    where: {
      activityId_userId: {
        activityId: 'act-db-signup',
        userId: 'user-dev-001',
      },
    },
  })
  await prisma.activityTag.deleteMany({
    where: {
      activityId: 'act-db-signup',
    },
  })
  await prisma.activitySchedule.deleteMany({
    where: {
      activityId: 'act-db-signup',
    },
  })
  await prisma.activity.delete({
    where: {
      id: 'act-db-signup',
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('GET /api/v1/me/signups includes database-backed records when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库报名读取验证')
    return
  }

  await prisma.user.upsert({
    where: {
      id: 'user-dev-001',
    },
    update: {},
    create: {
      id: 'user-dev-001',
    },
  })

  await prisma.activity.upsert({
    where: {
      id: 'act-db-me-signups',
    },
    update: {
      title: '我的报名数据库读取活动',
      summary: '用于验证我的报名接口已能读数据库。',
      organizerName: 'LinkHome Me Lab',
      district: '我的报名校区',
      locationName: '我的报名中心',
      latitude: 31.32,
      longitude: 121.49,
      distanceKm: 1.1,
      startLabel: '周三 19:00',
      signupCount: 1,
      status: 'UPCOMING',
      accentColor: '#4d82d9',
      feeText: '免费',
      seatsLeft: 8,
      hostNote: '读取验证活动。',
      highlights: ['读取验证'],
      agendaItems: ['19:00 集合'],
      tags: {
        deleteMany: {},
        create: [{ tagName: '我的报名读取' }],
      },
      schedules: {
        deleteMany: {},
        create: [
          {
            displayLabel: '19:00 集合',
            startAt: new Date('2026-03-25T11:00:00.000Z'),
          },
        ],
      },
    },
    create: {
      id: 'act-db-me-signups',
      title: '我的报名数据库读取活动',
      summary: '用于验证我的报名接口已能读数据库。',
      organizerName: 'LinkHome Me Lab',
      district: '我的报名校区',
      locationName: '我的报名中心',
      latitude: 31.32,
      longitude: 121.49,
      distanceKm: 1.1,
      startLabel: '周三 19:00',
      signupCount: 1,
      status: 'UPCOMING',
      accentColor: '#4d82d9',
      feeText: '免费',
      seatsLeft: 8,
      hostNote: '读取验证活动。',
      highlights: ['读取验证'],
      agendaItems: ['19:00 集合'],
      tags: {
        create: [{ tagName: '我的报名读取' }],
      },
      schedules: {
        create: [
          {
            displayLabel: '19:00 集合',
            startAt: new Date('2026-03-25T11:00:00.000Z'),
          },
        ],
      },
    },
  })

  await prisma.signup.upsert({
    where: {
      activityId_userId: {
        activityId: 'act-db-me-signups',
        userId: 'user-dev-001',
      },
    },
    update: {
      name: '林安',
      phone: '13800000000',
      campus: '同济大学',
      emergencyContact: '妈妈 13900000000',
      note: '读取验证',
      status: 'APPROVED',
    },
    create: {
      activityId: 'act-db-me-signups',
      userId: 'user-dev-001',
      name: '林安',
      phone: '13800000000',
      campus: '同济大学',
      emergencyContact: '妈妈 13900000000',
      note: '读取验证',
      status: 'APPROVED',
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/me/signups',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(
    payload.data.items.some((item: { activityId: string; status: string }) => {
      return item.activityId === 'act-db-me-signups' && item.status === '已通过'
    }),
    true,
  )

  await prisma.signup.delete({
    where: {
      activityId_userId: {
        activityId: 'act-db-me-signups',
        userId: 'user-dev-001',
      },
    },
  })
  await prisma.activityTag.deleteMany({
    where: {
      activityId: 'act-db-me-signups',
    },
  })
  await prisma.activitySchedule.deleteMany({
    where: {
      activityId: 'act-db-me-signups',
    },
  })
  await prisma.activity.delete({
    where: {
      id: 'act-db-me-signups',
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('GET /api/v1/me/profile includes database-backed base profile when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库资料读取验证')
    return
  }

  await prisma.user.upsert({
    where: {
      id: 'user-dev-001',
    },
    update: {},
    create: {
      id: 'user-dev-001',
    },
  })

  await prisma.userProfile.upsert({
    where: {
      userId: 'user-dev-001',
    },
    update: {
      nickname: '数据库阿琳',
      city: '上海',
      tagline: '数据库里的个人签名',
      avatarText: 'DB',
    },
    create: {
      userId: 'user-dev-001',
      nickname: '数据库阿琳',
      city: '上海',
      tagline: '数据库里的个人签名',
      avatarText: 'DB',
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/me/profile',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.nickname, '数据库阿琳')
  assert.equal(payload.data.avatarText, 'DB')
  assert.equal(typeof payload.data.signupCount, 'number')

  await app.close()
  await prisma.$disconnect()
})

test('GET /api/v1/activities/:activityId/signup-draft includes database-backed draft when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库报名草稿读取验证')
    return
  }

  await prisma.user.upsert({
    where: {
      id: 'user-dev-001',
    },
    update: {},
    create: {
      id: 'user-dev-001',
    },
  })

  await prisma.userProfile.upsert({
    where: {
      userId: 'user-dev-001',
    },
    update: {
      nickname: '阿琳',
      realName: '林安',
      phone: '13800000000',
      campus: '同济大学',
      emergencyContact: '妈妈 13900000000',
      defaultSignupNote: '数据库里的默认报名说明',
      city: '上海',
      tagline: '数据库签名',
      avatarText: 'AL',
    },
    create: {
      userId: 'user-dev-001',
      nickname: '阿琳',
      realName: '林安',
      phone: '13800000000',
      campus: '同济大学',
      emergencyContact: '妈妈 13900000000',
      defaultSignupNote: '数据库里的默认报名说明',
      city: '上海',
      tagline: '数据库签名',
      avatarText: 'AL',
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/activities/act-001/signup-draft',
  })

  assert.equal(response.statusCode, 200)
  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.name, '林安')
  assert.equal(payload.data.phone, '13800000000')
  assert.equal(payload.data.note, '数据库里的默认报名说明')

  await app.close()
  await prisma.$disconnect()
})

test('GET /api/v1/me/message-settings includes database-backed settings when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库消息设置读取验证')
    return
  }

  await prisma.user.upsert({
    where: {
      id: 'user-dev-001',
    },
    update: {},
    create: {
      id: 'user-dev-001',
    },
  })

  await prisma.userMessageSetting.upsert({
    where: {
      userId_settingKey: {
        userId: 'user-dev-001',
        settingKey: 'ACTIVITY_START',
      },
    },
    update: {
      enabled: false,
    },
    create: {
      userId: 'user-dev-001',
      settingKey: 'ACTIVITY_START',
      enabled: false,
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/me/message-settings',
  })

  assert.equal(response.statusCode, 200)
  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(
    payload.data.settings.some((item: { key: string; enabled: boolean }) => {
      return item.key === 'activity-start' && item.enabled === false
    }),
    true,
  )

  await app.close()
  await prisma.$disconnect()
})

test('PUT /api/v1/me/message-settings writes database-backed settings when database is available', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过数据库消息设置写入验证')
    return
  }

  await prisma.user.upsert({
    where: {
      id: 'user-dev-001',
    },
    update: {},
    create: {
      id: 'user-dev-001',
    },
  })

  const app = createApp()
  const response = await app.inject({
    method: 'PUT',
    url: '/api/v1/me/message-settings',
    payload: {
      settings: [
        { key: 'activity-start', enabled: false },
        { key: 'review-status', enabled: true },
        { key: 'friend-match', enabled: true },
      ],
    },
  })

  assert.equal(response.statusCode, 200)
  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(
    payload.data.settings.some((item: { key: string; enabled: boolean }) => {
      return item.key === 'friend-match' && item.enabled === true
    }),
    true,
  )

  const stored = await prisma.userMessageSetting.findMany({
    where: {
      userId: 'user-dev-001',
    },
  })

  assert.equal(stored.length >= 3, true)
  assert.equal(
    stored.some((item) => item.settingKey === 'FRIEND_MATCH' && item.enabled === true),
    true,
  )

  await app.close()
  await prisma.$disconnect()
})
