# LinkHome 后端实施清单

## 1. Work Breakdown

### Task 1: 确认 P0 DTO 与错误码

- Input：`docs/backend-api-v1.md`
- Output：后端 DTO、枚举、统一错误码常量
- Owner Role：后端
- Risk Flag：低

### Task 2: 落活动与报名基础表

- Input：活动详情字段、报名字段、我的资料字段
- Output：`activities`、`activity_schedules`、`activity_tags`、`signups`、`users`、`user_profiles`
- Owner Role：后端 / DBA
- Risk Flag：中

### Task 3: 实现 P0 聚合查询

- Input：首页 / 地图 / 详情 / 我的资料接口契约
- Output：`GET /api/v1/home`、`GET /api/v1/map/snapshot`、`GET /api/v1/activities/:activityId`、`GET /api/v1/me/profile`
- Owner Role：后端
- Risk Flag：中

### Task 4: 实现报名写链路

- Input：`POST /api/v1/signups` 契约
- Output：表单校验、幂等校验、写库、回包
- Owner Role：后端
- Risk Flag：高

### Task 5: 接地图 provider adapter

- Input：腾讯位置服务 key、限流策略、缓存策略
- Output：统一 provider adapter、缓存、降级逻辑
- Owner Role：后端
- Risk Flag：高

### Task 6: 前后端 P0 联调

- Input：P0 接口服务
- Output：首页、地图、详情、报名、我的主链路联调通过
- Owner Role：前端 / 后端
- Risk Flag：中

### Task 7: 补 P1 搜索和设置链路

- Input：P1 接口清单
- Output：`GET /api/v1/activities`、`GET /api/v1/activities/:activityId/signup-draft`、`GET /api/v1/me/signups`、`GET /api/v1/me/message-settings`、`PUT /api/v1/me/message-settings`
- Owner Role：后端
- Risk Flag：中

## 2. Dependency Graph

顺序关系：

1. DTO / 错误码
2. 基础表
3. P0 读接口
4. P0 写接口
5. provider adapter
6. 前后端联调
7. P1 能力补齐

可并行项：

- Task 1 和数据库建模评审可以并行
- Task 3 的 `home`、`detail`、`me/profile` 可以并行
- Task 5 的 provider adapter 可以在 P0 基础表稳定后独立推进

关键依赖：

- `signups` 依赖活动表和用户表
- `map/snapshot` 依赖 provider adapter 或静态 fallback
- 联调必须依赖统一错误码和 traceId

## 2.1 Critical Path

关键路径：

1. DTO 定稿
2. 数据表落地
3. 详情接口
4. 报名提交
5. 我的资料
6. 地图快照
7. 主链路联调

缓冲策略：

- 地图 provider 若阻塞，可先让 `map/snapshot` 返回 mock/static fallback
- 登录态未接完时，`me/profile` 可先接临时测试用户

## 3. Definition Of Done

每个任务统一满足：

- Code Done：代码合并到主干，接口符合契约
- Test Done：至少覆盖参数校验、成功路径、主要失败路径
- Review Done：接口字段、错误码、traceId 通过联调评审
- Observability Done：关键接口有耗时日志、错误日志、traceId

## 4. Execution Order

推荐顺序：

1. 先类型与契约
2. 再 mock 与 provider 适配
3. 再 P0 读写接口
4. 再地图能力和搜索能力
5. 最后做异常态、监控和性能收尾

## 5. Milestones

### M1: P0 契约冻结

可验收产物：

- 接口文档冻结
- 错误码和 DTO 常量确定
- 数据表草案确定

### M2: 主链路服务可调通

可验收产物：

- `home`
- `activities/:activityId`
- `signups`
- `me/profile`

### M3: 地图与搜索能力上线准备

可验收产物：

- `map/snapshot`
- provider adapter
- 缓存和限流
- P1 接口排期明确

## 6. 联调顺序建议

1. 首页
2. 活动详情
3. 报名提交
4. 我的资料
5. 地图快照
6. 搜索和我的报名
