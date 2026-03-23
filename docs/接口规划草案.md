# LinkHome 接口规划草案

## 目标

先把首页、地图、详情、报名、我的这条主链路的接口边界定下来，后端可以按聚合接口优先交付，前端只替换 service。

## 推荐分组

### 1. 首页

`GET /api/v1/home`

返回：

- hero 信息
- scene 入口
- nearby 活动列表
- feed 动态列表

### 2. 地图

`GET /api/v1/map/snapshot`

查询参数：

- `lat`
- `lng`
- `radiusKm`
- `keyword`
- `category`

返回：

- provider
- location
- chips
- activities
- fallbackMessage

`GET /api/v1/map/poi/search`

查询参数：

- `keyword`
- `city`
- `lat`
- `lng`

返回：

- poi 列表
- 建议展示文案

`GET /api/v1/map/geocode`

查询参数：

- `address`

`GET /api/v1/map/regeo`

查询参数：

- `lat`
- `lng`

### 3. 活动

`GET /api/v1/activities`

查询参数：

- `keyword`
- `status`
- `district`
- `page`
- `pageSize`

`GET /api/v1/activities/:activityId`

返回：

- 基础信息
- 亮点
- agenda
- seatsLeft
- feeText
- hostNote

### 4. 报名

`GET /api/v1/activities/:activityId/signup-draft`

返回：

- 默认表单草稿

`POST /api/v1/signups`

请求体：

- `activityId`
- `name`
- `phone`
- `campus`
- `emergencyContact`
- `note`

`GET /api/v1/me/signups`

### 5. 用户中心

`GET /api/v1/me/profile`

`GET /api/v1/me/message-settings`

`PUT /api/v1/me/message-settings`

## 地图接口的后端职责

地图相关接口建议由后端统一聚合：

1. 读取微信端上报的位置参数
2. 调高德 Web Service
3. 统一返回前端需要的字段
4. 屏蔽地图供应商差异
5. 做 key、限流、缓存和降级控制

## 第一批优先实现

1. `GET /api/v1/home`
2. `GET /api/v1/map/snapshot`
3. `GET /api/v1/activities/:activityId`
4. `POST /api/v1/signups`
5. `GET /api/v1/me/profile`

## 前后端字段对齐建议

前端当前类型文件：

- `/Users/rvz/Projects/LinkHome/src/types/domain.ts`
- `/Users/rvz/Projects/LinkHome/src/types/map.ts`

后端建 DTO 时，建议优先按这两个文件对齐，避免重复返工。
