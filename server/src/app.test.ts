import test, { before } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './app.js'
import { prisma } from './prisma.js'

const banFixture = {
  adminUserId: 'user-v2-ban-admin',
  targetUserId: 'user-v2-ban-target',
  activityId: 'act-v2-ban-test',
}

async function cleanupBanFixture() {
  await prisma.auditLog.deleteMany({
    where: {
      targetId: {
        in: [banFixture.activityId, banFixture.targetUserId],
      },
    },
  })

  await prisma.activity.deleteMany({
    where: {
      id: banFixture.activityId,
    },
  })
}

before(async () => {
  try {
    await prisma.$connect()
  } catch {
    return
  }

  try {
    await cleanupBanFixture()
  } finally {
    await prisma.$disconnect()
  }
})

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

test('POST /api/v2/admin/manual-activities and /seed-imports create online activities with import sources', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过冷启动导入验证')
    return
  }

  const adminUserId = 'user-v2-import-admin'
  const createdActivityIds: string[] = []

  await prisma.user.upsert({
    where: {
      id: adminUserId,
    },
    update: {
      role: 'ADMIN',
    },
    create: {
      id: adminUserId,
      role: 'ADMIN',
    },
  })

  const app = createApp()

  try {
    const manualResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/admin/manual-activities',
      headers: {
        'x-user-id': adminUserId,
      },
      payload: {
        items: [
          {
            title: '人工代录活动',
            summary: '用于验证管理员手工补录活动。',
            organizerName: '同济大学学生会',
            district: '四平路校区',
            locationName: '学生之家',
            latitude: 31.2835,
            longitude: 121.5041,
            distanceKm: 0.4,
            startLabel: '周末 14:00',
            status: 'OPENING',
            accentColor: '#1b9c85',
            feeText: '免费',
            seatsTotal: 40,
            seatsLeft: 40,
            hostNote: '人工录入',
            highlights: ['手工录入'],
            agendaItems: ['14:00 签到'],
            tags: ['代录', '冷启动'],
            schedules: [
              {
                displayLabel: '14:00 签到',
                startAt: '2026-03-28T06:00:00.000Z',
              },
            ],
          },
        ],
      },
    })

    assert.equal(manualResponse.statusCode, 200)

    const manualPayload = manualResponse.json()
    assert.equal(manualPayload.success, true)
    assert.equal(manualPayload.data.total, 1)
    assert.equal(manualPayload.data.items[0].workflowStatus.key, 'ONLINE')
    assert.equal(manualPayload.data.items[0].reviewStatus.key, 'APPROVED')
    assert.equal(manualPayload.data.items[0].importSource, 'manual')
    createdActivityIds.push(manualPayload.data.items[0].id)

    const manualListResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/admin/manual-activities?source=manual',
      headers: {
        'x-user-id': adminUserId,
      },
    })

    assert.equal(manualListResponse.statusCode, 200)

    const manualListPayload = manualListResponse.json()
    assert.equal(manualListPayload.success, true)
    assert.equal(
      manualListPayload.data.items.some((item: { id: string; importSource: string | null }) => {
        return item.id === manualPayload.data.items[0].id && item.importSource === 'manual'
      }),
      true,
    )

    const seedResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/admin/seed-imports',
      headers: {
        'x-user-id': adminUserId,
      },
      payload: {
        items: [
          {
            title: '种子导入活动',
            summary: '用于验证管理员种子导入活动。',
            organizerName: '邻聚里试点办公室',
            district: '同济大学',
            locationName: '北苑广场',
            latitude: 31.2861,
            longitude: 121.5038,
            distanceKm: 0.7,
            startLabel: '周日 19:00',
            status: 'UPCOMING',
            accentColor: '#4d82d9',
            feeText: '免费',
            seatsTotal: 60,
            seatsLeft: 60,
            hostNote: '种子导入',
            highlights: ['快速起量'],
            agendaItems: ['19:00 集合'],
            tags: ['种子', '冷启动'],
            schedules: [
              {
                displayLabel: '19:00 集合',
                startAt: '2026-03-29T11:00:00.000Z',
              },
            ],
          },
        ],
      },
    })

    assert.equal(seedResponse.statusCode, 200)

    const seedPayload = seedResponse.json()
    assert.equal(seedPayload.success, true)
    assert.equal(seedPayload.data.total, 1)
    assert.equal(seedPayload.data.items[0].workflowStatus.key, 'ONLINE')
    assert.equal(seedPayload.data.items[0].reviewStatus.key, 'APPROVED')
    assert.equal(seedPayload.data.items[0].importSource, 'seed')
    createdActivityIds.push(seedPayload.data.items[0].id)

    const seedListResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/admin/manual-activities?source=seed',
      headers: {
        'x-user-id': adminUserId,
      },
    })

    assert.equal(seedListResponse.statusCode, 200)

    const seedListPayload = seedListResponse.json()
    assert.equal(seedListPayload.success, true)
    assert.equal(
      seedListPayload.data.items.some((item: { id: string; importSource: string | null }) => {
        return item.id === seedPayload.data.items[0].id && item.importSource === 'seed'
      }),
      true,
    )

    const publicResponse = await app.inject({
      method: 'GET',
      url: `/api/v1/activities/${seedPayload.data.items[0].id}`,
    })

    assert.equal(publicResponse.statusCode, 200)

    const publicPayload = publicResponse.json()
    assert.equal(publicPayload.success, true)
    assert.equal(publicPayload.data.title, '种子导入活动')
  } finally {
    await prisma.auditLog.deleteMany({
      where: {
        targetId: {
          in: createdActivityIds,
        },
      },
    })
    await prisma.activityTag.deleteMany({
      where: {
        activityId: {
          in: createdActivityIds,
        },
      },
    })
    await prisma.activitySchedule.deleteMany({
      where: {
        activityId: {
          in: createdActivityIds,
        },
      },
    })
    await prisma.activity.deleteMany({
      where: {
        id: {
          in: createdActivityIds,
        },
      },
    })
    await prisma.user.deleteMany({
      where: {
        id: adminUserId,
      },
    })

    await app.close()
    await prisma.$disconnect()
  }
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

