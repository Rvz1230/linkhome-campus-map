import Fastify from 'fastify'
import {
  buildDatabaseFirstHomeBundle,
  buildDatabaseFirstMapSnapshot,
  findActivitiesPage,
  findActivityDetailById,
} from './activity-repository.js'
import { AppError } from './errors.js'
import {
  applySignupRecordToMockState,
  buildUserProfileFromBase,
  createSignup,
  activities,
  getActivityDetail,
  getHomeBundle,
  getMockMapSuggestions,
  getMockReverseGeocode,
  getMapSnapshot,
  getMessageSettings,
  getSignupDraft,
  getUserProfile,
  listActivities,
  listSignupRecords,
  mergeSignupRecordPages,
  updateMessageSettings,
} from './data.js'
import { listMessageSettingsByUserId, saveMessageSettingsByUserId } from './message-settings-repository.js'
import { registerV2Routes } from './v2-routes.js'
import { sendError, sendSuccess } from './response.js'
import { createSignupInDatabase, listSignupRecordsByUserId } from './signup-repository.js'
import { reverseGeocodeByTencent, searchSuggestionsByTencent } from './tencent-location.js'
import { findSignupDraftByUserId, findUserProfileBaseByUserId } from './user-repository.js'
import { parseSignupPayload } from './validators.js'
import { resolveCurrentUserId } from './session.js'

