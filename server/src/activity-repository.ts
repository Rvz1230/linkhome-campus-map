import { prisma } from './prisma.js'
import type {
  ActivityDetail,
  ActivityStatus,
  ActivitySummary,
  HomeBundle,
  MapSnapshot,
  PaginatedData,
} from './domain.js'

const activityStatusMap: Record<string, ActivityStatus> = {
  OPENING: '报名中',
  UPCOMING: '即将开始',
  LIMITED: '名额紧张',
}

const prismaStatusMap: Record<ActivityStatus, 'OPENING' | 'UPCOMING' | 'LIMITED'> = {
  报名中: 'OPENING',
  即将开始: 'UPCOMING',
  名额紧张: 'LIMITED',
}

function toDomainStatus(status: string): ActivityStatus {
  return activityStatusMap[status] ?? '报名中'
}

function toRadians(value: number) {
  return (value * Math.PI) / 180
}

function calculateDistanceKm(
  left: { latitude: number; longitude: number },
  right: { latitude: number; longitude: number },
) {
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

function toActivitySummary(activity: {
  id: string
  title: string
  summary: string
  organizerName: string
  district: string
  locationName: string
  distanceKm: number
  startLabel: string
  signupCount: number
  status: string
  accentColor: string | null
  tags: Array<{ tagName: string }>
}): ActivitySummary {
  // 这一层专门负责把数据库字段翻译成前端页面真正消费的结构。
  return {
    id: activity.id,
    title: activity.title,
    summary: activity.summary,
    organizer: activity.organizerName,
    district: activity.district,
    locationName: activity.locationName,
    distanceKm: activity.distanceKm,
    startAt: activity.startLabel,
    signupCount: activity.signupCount,
    tags: activity.tags.map((item) => item.tagName),
    status: toDomainStatus(activity.status),
    accentColor: activity.accentColor ?? '#1b9c85',
  }
}

export async function findActivitiesPage(params?: {
  keyword?: string
  status?: string
  district?: string
  page?: number
  pageSize?: number
}): Promise<PaginatedData<ActivitySummary>> {
  const page = Math.max(1, Number(params?.page || 1))
  const pageSize = Math.max(1, Number(params?.pageSize || 20))
  const keyword = params?.keyword?.trim() || ''
  const district = params?.district?.trim() || ''
  const status =
    params?.status && params.status in prismaStatusMap
      ? prismaStatusMap[params.status as ActivityStatus]
      : undefined

  // Prisma 查询条件在这里统一组装，避免路由层混入数据库细节。
  const where = {
    reviewStatus: 'APPROVED' as const,
    workflowStatus: 'ONLINE' as const,
    ...(keyword
      ? {
          OR: [
            {
              title: {
                contains: keyword,
                mode: 'insensitive' as const,
              },
            },
            {
              summary: {
                contains: keyword,
                mode: 'insensitive' as const,
              },
            },
            {
              organizerName: {
                contains: keyword,
                mode: 'insensitive' as const,
              },
            },
            {
              district: {
                contains: keyword,
                mode: 'insensitive' as const,
              },
            },
            {
              tags: {
                some: {
                  tagName: {
                    contains: keyword,
                    mode: 'insensitive' as const,
                  },
                },
              },
            },
          ],
        }
      : {}),
    ...(district
      ? {
          district: {
            contains: district,
            mode: 'insensitive' as const,
          },
        }
      : {}),
    ...(status ? { status } : {}),
  }

  // 列表接口通常既要当前页数据，也要总数统计，所以这里一起查。
  const [total, items] = await prisma.$transaction([
    prisma.activity.count({ where }),
    prisma.activity.findMany({
      where,
      include: {
        tags: {
          orderBy: {
            id: 'asc',
          },
        },
      },
      orderBy: [{ id: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ])

  return {
    items: items.map(toActivitySummary),
    pagination: {
      page,
      pageSize,
      total,
      hasMore: page * pageSize < total,
    },
  }
}

export async function findNearbyActivitiesForHome(limit = 20): Promise<ActivitySummary[]> {
  const items = await prisma.activity.findMany({
    where: {
      reviewStatus: 'APPROVED',
      workflowStatus: 'ONLINE',
    },
    include: {
      tags: {
        orderBy: {
          id: 'asc',
        },
      },
    },
    orderBy: [{ distanceKm: 'asc' }, { id: 'asc' }],
    take: limit,
  })

  return items.map(toActivitySummary)
}

export async function buildDatabaseFirstHomeBundle(baseBundle: HomeBundle): Promise<HomeBundle> {
  const nearby = await findNearbyActivitiesForHome(20)

  if (!nearby.length) {
    return baseBundle
  }

  const availableCount = nearby.filter((item) => item.status === '报名中').length

  return {
    ...baseBundle,
    hero: {
      ...baseBundle.hero,
      stats: [
        `今日推荐 ${nearby.length} 场`,
        `附近 2km 内 ${nearby.filter((item) => item.distanceKm <= 2).length} 场`,
        `可即时报名 ${availableCount} 场`,
      ],
    },
    nearby,
  }
}

export async function buildDatabaseFirstMapSnapshot(params: {
  lat?: number
  lng?: number
  radiusKm?: number
  keyword?: string
}): Promise<MapSnapshot | null> {
  const centerPoint = {
    latitude: typeof params.lat === 'number' ? params.lat : 31.2851,
    longitude: typeof params.lng === 'number' ? params.lng : 121.5037,
  }
  const radiusKm = typeof params.radiusKm === 'number' ? params.radiusKm : 1.5
  const keyword = params.keyword?.trim().toLowerCase() || ''

  const items = await prisma.activity.findMany({
    where: {
      reviewStatus: 'APPROVED',
      workflowStatus: 'ONLINE',
    },
    include: {
      tags: {
        orderBy: {
          id: 'asc',
        },
      },
    },
    orderBy: [{ id: 'asc' }],
  })

  if (!items.length) {
    return null
  }

  const nearbyItems = items
    .map((item) => {
      const summary = toActivitySummary(item)
      const distanceKm = calculateDistanceKm(centerPoint, {
        latitude: item.latitude,
        longitude: item.longitude,
      })

      return {
        item,
        summary,
        distanceKm,
      }
    })
    .filter(({ summary, distanceKm }) => {
      if (distanceKm > radiusKm) {
        return false
      }

      if (!keyword) {
        return true
      }

      return [summary.title, summary.summary, summary.organizer, summary.tags.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(keyword)
    })
    .sort((left, right) => left.distanceKm - right.distanceKm)

  const activeRadiusKey = `radius-${radiusKm}`

  return {
    provider: 'wechat-native',
    providerLabel: '微信原生地图 + 腾讯位置服务',
    location: {
      city: '上海',
      district: '杨浦',
      label: '同济大学四平路校区',
      point: centerPoint,
    },
    viewport: {
      latitude: centerPoint.latitude,
      longitude: centerPoint.longitude,
      scale: 14,
    },
    fallbackMessage:
      params.lat && params.lng
        ? '地图快照已优先从数据库活动点位生成，并按当前中心点刷新附近活动。'
        : '地图快照已优先从数据库活动点位生成。',
    chips: [
      {
        key: 'radius-1.5',
        label: '1.5km',
        active: activeRadiusKey === 'radius-1.5',
      },
      {
        key: 'radius-3',
        label: '3km',
        active: activeRadiusKey === 'radius-3',
      },
      {
        key: 'week',
        label: '本周',
        active: true,
      },
    ],
    pins: nearbyItems.map(({ item, summary }) => ({
      activityId: item.id,
      title: item.title,
      status: summary.status,
      accentColor: summary.accentColor,
      point: {
        latitude: item.latitude,
        longitude: item.longitude,
      },
    })),
    activities: nearbyItems.map(({ summary, distanceKm }) => ({
      ...summary,
      distanceKm: Number(distanceKm.toFixed(1)),
    })),
  }
}

export async function findActivityDetailById(activityId: string): Promise<ActivityDetail | null> {
  const activity = await prisma.activity.findUnique({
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
    return null
  }

  if (activity.reviewStatus !== 'APPROVED' || activity.workflowStatus !== 'ONLINE') {
    return null
  }

  // 详情在 summary 基础上，再补充 fee / hostNote / highlights / agenda 等扩展字段。
  return {
    ...toActivitySummary(activity),
    feeText: activity.feeText ?? '待定',
    seatsLeft: activity.seatsLeft ?? 0,
    hostNote: activity.hostNote ?? '',
    highlights: activity.highlights,
    agenda: activity.agendaItems.length
      ? activity.agendaItems
      : activity.schedules.map((item) => item.displayLabel),
  }
}