test('GET /api/v1/activities/:activityId returns 404 for unknown ids', async () => {
  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/activities/act-nonexistent-404',
  })

  assert.equal(response.statusCode, 404)

  const payload = response.json()
  assert.equal(payload.success, false)
  assert.equal(payload.error.code, 'ACTIVITY_NOT_FOUND')

  await app.close()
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

test('GET /api/v2/me returns role and permission snapshot', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 用户快照验证')
    return
  }

  const app = createApp()
  const response = await app.inject({
    method: 'GET',
    url: '/api/v2/me',
  })

  assert.equal(response.statusCode, 200)

  const payload = response.json()
  assert.equal(payload.success, true)
  assert.equal(payload.data.role.key, 'STUDENT')
  assert.equal(payload.data.role.label, '学生用户')
  assert.equal(payload.data.account.status.key, 'ACTIVE')
  assert.equal(payload.data.permissions.includes('identity:apply'), true)
  assert.equal(payload.data.permissions.includes('signup:create'), true)

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v2/auth/wechat/login returns a bearer token that can be reused', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 微信登录验证')
    return
  }

  const userId = 'user-v2-wechat-login'
  const app = createApp()

  const loginResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/auth/wechat/login',
    payload: {
      code: 'wx-login-code-001',
      userId,
      nickname: '微信阿琳',
      avatarText: 'AL',
      city: '上海',
      tagline: '登录测试用户',
    },
  })

  assert.equal(loginResponse.statusCode, 200)

  const loginPayload = loginResponse.json()
  assert.equal(loginPayload.success, true)
  assert.equal(loginPayload.data.tokenType, 'Bearer')
  assert.equal(typeof loginPayload.data.token, 'string')
  assert.equal(typeof loginPayload.data.expiresAt, 'string')
  assert.equal(typeof loginPayload.data.refreshToken, 'string')
  assert.equal(typeof loginPayload.data.refreshTokenExpiresAt, 'string')
  assert.equal(typeof loginPayload.data.sessionId, 'string')
  assert.equal(loginPayload.data.actor.id, userId)
  assert.equal(loginPayload.data.actor.account.status.key, 'ACTIVE')
  assert.equal(loginPayload.data.actor.profile.nickname, '微信阿琳')

  const meResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/me',
    headers: {
      authorization: `Bearer ${loginPayload.data.token}`,
    },
  })

  assert.equal(meResponse.statusCode, 200)

  const mePayload = meResponse.json()
  assert.equal(mePayload.success, true)
  assert.equal(mePayload.data.id, userId)
  assert.equal(mePayload.data.account.status.key, 'ACTIVE')
  assert.equal(mePayload.data.profile.nickname, '微信阿琳')

  const refreshResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/auth/refresh',
    payload: {
      refreshToken: loginPayload.data.refreshToken,
    },
  })

  assert.equal(refreshResponse.statusCode, 200)

  const refreshPayload = refreshResponse.json()
  assert.equal(refreshPayload.success, true)
  assert.equal(refreshPayload.data.sessionId, loginPayload.data.sessionId)
  assert.notEqual(refreshPayload.data.token, loginPayload.data.token)
  assert.notEqual(refreshPayload.data.refreshToken, loginPayload.data.refreshToken)

  const staleRefreshResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/auth/refresh',
    payload: {
      refreshToken: loginPayload.data.refreshToken,
    },
  })

  assert.equal(staleRefreshResponse.statusCode, 401)

  const logoutResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/auth/logout',
    headers: {
      authorization: `Bearer ${refreshPayload.data.token}`,
    },
  })

  assert.equal(logoutResponse.statusCode, 200)
  const logoutPayload = logoutResponse.json()
  assert.equal(logoutPayload.success, true)
  assert.equal(logoutPayload.data.loggedOut, true)

  const meAfterLogoutResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/me',
    headers: {
      authorization: `Bearer ${refreshPayload.data.token}`,
    },
  })

  assert.equal(meAfterLogoutResponse.statusCode, 401)

  await prisma.user.delete({
    where: {
      id: userId,
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v2/auth/logout prefers refreshToken over invalid bearer', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 refreshToken 退出验证')
    return
  }

  const userId = 'user-v2-logout-refresh-priority'
  const app = createApp()

  try {
    const loginResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/auth/wechat/login',
      payload: {
        code: 'wx-logout-refresh-code-001',
        userId,
        nickname: '刷新令牌退出用户',
        avatarText: 'RT',
        city: '上海',
        tagline: '退出优先级测试用户',
      },
    })

    assert.equal(loginResponse.statusCode, 200)

    const loginPayload = loginResponse.json()
    assert.equal(loginPayload.success, true)

    const refreshResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/auth/refresh',
      payload: {
        refreshToken: loginPayload.data.refreshToken,
      },
    })

    assert.equal(refreshResponse.statusCode, 200)

    const refreshPayload = refreshResponse.json()
    assert.equal(refreshPayload.success, true)

    const logoutResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/auth/logout',
      headers: {
        authorization: 'Bearer definitely-not-a-valid-token',
      },
      payload: {
        refreshToken: refreshPayload.data.refreshToken,
      },
    })

    assert.equal(logoutResponse.statusCode, 200)

    const logoutPayload = logoutResponse.json()
    assert.equal(logoutPayload.success, true)
    assert.equal(logoutPayload.data.loggedOut, true)

    const meAfterLogoutResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/me',
      headers: {
        authorization: `Bearer ${refreshPayload.data.token}`,
      },
    })

    assert.equal(meAfterLogoutResponse.statusCode, 401)
  } finally {
    await prisma.user.deleteMany({
      where: {
        id: userId,
      },
    })

    await app.close()
    await prisma.$disconnect()
  }
})

