# LinkHome 后端学习笔记 13

## 主题

为什么消息设置很适合作为“整块迁库”的配置型数据，以及这次 Prisma 读写是怎么落地的。

## 1. 为什么先迁消息设置

消息设置和活动、报名不一样。

它的特点是：

- 数据量很小
- 结构稳定
- 按用户隔离
- 不涉及复杂统计
- 不涉及高并发名额扣减

所以它非常适合作为“配置型数据”整块迁进数据库。

## 2. 这次新增了什么

新增文件：

- `server/src/message-settings-repository.ts`

它负责两件事：

1. `listMessageSettingsByUserId`
2. `saveMessageSettingsByUserId`

也就是说：

消息设置现在的数据库读写已经不再散落在路由里，而是有了自己的仓储层。

## 3. 为什么这里要做 key 映射

前端当前用的是：

- `activity-start`
- `review-status`
- `friend-match`

数据库里存的是：

- `ACTIVITY_START`
- `REVIEW_STATUS`
- `FRIEND_MATCH`

所以这里做了双向映射：

- 前端 key -> 数据库枚举
- 数据库枚举 -> 前端 key + 标题 + 描述

这个映射层的好处是：

- 数据库更稳定
- 前端展示文案更灵活
- 双方不必强行共享完全同一套命名

## 4. 为什么更新时用 upsert

消息设置这类数据，很适合用 upsert。

原因是前端不需要关心：

- 这条设置以前有没有
- 是新建还是更新

后端直接做：

- 有就更新
- 没有就创建

这能明显降低前后端协作复杂度。

## 5. 当前这条链路的代码流动

读取：

- `app.ts` 收到 `GET /api/v1/me/message-settings`
- 调 `message-settings-repository.ts`
- 如果数据库能读到，就直接返回数据库结果
- 如果数据库当前不可达，回退到 mock

更新：

- `app.ts` 收到 `PUT /api/v1/me/message-settings`
- 先做请求结构校验
- 再调仓储层 `saveMessageSettingsByUserId`
- 写库成功后，再同步更新 mock 状态

## 6. 这一步你最该记住的一句话

不是所有数据库读写都像“报名”那样复杂。

有些配置型数据最重要的不是事务和并发，

而是：

把命名映射、更新策略和回退路径设计清楚。
