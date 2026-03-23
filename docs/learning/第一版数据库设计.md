# LinkHome 后端学习笔记 04

## 主题

如果要把 LinkHome 从内存数据迁移到数据库，第一批表应该怎么设计，以及这些表分别服务于哪些页面和接口。

## 1. 先说一个最重要的原则

数据库设计不是“想到什么就建什么表”。

更合理的方式是：

1. 先看当前产品主链路需要什么数据
2. 再看哪些数据必须长期保存
3. 再看哪些实体是核心对象
4. 最后再决定表结构和关联关系

也就是说，数据库表应该从业务主链路长出来，而不是反过来让业务去适配表。

## 2. 对 LinkHome 来说，第一批最核心的实体是什么

如果只看当前已经在做的 A 端主链路，其实最核心的只有 4 类实体：

1. 用户
2. 活动
3. 报名
4. 用户消息设置

你可以先把它们理解成：

- 用户是谁
- 有哪些活动
- 谁报了哪个活动
- 用户希望收到哪些提醒

## 3. 第一批推荐的表

如果我们按“最小可用 + 后续可扩展”的方式设计，第一批建议从这 6 张表开始：

1. `users`
2. `user_profiles`
3. `activities`
4. `activity_tags`
5. `activity_schedules`
6. `signups`

如果把消息设置也一起算上，可以再加：

7. `user_message_settings`

## 4. 每张表分别是干什么的

### 4.1 `users`

这张表回答的是：

`系统里有哪些用户`

建议先放最稳定、最基础的身份字段，比如：

- `id`
- `wechat_open_id` 或后续登录标识
- `created_at`
- `updated_at`

这张表不要一开始塞太多资料字段，因为“身份”和“资料”其实是两层概念。

### 4.2 `user_profiles`

这张表回答的是：

`这个用户对外展示的资料是什么`

比如：

- `user_id`
- `nickname`
- `city`
- `tagline`
- `avatar_text`

为什么要把它和 `users` 分开？

因为用户身份字段相对稳定，资料字段更容易变动。拆开之后会更清晰，也更利于后续扩展。

### 4.3 `activities`

这张表回答的是：

`系统里有哪些活动`

它是 LinkHome 最核心的业务表之一。

建议第一批字段包括：

- `id`
- `title`
- `summary`
- `organizer_name`
- `district`
- `location_name`
- `latitude`
- `longitude`
- `status`
- `accent_color`
- `fee_text`
- `seats_total`
- `seats_left`
- `host_note`
- `created_at`
- `updated_at`

你可以把它理解成“活动本体”。

### 4.4 `activity_tags`

这张表回答的是：

`一个活动有哪些标签`

比如：

- 低门槛
- 运动社交
- 女生友好

为什么不直接把标签用字符串塞进 `activities` 表？

因为标签天然是“一对多”关系。  
一个活动有多个标签，把它拆出来更规范，也更利于搜索和筛选。

建议字段：

- `id`
- `activity_id`
- `tag_name`

### 4.5 `activity_schedules`

这张表回答的是：

`这个活动什么时候开始`

为什么要单独拆表？

因为以后一个活动很可能不止一个时间点。  
比如：

- 同一个活动有多场次
- 同一个活动支持多天日程

第一批即便你现在只有一个时间点，也建议按可扩展方式设计。

建议字段：

- `id`
- `activity_id`
- `start_at`
- `display_label`

### 4.6 `signups`

这张表回答的是：

`谁报名了哪个活动`

这是报名链路的核心表。

建议字段：

- `id`
- `activity_id`
- `user_id`
- `name`
- `phone`
- `campus`
- `emergency_contact`
- `note`
- `status`
- `submitted_at`

注意这里为什么还要保留 `name`、`phone` 这些字段，而不是完全从用户资料里取？

因为报名表单是“某次报名当时提交的快照”。  
如果用户后面改了个人资料，历史报名记录不应该被篡改。

### 4.7 `user_message_settings`

这张表回答的是：

`这个用户开启了哪些消息提醒`

建议字段：

- `id`
- `user_id`
- `setting_key`
- `enabled`
- `updated_at`

它主要服务于“消息设置页”和后续的订阅消息逻辑。

## 5. 这些表之间是什么关系

最核心的关系是：

- 一个 `user` 对应一个 `user_profile`
- 一个 `activity` 对应多个 `activity_tags`
- 一个 `activity` 对应多个 `activity_schedules`
- 一个 `user` 可以有多个 `signups`
- 一个 `activity` 也可以有多个 `signups`
- 一个 `user` 可以有多条 `user_message_settings`

如果用口语化表达：

- 用户可以报名很多活动
- 一个活动也会被很多用户报名
- 一个活动本身还带标签和时间安排

## 6. 这些表分别对应当前哪些页面

### 首页

主要依赖：

- `activities`
- `activity_tags`
- `activity_schedules`

### 地图页

主要依赖：

- `activities`
- `activity_tags`
- `activity_schedules`

地图页额外需要：

- `latitude`
- `longitude`

### 活动详情页

主要依赖：

- `activities`
- `activity_tags`
- `activity_schedules`

### 报名页

主要依赖：

- `activities`
- `signups`
- `users`
- `user_profiles`

### 我的页

主要依赖：

- `users`
- `user_profiles`
- `signups`

### 消息设置页

主要依赖：

- `user_message_settings`

## 7. 这些表分别对应当前哪些接口

### `GET /api/v1/home`

主要查：

- `activities`
- `activity_tags`
- `activity_schedules`

### `GET /api/v1/map/snapshot`

主要查：

- `activities`
- `activity_tags`
- `activity_schedules`

### `GET /api/v1/activities/:activityId`

主要查：

- `activities`
- `activity_tags`
- `activity_schedules`

### `POST /api/v1/signups`

主要写：

- `signups`

主要读：

- `activities`
- `users`

### `GET /api/v1/me/profile`

主要查：

- `users`
- `user_profiles`
- `signups`

### `GET /api/v1/me/message-settings`

主要查：

- `user_message_settings`

## 8. 为什么不是一开始就建很多表

因为现在项目还没进入：

- B 端发布
- 审核流
- 核销流
- 数据看板
- 权限分层

如果一开始就把所有可能想到的表都建出来，会有两个问题：

1. 复杂度过高，你会很难学明白
2. 很多表是基于未来猜测，不一定真的适合最终业务

所以对你现在最好的方式是：

先把 A 端主链路最需要的表建扎实。

## 9. 如果未来要扩展，还可能补什么表

后面大概率会继续长出这些表：

- `organizer_profiles`
- `activity_checkins`
- `activity_reviews`
- `activity_favorites`
- `message_deliveries`
- `audit_logs`
- `admin_users`

但这些都不是现在的第一优先级。

## 10. 这一课你要记住的一句话

数据库设计的核心，不是“把字段列完整”。

真正核心是：

让表结构准确表达当前业务主链路，同时给未来扩展留下空间。

## 11. 对 LinkHome 当前最合理的第一步

如果我们下一步真的开始做数据库，我建议第一步不是立刻写代码，而是：

1. 先把这 6 到 7 张表的字段草案定下来
2. 再决定 PostgreSQL 还是 MySQL
3. 再决定 Prisma schema 怎么写

这样你会更清楚自己在做什么，而不是机械照着工具生成代码。

## 12. 下一课

下一步最值得学的是：

`这些表在 Prisma 里会长什么样，以及 Prisma 到底是怎么把数据库结构变成代码的`