test('GET /api/v2/me rejects invalid bearer tokens', async (t) => {
  const app = createApp()

  const response = await app.inject({
    method: 'GET',
    url: '/api/v2/me',
    headers: {
      authorization: 'Bearer definitely-not-a-valid-token',
    },
  })

  assert.equal(response.statusCode, 401)

  const payload = response.json()
  assert.equal(payload.success, false)
  assert.equal(payload.error.code, 'UNAUTHORIZED')

  await app.close()
})

test('POST /api/v2/admin/users/:userId/ban and /unban toggle access control', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过账号封禁验证')
    return
  }

  const { adminUserId, targetUserId, activityId } = banFixture
  const app = createApp()

  try {
    await cleanupBanFixture()

    await prisma.user.upsert({
      where: {
        id: adminUserId,
      },
      update: {
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
        bannedAt: null,
        bannedBy: null,
        banReason: null,
      },
      create: {
        id: adminUserId,
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
      },
    })

    await prisma.user.upsert({
      where: {
        id: targetUserId,
      },
      update: {
        role: 'STUDENT',
        accountStatus: 'ACTIVE',
        bannedAt: null,
        bannedBy: null,
        banReason: null,
      },
      create: {
        id: targetUserId,
        role: 'STUDENT',
        accountStatus: 'ACTIVE',
      },
    })

    await prisma.activity.upsert({
      where: {
        id: activityId,
      },
      update: {
        title: '封禁验证活动',
        summary: '用于验证封禁后报名是否会被拦截。',
        organizerName: 'LinkHome Governance Lab',
        district: '治理测试区',
        locationName: '治理测试点',
        latitude: 31.286,
        longitude: 121.503,
        distanceKm: 0.5,
        startLabel: '周三 18:00',
        signupCount: 0,
        status: 'OPENING',
        workflowStatus: 'ONLINE',
        reviewStatus: 'APPROVED',
        publisherUserId: adminUserId,
        publisherApplicationId: null,
        publishedAt: new Date('2026-03-23T10:00:00.000Z'),
        accentColor: '#1b9c85',
        feeText: '免费',
        seatsTotal: 8,
        seatsLeft: 8,
        hostNote: '用于封禁测试。',
        highlights: ['封禁测试'],
        agendaItems: ['18:00 集合'],
        tags: {
          deleteMany: {},
          create: [{ tagName: '封禁验证' }],
        },
        schedules: {
          deleteMany: {},
          create: [
            {
              displayLabel: '18:00 集合',
              startAt: new Date('2026-03-23T10:00:00.000Z'),
            },
          ],
        },
      },
      create: {
        id: activityId,
        title: '封禁验证活动',
        summary: '用于验证封禁后报名是否会被拦截。',
        organizerName: 'LinkHome Governance Lab',
        district: '治理测试区',
        locationName: '治理测试点',
        latitude: 31.286,
        longitude: 121.503,
        distanceKm: 0.5,
        startLabel: '周三 18:00',
        signupCount: 0,
        status: 'OPENING',
        workflowStatus: 'ONLINE',
        reviewStatus: 'APPROVED',
        publisherUserId: adminUserId,
        publisherApplicationId: null,
        publishedAt: new Date('2026-03-23T10:00:00.000Z'),
        accentColor: '#1b9c85',
        feeText: '免费',
        seatsTotal: 8,
        seatsLeft: 8,
        hostNote: '用于封禁测试。',
        highlights: ['封禁测试'],
        agendaItems: ['18:00 集合'],
        tags: {
          create: [{ tagName: '封禁验证' }],
        },
        schedules: {
          create: [
            {
              displayLabel: '18:00 集合',
              startAt: new Date('2026-03-23T10:00:00.000Z'),
            },
          ],
        },
      },
    })

    const targetLoginResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/auth/wechat/login',
      payload: {
        code: 'wx-ban-target-code',
        userId: targetUserId,
        nickname: '封禁目标用户',
        avatarText: 'BJ',
      },
    })

    assert.equal(targetLoginResponse.statusCode, 200)
    const targetLoginPayload = targetLoginResponse.json()
    assert.equal(targetLoginPayload.success, true)

    const banResponse = await app.inject({
      method: 'POST',
      url: `/api/v2/admin/users/${targetUserId}/ban`,
      headers: {
        'x-user-id': adminUserId,
      },
      payload: {
        reason: '封禁测试：重复刷报名',
      },
    })

    assert.equal(banResponse.statusCode, 200)
    const banPayload = banResponse.json()
    assert.equal(banPayload.success, true)
    assert.equal(banPayload.data.account.status.key, 'BANNED')
    assert.equal(banPayload.data.account.banReason, '封禁测试：重复刷报名')
    assert.equal(banPayload.data.permissions.includes('account:banned'), true)

    const meAfterBanResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/me',
      headers: {
        'x-user-id': targetUserId,
      },
    })

    assert.equal(meAfterBanResponse.statusCode, 200)
    const meAfterBanPayload = meAfterBanResponse.json()
    assert.equal(meAfterBanPayload.success, true)
    assert.equal(meAfterBanPayload.data.account.status.key, 'BANNED')

    const bearerAfterBanResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/me',
      headers: {
        authorization: `Bearer ${targetLoginPayload.data.token}`,
      },
    })

    assert.equal(bearerAfterBanResponse.statusCode, 401)

    const refreshAfterBanResponse = await app.inject({
      method: 'POST',
      url: '/api/v2/auth/refresh',
      payload: {
        refreshToken: targetLoginPayload.data.refreshToken,
      },
    })

    assert.equal(refreshAfterBanResponse.statusCode, 401)

    const permissionsAfterBanResponse = await app.inject({
      method: 'GET',
      url: '/api/v2/me/permissions',
      headers: {
        'x-user-id': targetUserId,
      },
    })

    assert.equal(permissionsAfterBanResponse.statusCode, 200)
    const permissionsAfterBanPayload = permissionsAfterBanResponse.json()
    assert.equal(permissionsAfterBanPayload.success, true)
    assert.equal(permissionsAfterBanPayload.data.account.status.key, 'BANNED')
    assert.equal(permissionsAfterBanPayload.data.permissions.includes('account:banned'), true)

    const blockedSignupResponse = await app.inject({
      method: 'POST',
      url: '/api/v1/signups',
      headers: {
        'x-user-id': targetUserId,
      },
      payload: {
        activityId,
        name: '林安',
        phone: '13800000000',
        campus: '同济大学',
        emergencyContact: '妈妈 13900000000',
        note: '封禁状态下不应允许报名。',
      },
    })

    assert.equal(blockedSignupResponse.statusCode, 403)
    const blockedSignupPayload = blockedSignupResponse.json()
    assert.equal(blockedSignupPayload.success, false)
    assert.equal(blockedSignupPayload.error.code, 'FORBIDDEN')

    const unbanResponse = await app.inject({
      method: 'POST',
      url: `/api/v2/admin/users/${targetUserId}/unban`,
      headers: {
        'x-user-id': adminUserId,
      },
    })

    assert.equal(unbanResponse.statusCode, 200)
    const unbanPayload = unbanResponse.json()
    assert.equal(unbanPayload.success, true)
    assert.equal(unbanPayload.data.account.status.key, 'ACTIVE')

    const signupResponse = await app.inject({
      method: 'POST',
      url: '/api/v1/signups',
      headers: {
        'x-user-id': targetUserId,
      },
      payload: {
        activityId,
        name: '林安',
        phone: '13800000000',
        campus: '同济大学',
        emergencyContact: '妈妈 13900000000',
        note: '解除封禁后应恢复报名。',
      },
    })

    assert.equal(signupResponse.statusCode, 200)
    const signupPayload = signupResponse.json()
    assert.equal(signupPayload.success, true)
    assert.equal(signupPayload.data.activityId, activityId)
  } finally {
    await cleanupBanFixture()
    await prisma.user.deleteMany({
      where: {
        id: {
          in: [adminUserId, targetUserId],
        },
      },
    })

    await app.close()
    await prisma.$disconnect()
  }
})

