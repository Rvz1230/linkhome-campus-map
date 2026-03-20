# LinkHome Backend API v1 Contract

## 1. Architecture Summary

前端只面向 `api/v1` 聚合接口，不直接拼装底层数据表，也不直接访问第三方地图 provider。

核心边界：

- 小程序前端：负责展示、交互、状态管理
- LinkHome 后端：负责业务聚合、鉴权、报名写入、地图 provider 适配
- 第三方地图服务：负责 POI、地理编码、逆地理编码、路线能力

主链路：

1. 首页首屏通过聚合接口一次拿齐 hero、场景入口、附近活动和推荐 feed
2. 地图页通过快照接口拿当前位置摘要、筛选项、活动 pins 和活动列表
3. 详情页单独拉取活动详情
4. 报名页提交表单到 `signups`
5. 我的页拿个人资料聚合数据

## 1.1 Context Boundaries

- 信任边界：前端不信任地图 key、不直接访问 provider，不信任客户端传入的报名状态
- 同步边界：首页、地图、详情、我的资料都是同步 HTTP 查询
- 异步边界：订阅消息、报名审核、地图 provider 限流降级、日志上报走异步处理

## 2. Tech Decisions

### Decision: 前端统一走聚合接口

- Reason：减少小程序页面层拼装复杂度，缩短首屏联调路径
- Alternative Rejected：前端分别请求多个资源接口再自行组装
- Cost Impact：后端聚合层复杂度略增
- Migration Impact：后续拆细接口时仍可保留聚合层作为 BFF

### Decision: 地图优先接腾讯位置服务，且由后端代理

- Reason：更贴近微信生态，安全上也避免前端暴露 key
- Alternative Rejected：前端直接请求腾讯或高德 Web Service
- Cost Impact：需要服务端 adapter、缓存和限流
- Migration Impact：后续切换高德只影响 provider adapter，不影响页面协议

### Decision: 所有接口统一返回 `traceId`

- Reason：联调和线上排障更快
- Alternative Rejected：只在日志里记录 traceId，不回传前端
- Cost Impact：极低
- Migration Impact：后续接入 APM/链路追踪更顺

## 3. Data And State Model

关键实体：

- `Activity`
- `ActivitySchedule`
- `ActivityTag`
- `Signup`
- `User`
- `UserProfile`

关键状态：

- 活动状态：`报名中` / `即将开始` / `名额紧张`
- 报名状态：`待审核` / `已通过` / `已完成`
- 地图快照状态：`ready` / `degraded`

一致性策略：

- 活动详情与活动列表允许短时间最终一致
- 报名提交必须强一致落库
- 地图 provider 返回的地理信息允许短期缓存

## 3.1 Data Lifecycle

- 写入：报名提交、消息设置更新
- 更新：活动名额、报名状态、用户资料聚合字段
- 归档：历史活动和历史报名保留可查询归档
- 删除：用户侧默认不提供硬删除，服务端做软删除或归档
- 审计：报名写入、审核状态变更、消息设置更新均记录操作日志

## 4. API Spec

### Response Envelope

成功：

```json
{
  "success": true,
  "traceId": "trace_01HXYZ",
  "data": {}
}
```

失败：

```json
{
  "success": false,
  "traceId": "trace_01HXYZ",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "参数校验失败",
    "details": {
      "field": "phone"
    }
  }
}
```

### 4.1 GET /api/v1/home

用途：首页首屏聚合接口。

请求参数：无。

成功响应示例：

```json
{
  "success": true,
  "traceId": "trace_home_001",
  "data": {
    "hero": {
      "title": "把附近的校园活动，变成今天就能出发的社交链接",
      "subtitle": "今晚就能去，附近就能到。",
      "locationLabel": "上海 · 杨浦",
      "stats": ["今日推荐 12 场", "附近 2km 内", "可即时报名 8 场"],
      "primaryActionLabel": "看看附近活动",
      "secondaryActionLabel": "查看报名进度"
    },
    "scenes": [
      {
        "id": "scene-1",
        "title": "附近热场",
        "subtitle": "快速浏览 2km 内活动",
        "icon": "📍",
        "targetPath": "/pages/map/index"
      }
    ],
    "nearby": [
      {
        "id": "act-001",
        "title": "操场夜跑搭子局",
        "summary": "晚饭后 5km 轻社交夜跑，新人也能跟上。",
        "organizer": "同济运动联盟",
        "district": "同济大学四平路校区",
        "locationName": "本部操场北门集合",
        "distanceKm": 0.9,
        "startAt": "今晚 19:30",
        "signupCount": 24,
        "tags": ["低门槛", "运动社交", "女生友好"],
        "status": "报名中",
        "accentColor": "#1b9c85"
      }
    ],
    "feed": [
      {
        "id": "feed-1",
        "title": "本周值得报名",
        "description": "围绕破冰效率高的活动做了一轮精选。",
        "actionLabel": "去看详情",
        "tone": "warm",
        "activityId": "act-002"
      }
    ]
  }
}
```

### 4.2 GET /api/v1/map/snapshot

用途：地图页首屏聚合接口。

请求参数：

- `lat?: number`
- `lng?: number`
- `radiusKm?: number`
- `keyword?: string`
- `category?: string`

成功响应示例：