export function createApp() {
  const app = Fastify({
    logger: true,
  })

  app.get('/health', async (request, reply) => {
    return sendSuccess(request, reply, {
      status: 'ok',
      now: new Date().toISOString(),
    })
  })

  app.get('/api/v1/home', async (request, reply) => {
    try {
      // 首页里的活动推荐优先从数据库拿，静态文案仍保留配置驱动。
      return sendSuccess(request, reply, await buildDatabaseFirstHomeBundle(getHomeBundle()))
    } catch {
      return sendSuccess(request, reply, getHomeBundle())
    }
  })

  app.get('/api/v1/map/snapshot', async (request, reply) => {
    const query = request.query as {
      lat?: string
      lng?: string
      radiusKm?: string
      keyword?: string
    }

    const params = {
      lat: query.lat ? Number(query.lat) : undefined,
      lng: query.lng ? Number(query.lng) : undefined,
      radiusKm: query.radiusKm ? Number(query.radiusKm) : undefined,
      keyword: query.keyword,
    }

    try {
      const snapshot = await buildDatabaseFirstMapSnapshot(params)

      return sendSuccess(request, reply, snapshot ?? getMapSnapshot(params))
    } catch {
      return sendSuccess(request, reply, getMapSnapshot(params))
    }
  })

  app.get('/api/v1/map/regeo', async (request, reply) => {
    const query = request.query as {
      lat?: string
      lng?: string
    }

    const latitude = query.lat ? Number(query.lat) : NaN
    const longitude = query.lng ? Number(query.lng) : NaN

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      throw new AppError('VALIDATION_ERROR', 'lat 和 lng 不能为空', 400, {
        field: 'lat,lng',
      })
    }

    try {
      const result = await reverseGeocodeByTencent({
        latitude,
        longitude,
      })
      return sendSuccess(request, reply, result)
    } catch (error) {
      if (error instanceof AppError) {
        return sendSuccess(
          request,
          reply,
          getMockReverseGeocode({
            latitude,
            longitude,
          }),
        )
      }

      throw error
    }
  })

  app.get('/api/v1/map/poi/search', async (request, reply) => {
    const query = request.query as {
      keyword?: string
      region?: string
      lat?: string
      lng?: string
    }

    if (!query.keyword?.trim()) {
      throw new AppError('VALIDATION_ERROR', 'keyword 不能为空', 400, {
        field: 'keyword',
      })
    }

    const location =
      query.lat && query.lng && Number.isFinite(Number(query.lat)) && Number.isFinite(Number(query.lng))
        ? {
            latitude: Number(query.lat),
            longitude: Number(query.lng),
          }
        : undefined

    try {
      const result = await searchSuggestionsByTencent({
        keyword: query.keyword,
        region: query.region,
        location,
      })
      return sendSuccess(request, reply, {
        items: result,
      })
    } catch (error) {
      if (error instanceof AppError) {
        return sendSuccess(request, reply, {
          items: getMockMapSuggestions(query.keyword),
        })
      }

      throw error
    }
  })

  app.get('/api/v1/activities', async (request, reply) => {
    const query = request.query as {
      page?: string
      pageSize?: string
      keyword?: string
      status?: string
      district?: string
    }

    const params = {
      page: query.page ? Number(query.page) : undefined,
      pageSize: query.pageSize ? Number(query.pageSize) : undefined,
      keyword: query.keyword,
      status: query.status,
      district: query.district,
    }

    try {
      // 列表查询已经开始迁到数据库。
      // 只有“数据库还没种出数据”时才回退 mock；一旦用户已经带了筛选条件，
      // 就尊重数据库的空结果，避免旧的演示数据伪装成筛选命中。
      const databasePage = await findActivitiesPage(params)
      const hasActivityFilters = Boolean(
        query.keyword?.trim() || query.status?.trim() || query.district?.trim(),
      )
      const shouldFallbackToMock = databasePage.pagination.total === 0 && !hasActivityFilters

      return sendSuccess(request, reply, shouldFallbackToMock ? listActivities(params) : databasePage)
    } catch {
      return sendSuccess(request, reply, listActivities(params))
    }
  })

  app.get('/api/v1/activities/:activityId', async (request, reply) => {
    const params = request.params as { activityId?: string }

    if (!params.activityId) {
      throw new AppError('VALIDATION_ERROR', '缺少 activityId', 400)
    }

    const canFallbackToMock = activities.some((item) => item.id === params.activityId)

    try {
      // 详情页优先走数据库回源，这样前端能逐步脱离内存假数据。
      // 只有当前内存里的演示活动才允许回退 mock，真实数据库活动找不到就直接 404。
      const activityFromDatabase = await findActivityDetailById(params.activityId)

      if (activityFromDatabase) {
        return sendSuccess(request, reply, activityFromDatabase)
      }

      if (canFallbackToMock) {
        return sendSuccess(request, reply, getActivityDetail(params.activityId))
      }

      throw new AppError('ACTIVITY_NOT_FOUND', '活动不存在或已下线', 404)
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      if (canFallbackToMock) {
        return sendSuccess(request, reply, getActivityDetail(params.activityId))
      }

      throw error
    }
  })

  app.get('/api/v1/activities/:activityId/signup-draft', async (request, reply) => {
    try {
      // 报名草稿开始优先从数据库中的用户默认资料生成，
      // 如果数据库还没准备好，再回退到原来的 mock 草稿。
      const currentUserId = await resolveCurrentUserId(request)
      const draft = await findSignupDraftByUserId(currentUserId)
      return sendSuccess(request, reply, draft ?? getSignupDraft())
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      return sendSuccess(request, reply, getSignupDraft())
    }
  })

  app.post('/api/v1/signups', async (request, reply) => {
    const payload = parseSignupPayload(request.body)

    try {
      // 报名提交是第一条数据库写路径。
      // 写库成功后，再同步更新当前 mock 状态，保证未迁移页面也能看到结果。
      const currentUserId = await resolveCurrentUserId(request)
      const record = await createSignupInDatabase(payload, currentUserId)
      applySignupRecordToMockState(record)
      return sendSuccess(request, reply, record)
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      return sendSuccess(request, reply, createSignup(payload))
    }
  })

  app.get('/api/v1/me/signups', async (request, reply) => {
    try {
      // 我的报名开始优先读数据库。
      // 但为了保留当前演示数据，这里会把数据库结果和 mock 历史记录做一次过渡期合并。
      const currentUserId = await resolveCurrentUserId(request)
      const databasePage = await listSignupRecordsByUserId(currentUserId)
      return sendSuccess(request, reply, mergeSignupRecordPages(databasePage, listSignupRecords()))
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      return sendSuccess(request, reply, listSignupRecords())
    }
  })

  app.get('/api/v1/me/profile', async (request, reply) => {
    try {
      // 我的资料先迁基础资料字段，统计字段继续根据当前可见报名记录来算。
      const currentUserId = await resolveCurrentUserId(request)
      const [baseProfile, databaseSignupPage] = await Promise.all([
        findUserProfileBaseByUserId(currentUserId),
        listSignupRecordsByUserId(currentUserId),
      ])

      if (!baseProfile) {
        return sendSuccess(request, reply, getUserProfile())
      }

      const mergedSignupPage = mergeSignupRecordPages(databaseSignupPage, listSignupRecords())

      return sendSuccess(request, reply, buildUserProfileFromBase(baseProfile, mergedSignupPage))
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      return sendSuccess(request, reply, getUserProfile())
    }
  })

  app.get('/api/v1/me/message-settings', async (request, reply) => {
    try {
      // 消息设置属于配置型数据，适合优先从数据库读取。
      const currentUserId = await resolveCurrentUserId(request)
      const settings = await listMessageSettingsByUserId(currentUserId)
      return sendSuccess(request, reply, {
        settings: settings.length ? settings : getMessageSettings().settings,
      })
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      return sendSuccess(request, reply, getMessageSettings())
    }
  })

  app.put('/api/v1/me/message-settings', async (request, reply) => {
    const body = request.body as {
      settings?: Array<{ key?: string; enabled?: boolean }>
    }

    if (!body?.settings || !Array.isArray(body.settings)) {
      throw new AppError('VALIDATION_ERROR', 'settings 不能为空', 400, {
        field: 'settings',
      })
    }

    const settings = body.settings.map((item) => {
      if (typeof item.key !== 'string' || typeof item.enabled !== 'boolean') {
        throw new AppError('VALIDATION_ERROR', '消息设置格式不正确', 400, {
          field: 'settings',
        })
      }

      return {
        key: item.key,
        enabled: item.enabled,
      }
    })

    try {
      // 批量更新消息设置时，数据库用 upsert 保证“有则改、无则建”。
      const currentUserId = await resolveCurrentUserId(request)
      const nextSettings = await saveMessageSettingsByUserId(currentUserId, settings)
      return sendSuccess(request, reply, updateMessageSettings(nextSettings))
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }

      return sendSuccess(request, reply, updateMessageSettings(settings))
    }
  })

  registerV2Routes(app)

  app.setErrorHandler((error, request, reply) => {
    return sendError(request, reply, error)
  })

  return app
}