test('POST /api/v2/publisher/activities/:activityId/check-in records signup completion', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 签到核销验证')
    return
  }

  const publisherUserId = 'user-v2-checkin-publisher'
  const attendeeUserId = 'user-v2-checkin-attendee'
  const adminUserId = 'user-v2-checkin-admin'

  await prisma.user.upsert({
    where: {
      id: adminUserId,
    },
    update: {
      role: 'ADMIN',
    },
    create: {
      id: adminUserId,
      role: 'ADMIN',
    },
  })

  const app = createApp()

  const publisherLoginResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/auth/wechat/login',
    payload: {
      code: 'wx-checkin-publisher-code',
      userId: publisherUserId,
      nickname: '核销发布方',
      avatarText: 'HX',
    },
  })

  assert.equal(publisherLoginResponse.statusCode, 200)
  const publisherLoginPayload = publisherLoginResponse.json()
  assert.equal(publisherLoginPayload.success, true)

  const attendeeLoginResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/auth/wechat/login',
    payload: {
      code: 'wx-checkin-attendee-code',
      userId: attendeeUserId,
      nickname: '核销同学',
      avatarText: 'TX',
    },
  })

  assert.equal(attendeeLoginResponse.statusCode, 200)
  const attendeeLoginPayload = attendeeLoginResponse.json()
  assert.equal(attendeeLoginPayload.success, true)

  const publisherApplicationResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/publisher-applications',
    headers: {
      authorization: `Bearer ${publisherLoginPayload.data.token}`,
    },
    payload: {
      subjectType: 'organization',
      subjectName: '核销测试主体',
      organizationName: '核销测试组织',
      materials: ['check-in-proof.pdf'],
      publishQuota: 2,
    },
  })

  assert.equal(publisherApplicationResponse.statusCode, 200)
  const publisherApplicationPayload = publisherApplicationResponse.json()
  assert.equal(publisherApplicationPayload.success, true)

  const publisherReviewResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/admin/publisher-applications/${publisherApplicationPayload.data.id}/review`,
    headers: {
      'x-user-id': adminUserId,
    },
    payload: {
      decision: 'approve',
    },
  })

  assert.equal(publisherReviewResponse.statusCode, 200)

  const draftPayload = {
    title: '签到核销测试活动',
    summary: '用于验证发布方报名名单与现场核销链路。',
    organizerName: '核销测试组织',
    district: '测试校区',
    locationName: '核销测试广场',
    latitude: 31.284,
    longitude: 121.506,
    distanceKm: 0.7,
    startLabel: '周六 18:00',
    status: 'OPENING',
    accentColor: '#1b9c85',
    feeText: '免费',
    seatsTotal: 20,
    seatsLeft: 20,
    hostNote: '核销测试备注',
    highlights: ['核销测试'],
    agendaItems: ['18:00 签到', '18:30 开始'],
    tags: ['校园活动', '签到'],
    schedules: [
      {
        displayLabel: '18:00 签到',
        startAt: '2026-03-26T10:00:00.000Z',
      },
    ],
  }

  const createActivityResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/publisher/activities',
    headers: {
      authorization: `Bearer ${publisherLoginPayload.data.token}`,
    },
    payload: draftPayload,
  })

  assert.equal(createActivityResponse.statusCode, 200)
  const createActivityPayload = createActivityResponse.json()
  assert.equal(createActivityPayload.success, true)

  const submitActivityResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/publisher/activities/${createActivityPayload.data.id}/submit`,
    headers: {
      authorization: `Bearer ${publisherLoginPayload.data.token}`,
    },
  })

  assert.equal(submitActivityResponse.statusCode, 200)

  const pendingReviewResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/activity-reviews?status=PENDING',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(pendingReviewResponse.statusCode, 200)
  const pendingReviewPayload = pendingReviewResponse.json()
  const pendingReview = pendingReviewPayload.data.items.find(
    (item: { activityId: string; id: string }) => item.activityId === createActivityPayload.data.id,
  )

  if (!pendingReview) {
    throw new Error('未找到待审核的活动审核记录')
  }

  const approveReviewResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/admin/activity-reviews/${pendingReview.id}/review`,
    headers: {
      'x-user-id': adminUserId,
    },
    payload: {
      decision: 'approve',
    },
  })

  assert.equal(approveReviewResponse.statusCode, 200)

  const signupResponse = await app.inject({
    method: 'POST',
    url: '/api/v1/signups',
    headers: {
      authorization: `Bearer ${attendeeLoginPayload.data.token}`,
    },
    payload: {
      activityId: createActivityPayload.data.id,
      name: '签到同学',
      phone: '13811112222',
      campus: '同济大学',
      emergencyContact: '妈妈 13822223333',
      note: '现场核销测试',
    },
  })

  assert.equal(signupResponse.statusCode, 200)
  const signupPayload = signupResponse.json()
  assert.equal(signupPayload.success, true)
  assert.equal(signupPayload.data.status, '待审核')

  const listSignupsResponse = await app.inject({
    method: 'GET',
    url: `/api/v2/publisher/activities/${createActivityPayload.data.id}/signups`,
    headers: {
      authorization: `Bearer ${publisherLoginPayload.data.token}`,
    },
  })

  assert.equal(listSignupsResponse.statusCode, 200)
  const listSignupsPayload = listSignupsResponse.json()
  assert.equal(listSignupsPayload.success, true)
  assert.equal(listSignupsPayload.data.items.length, 1)
  assert.equal(listSignupsPayload.data.items[0].checkIn, null)

  const checkInResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/publisher/activities/${createActivityPayload.data.id}/check-in`,
    headers: {
      authorization: `Bearer ${publisherLoginPayload.data.token}`,
    },
    payload: {
      signupId: signupPayload.data.id,
      source: 'publisher-scan',
    },
  })

  assert.equal(checkInResponse.statusCode, 200)
  const checkInPayload = checkInResponse.json()
  assert.equal(checkInPayload.success, true)
  assert.equal(checkInPayload.data.signup.status.key, 'COMPLETED')
  assert.equal(checkInPayload.data.checkIn.status.key, 'CHECKED_IN')

  const checkInRecordsResponse = await app.inject({
    method: 'GET',
    url: `/api/v2/publisher/activities/${createActivityPayload.data.id}/check-ins`,
    headers: {
      authorization: `Bearer ${publisherLoginPayload.data.token}`,
    },
  })

  assert.equal(checkInRecordsResponse.statusCode, 200)
  const checkInRecordsPayload = checkInRecordsResponse.json()
  assert.equal(checkInRecordsPayload.success, true)
  assert.equal(checkInRecordsPayload.data.items.length, 1)
  assert.equal(checkInRecordsPayload.data.items[0].status.key, 'CHECKED_IN')
  assert.equal(checkInRecordsPayload.data.items[0].signup.status.key, 'COMPLETED')
  assert.equal(checkInRecordsPayload.data.items[0].source, 'publisher-scan')

  const attendeeSignupsResponse = await app.inject({
    method: 'GET',
    url: '/api/v1/me/signups',
    headers: {
      authorization: `Bearer ${attendeeLoginPayload.data.token}`,
    },
  })

  assert.equal(attendeeSignupsResponse.statusCode, 200)
  const attendeeSignupsPayload = attendeeSignupsResponse.json()
  assert.equal(attendeeSignupsPayload.success, true)
  assert.equal(
    attendeeSignupsPayload.data.items.some((item: { activityId: string; status: string }) => {
      return item.activityId === createActivityPayload.data.id && item.status === '已完成'
    }),
    true,
  )

  await prisma.auditLog.deleteMany({
    where: {
      actorUserId: {
        in: [publisherUserId, attendeeUserId, adminUserId],
      },
    },
  })
  await prisma.activityReview.deleteMany({
    where: {
      activityId: createActivityPayload.data.id,
    },
  })
  await prisma.activitySchedule.deleteMany({
    where: {
      activityId: createActivityPayload.data.id,
    },
  })
  await prisma.activityTag.deleteMany({
    where: {
      activityId: createActivityPayload.data.id,
    },
  })
  await prisma.activity.deleteMany({
    where: {
      id: createActivityPayload.data.id,
    },
  })
  await prisma.publisherApplication.deleteMany({
    where: {
      userId: publisherUserId,
    },
  })
  await prisma.user.deleteMany({
    where: {
      id: {
        in: [publisherUserId, attendeeUserId, adminUserId],
      },
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v2/identity-applications stores a pending application and appears in admin review queue', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 身份申请验证')
    return
  }

  const applicantUserId = 'user-v2-identity-applicant'
  const adminUserId = 'user-v2-admin'

  await prisma.user.upsert({
    where: {
      id: adminUserId,
    },
    update: {
      role: 'ADMIN',
    },
    create: {
      id: adminUserId,
      role: 'ADMIN',
    },
  })

  const app = createApp()
  const createResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/identity-applications',
    headers: {
      'x-user-id': applicantUserId,
    },
    payload: {
      institutionName: '同济大学',
      identityType: 'student',
      credentialType: 'student-card',
      credentialValue: '20260001',
      attachments: ['https://example.com/card.png'],
    },
  })

  assert.equal(createResponse.statusCode, 200)

  const createdPayload = createResponse.json()
  assert.equal(createdPayload.success, true)
  assert.equal(createdPayload.data.status.key, 'PENDING')
  assert.equal(createdPayload.data.institutionName, '同济大学')

  const queueResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/review-queue',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(queueResponse.statusCode, 200)

  const queuePayload = queueResponse.json()
  assert.equal(queuePayload.success, true)
  assert.equal(queuePayload.data.items.some((item: { id: string; kind: string }) => item.id === createdPayload.data.id && item.kind === 'IDENTITY_APPLICATION'), true)

  await prisma.auditLog.deleteMany({
    where: {
      actorUserId: {
        in: [applicantUserId, adminUserId],
      },
    },
  })
  await prisma.identityApplication.deleteMany({
    where: {
      userId: applicantUserId,
    },
  })
  await prisma.user.deleteMany({
    where: {
      id: {
        in: [applicantUserId, adminUserId],
      },
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v2/publisher-applications approved by admin promotes role and writes audit logs', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 发布申请验证')
    return
  }

  const publisherUserId = 'user-v2-publisher-applicant'
  const adminUserId = 'user-v2-admin-reviewer'

  await prisma.user.upsert({
    where: {
      id: adminUserId,
    },
    update: {
      role: 'ADMIN',
    },
    create: {
      id: adminUserId,
      role: 'ADMIN',
    },
  })

  const app = createApp()
  const createResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/publisher-applications',
    headers: {
      'x-user-id': publisherUserId,
    },
    payload: {
      subjectType: 'organization',
      subjectName: '校园活动志愿者团',
      organizationName: '邻聚里试点社团',
      materials: ['组织说明.pdf'],
      publishQuota: 5,
    },
  })

  assert.equal(createResponse.statusCode, 200)

  const createdPayload = createResponse.json()
  assert.equal(createdPayload.success, true)
  assert.equal(createdPayload.data.status.key, 'PENDING')

  const reviewResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/admin/publisher-applications/${createdPayload.data.id}/review`,
    headers: {
      'x-user-id': adminUserId,
    },
    payload: {
      decision: 'approve',
    },
  })

  assert.equal(reviewResponse.statusCode, 200)

  const reviewPayload = reviewResponse.json()
  assert.equal(reviewPayload.success, true)
  assert.equal(reviewPayload.data.status.key, 'APPROVED')

  const meResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/me',
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(meResponse.statusCode, 200)

  const mePayload = meResponse.json()
  assert.equal(mePayload.success, true)
  assert.equal(mePayload.data.role.key, 'PUBLISHER')
  assert.equal(mePayload.data.permissions.includes('activity:create'), true)
  assert.equal(mePayload.data.permissions.includes('activity:delete'), true)

  const logsResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/audit-logs?limit=10',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(logsResponse.statusCode, 200)

  const logsPayload = logsResponse.json()
  assert.equal(logsPayload.success, true)
  assert.equal(
    logsPayload.data.items.some((item: { actionType: string; targetId: string }) => {
      return item.actionType === 'PUBLISHER_APPLICATION_REVIEWED' && item.targetId === createdPayload.data.id
    }),
    true,
  )

  await prisma.auditLog.deleteMany({
    where: {
      actorUserId: {
        in: [publisherUserId, adminUserId],
      },
    },
  })
  await prisma.publisherApplication.deleteMany({
    where: {
      userId: publisherUserId,
    },
  })
  await prisma.user.deleteMany({
    where: {
      id: {
        in: [publisherUserId, adminUserId],
      },
    },
  })

  await app.close()
  await prisma.$disconnect()
})

test('POST /api/v2/publisher/activities supports draft, submit, review, takedown and restore flow', async (t) => {
  try {
    await prisma.$connect()
  } catch {
    t.skip('当前测试环境无法连接本地 PostgreSQL，跳过 v2 发布活动验证')
    return
  }

  const publisherUserId = 'user-v2-activity-publisher'
  const adminUserId = 'user-v2-activity-admin'

  await prisma.user.upsert({
    where: {
      id: adminUserId,
    },
    update: {
      role: 'ADMIN',
    },
    create: {
      id: adminUserId,
      role: 'ADMIN',
    },
  })

  const app = createApp()

  const publisherApplicationResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/publisher-applications',
    headers: {
      'x-user-id': publisherUserId,
    },
    payload: {
      subjectType: 'organization',
      subjectName: '测试发布主体',
      organizationName: '测试发布组织',
      materials: ['organization-proof.pdf'],
      publishQuota: 3,
    },
  })

  assert.equal(publisherApplicationResponse.statusCode, 200)

  const publisherApplicationPayload = publisherApplicationResponse.json()
  assert.equal(publisherApplicationPayload.success, true)

  const publisherReviewResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/admin/publisher-applications/${publisherApplicationPayload.data.id}/review`,
    headers: {
      'x-user-id': adminUserId,
    },
    payload: {
      decision: 'approve',
    },
  })

  assert.equal(publisherReviewResponse.statusCode, 200)

  const draftPayload = {
    title: '活动草稿标题',
    summary: '这是活动草稿摘要，用于验证发布工作流。',
    organizerName: '测试发布组织',
    district: '测试校区',
    locationName: '测试活动广场',
    latitude: 31.281,
    longitude: 121.505,
    distanceKm: 0.8,
    startLabel: '周五 18:00',
    status: 'OPENING',
    accentColor: '#1b9c85',
    feeText: '免费',
    seatsTotal: 30,
    seatsLeft: 30,
    hostNote: '草稿备注',
    highlights: ['草稿高亮'],
    agendaItems: ['18:00 签到', '18:30 开始'],
    tags: ['校园活动', '社团'],
    schedules: [
      {
        displayLabel: '18:00 签到',
        startAt: '2026-03-25T10:00:00.000Z',
      },
    ],
  }

  const createResponse = await app.inject({
    method: 'POST',
    url: '/api/v2/publisher/activities',
    headers: {
      'x-user-id': publisherUserId,
    },
    payload: draftPayload,
  })

  assert.equal(createResponse.statusCode, 200)

  const createdPayload = createResponse.json()
  assert.equal(createdPayload.success, true)
  assert.equal(createdPayload.data.workflowStatus.key, 'DRAFT')
  assert.equal(createdPayload.data.reviewStatus.key, 'PENDING')
  assert.equal(createdPayload.data.title, '活动草稿标题')

  const listDraftResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/publisher/activities?status=DRAFT',
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(listDraftResponse.statusCode, 200)
  const listDraftPayload = listDraftResponse.json()
  assert.equal(listDraftPayload.success, true)
  assert.equal(
    listDraftPayload.data.items.some((item: { id: string; workflowStatus: { key: string } }) => {
      return item.id === createdPayload.data.id && item.workflowStatus.key === 'DRAFT'
    }),
    true,
  )

  const publicHiddenResponse = await app.inject({
    method: 'GET',
    url: `/api/v1/activities/${createdPayload.data.id}`,
  })

  assert.equal(publicHiddenResponse.statusCode, 404)

  const updatedResponse = await app.inject({
    method: 'PUT',
    url: `/api/v2/publisher/activities/${createdPayload.data.id}`,
    headers: {
      'x-user-id': publisherUserId,
    },
    payload: {
      ...draftPayload,
      title: '活动草稿标题（已修改）',
      summary: '这是修改后的活动摘要。',
      seatsLeft: 28,
    },
  })

  assert.equal(updatedResponse.statusCode, 200)

  const updatedPayload = updatedResponse.json()
  assert.equal(updatedPayload.success, true)
  assert.equal(updatedPayload.data.title, '活动草稿标题（已修改）')
  assert.equal(updatedPayload.data.workflowStatus.key, 'DRAFT')

  const submitResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/publisher/activities/${createdPayload.data.id}/submit`,
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(submitResponse.statusCode, 200)

  const submitPayload = submitResponse.json()
  assert.equal(submitPayload.success, true)
  assert.equal(submitPayload.data.workflowStatus.key, 'PENDING_REVIEW')
  assert.equal(submitPayload.data.reviewStatus.key, 'PENDING')

  const reviewListResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/activity-reviews?status=PENDING',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(reviewListResponse.statusCode, 200)

  const reviewListPayload = reviewListResponse.json()
  assert.equal(reviewListPayload.success, true)
  const pendingReview = reviewListPayload.data.items.find(
    (item: { activityId: string; id: string }) => item.activityId === createdPayload.data.id,
  )
  if (!pendingReview) {
    throw new Error('未找到待审核的活动审核记录')
  }

  const reviewResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/admin/activity-reviews/${pendingReview.id}/review`,
    headers: {
      'x-user-id': adminUserId,
    },
    payload: {
      decision: 'approve',
    },
  })

  assert.equal(reviewResponse.statusCode, 200)

  const reviewPayload = reviewResponse.json()
  assert.equal(reviewPayload.success, true)
  assert.equal(reviewPayload.data.status.key, 'APPROVED')

  const publicResponse = await app.inject({
    method: 'GET',
    url: `/api/v1/activities/${createdPayload.data.id}`,
  })

  assert.equal(publicResponse.statusCode, 200)
  const publicPayload = publicResponse.json()
  assert.equal(publicPayload.success, true)
  assert.equal(publicPayload.data.title, '活动草稿标题（已修改）')

  const takeDownResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/publisher/activities/${createdPayload.data.id}/take-down`,
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(takeDownResponse.statusCode, 200)

  const takeDownPayload = takeDownResponse.json()
  assert.equal(takeDownPayload.success, true)
  assert.equal(takeDownPayload.data.workflowStatus.key, 'OFFLINE')

  const hiddenAfterTakeDownResponse = await app.inject({
    method: 'GET',
    url: `/api/v1/activities/${createdPayload.data.id}`,
  })

  assert.equal(hiddenAfterTakeDownResponse.statusCode, 404)

  const restoreResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/publisher/activities/${createdPayload.data.id}/restore`,
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(restoreResponse.statusCode, 200)

  const restorePayload = restoreResponse.json()
  assert.equal(restorePayload.success, true)
  assert.equal(restorePayload.data.workflowStatus.key, 'DRAFT')
  assert.equal(restorePayload.data.reviewStatus.key, 'PENDING')

  const adminActivitiesResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/activities?workflowStatus=DRAFT',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(adminActivitiesResponse.statusCode, 200)

  const adminActivitiesPayload = adminActivitiesResponse.json()
  assert.equal(adminActivitiesPayload.success, true)
  assert.equal(
    adminActivitiesPayload.data.items.some((item: { id: string }) => item.id === createdPayload.data.id),
    true,
  )

  const deleteResponse = await app.inject({
    method: 'POST',
    url: `/api/v2/publisher/activities/${createdPayload.data.id}/delete`,
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(deleteResponse.statusCode, 200)

  const deletePayload = deleteResponse.json()
  assert.equal(deletePayload.success, true)
  assert.equal(deletePayload.data.id, createdPayload.data.id)

  const hiddenAfterDeleteResponse = await app.inject({
    method: 'GET',
    url: `/api/v1/activities/${createdPayload.data.id}`,
  })

  assert.equal(hiddenAfterDeleteResponse.statusCode, 404)

  const adminActivitiesAfterDeleteResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/activities?workflowStatus=DRAFT',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(adminActivitiesAfterDeleteResponse.statusCode, 200)

  const adminActivitiesAfterDeletePayload = adminActivitiesAfterDeleteResponse.json()
  assert.equal(adminActivitiesAfterDeletePayload.success, true)
  assert.equal(
    adminActivitiesAfterDeletePayload.data.items.some((item: { id: string }) => item.id === createdPayload.data.id),
    false,
  )

  const auditLogsResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/admin/audit-logs?limit=20',
    headers: {
      'x-user-id': adminUserId,
    },
  })

  assert.equal(auditLogsResponse.statusCode, 200)

  const auditLogsPayload = auditLogsResponse.json()
  assert.equal(auditLogsPayload.success, true)
  assert.equal(
    auditLogsPayload.data.items.some((item: { actionType: string; targetId: string }) => {
      return item.actionType === 'ACTIVITY_DELETED' && item.targetId === createdPayload.data.id
    }),
    true,
  )

  const draftAfterDeleteResponse = await app.inject({
    method: 'GET',
    url: '/api/v2/publisher/activities?status=DRAFT',
    headers: {
      'x-user-id': publisherUserId,
    },
  })

  assert.equal(draftAfterDeleteResponse.statusCode, 200)
  const draftAfterDeletePayload = draftAfterDeleteResponse.json()
  assert.equal(
    draftAfterDeletePayload.data.items.some((item: { id: string; workflowStatus: { key: string } }) => {
      return item.id === createdPayload.data.id && item.workflowStatus.key === 'DRAFT'
    }),
    false,
  )

  await prisma.auditLog.deleteMany({
    where: {
      actorUserId: {
        in: [publisherUserId, adminUserId],
      },
    },
  })
  await prisma.activityReview.deleteMany({
    where: {
      activityId: createdPayload.data.id,
    },
  })
  await prisma.activitySchedule.deleteMany({
    where: {
      activityId: createdPayload.data.id,
    },
  })
  await prisma.activityTag.deleteMany({
    where: {
      activityId: createdPayload.data.id,
    },
  })
  await prisma.activity.deleteMany({
    where: {
      id: createdPayload.data.id,
    },
  })
  await prisma.publisherApplication.deleteMany({
    where: {
      userId: publisherUserId,
    },
  })
  await prisma.user.deleteMany({
    where: {
      id: {
        in: [publisherUserId, adminUserId],
      },
    },
  })

  await app.close()
  await prisma.$disconnect()
})