```json
{
  "success": true,
  "traceId": "trace_map_001",
  "data": {
    "provider": "wechat-native",
    "providerLabel": "微信原生地图 + 腾讯位置服务",
    "location": {
      "city": "上海",
      "district": "杨浦",
      "label": "同济大学四平路校区",
      "point": {
        "latitude": 31.2851,
        "longitude": 121.5037
      }
    },
    "viewport": {
      "latitude": 31.2851,
      "longitude": 121.5037,
      "scale": 14
    },
    "fallbackMessage": "当前正在展示附近活动快照。",
    "chips": [
      { "key": "radius-1.5", "label": "1.5km", "active": true },
      { "key": "all", "label": "全部类型", "active": true },
      { "key": "week", "label": "本周", "active": true }
    ],
    "pins": [
      {
        "activityId": "act-001",
        "title": "操场夜跑搭子局",
        "status": "报名中",
        "accentColor": "#1b9c85",
        "point": {
          "latitude": 31.2862,
          "longitude": 121.5031
        }
      }
    ],
    "activities": [
      {
        "id": "act-001",
        "title": "操场夜跑搭子局",
        "summary": "晚饭后 5km 轻社交夜跑，新人也能跟上。",
        "organizer": "同济运动联盟",
        "district": "同济大学四平路校区",
        "locationName": "本部操场北门集合",
        "distanceKm": 0.9,
        "startAt": "今晚 19:30",
        "signupCount": 24,
        "tags": ["低门槛", "运动社交", "女生友好"],
        "status": "报名中",
        "accentColor": "#1b9c85"
      }
    ]
  }
}
```

错误码：

- `LOCATION_DENIED`
- `MAP_PROVIDER_UNAVAILABLE`
- `VALIDATION_ERROR`

### 4.3 GET /api/v1/activities/:activityId

用途：活动详情页。

路径参数：

- `activityId: string`

成功响应示例：

```json
{
  "success": true,
  "traceId": "trace_detail_001",
  "data": {
    "id": "act-001",
    "title": "操场夜跑搭子局",
    "summary": "晚饭后 5km 轻社交夜跑，新人也能跟上。",
    "organizer": "同济运动联盟",
    "district": "同济大学四平路校区",
    "locationName": "本部操场北门集合",
    "distanceKm": 0.9,
    "startAt": "今晚 19:30",
    "signupCount": 24,
    "tags": ["低门槛", "运动社交", "女生友好"],
    "status": "报名中",
    "accentColor": "#1b9c85",
    "feeText": "免费",
    "seatsLeft": 11,
    "hostNote": "第一次来不用紧张，现场会按配速自动分组。",
    "highlights": ["5km 轻松组/进阶组", "结束后自发喝水聊天", "支持一键拉群"],
    "agenda": ["19:20 北门集合", "19:30 热身破冰", "19:40 夜跑出发", "20:30 拉伸收尾"]
  }
}
```

错误码：

- `ACTIVITY_NOT_FOUND`

### 4.4 POST /api/v1/signups

用途：提交报名表单。

请求体：

```json
{
  "activityId": "act-001",
  "name": "林安",
  "phone": "13800000000",
  "campus": "同济大学",
  "emergencyContact": "妈妈 13900000000",
  "note": "第一次参加，希望能认识新朋友"
}
```

成功响应示例：

```json
{
  "success": true,
  "traceId": "trace_signup_001",
  "data": {
    "id": "signup-003",
    "activityId": "act-001",
    "activityTitle": "操场夜跑搭子局",
    "submittedAt": "2026-03-17T12:30:00+08:00",
    "scheduleLabel": "今晚 19:30",
    "status": "待审核"
  }
}
```

错误码：

- `ACTIVITY_NOT_FOUND`
- `SIGNUP_CLOSED`
- `VALIDATION_ERROR`
- `DUPLICATE_SIGNUP`

### 4.5 GET /api/v1/me/profile

用途：我的页头部聚合信息。

成功响应示例：

```json
{
  "success": true,
  "traceId": "trace_profile_001",
  "data": {
    "id": "user-001",
    "nickname": "阿琳",
    "city": "上海",
    "tagline": "喜欢低门槛的城市漫游、摄影和轻运动。",
    "avatarText": "AL",
    "signupCount": 6,
    "savedCount": 14,
    "upcomingCount": 2
  }
}
```

错误码：

- `UNAUTHORIZED`

## 4.1 Non-Functional Requirements

- 性能预算：首页、地图、详情、我的首屏接口 P95 小于 500ms
- 可靠性：地图 provider 异常时，地图快照接口必须降级返回缓存或静态兜底文案
- 观测指标：记录请求耗时、provider 耗时、provider 失败率、报名成功率、错误码分布
- 限流策略：地图 provider 调用做 IP/User 双维度限流，前端热门接口做用户级节流
- 缓存策略：首页聚合缓存 30-60 秒；地图 POI 和逆地理编码按坐标格子缓存

## 5. Risk Register

1. 地图 provider 配额不足导致搜索或逆地理编码失败
   缓解：做缓存、限流、降级文案和 provider adapter 预留
2. 报名接口被重复提交
   缓解：前端按钮防重 + 服务端幂等校验
3. 活动详情与列表数据不一致
   缓解：详情页以详情接口为准，列表可短缓存
4. 小程序登录态未稳住导致我的页接口频繁 401
   缓解：把登录态中间件放在接口网关前，前端统一处理重试与登录引导
5. 地图快照聚合过重导致响应慢
   缓解：活动列表、pins、位置摘要拆内部查询并做缓存

## 6. Rollout Plan

1. Mock 对齐阶段：按本文档把前端 mock 字段与后端 DTO 对齐
2. P0 联调阶段：先接 `home`、`map/snapshot`、`activities/:id`、`signups`、`me/profile`
3. 降级上线阶段：地图 provider 不稳定时仍允许首页、详情、报名、我的主链路上线
4. 回滚策略：地图 provider adapter 和聚合接口都支持切回 mock/static fallback
