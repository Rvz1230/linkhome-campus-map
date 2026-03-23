# LinkHome 后端学习笔记 05

## 主题

这些数据库表在 Prisma 里会长什么样，以及 Prisma 到底是怎么把数据库结构变成代码的。

## 1. 先把 Prisma 放对位置

Prisma 不是数据库。

它也不是后端框架。

你可以把它理解成：

- 一套描述数据库结构的方式
- 一套管理数据库变更的工具
- 一套给 Node.js 提供类型安全数据库操作能力的工具

所以它的位置是：

- Fastify：负责接口
- PostgreSQL / MySQL：负责存数据
- Prisma：负责把“数据库结构”和“Node.js 代码”连接起来

## 2. Prisma 到底解决了什么问题

如果没有 Prisma，后端开发者通常要自己处理很多事情：

- 手写 SQL
- 自己维护字段名
- 自己保证查询结果和 TypeScript 类型一致
- 自己管理数据库结构的变更历史

Prisma 帮我们把这些事情整理成更可控的方式。

它主要解决 3 个问题：

1. 用统一方式描述数据表结构
2. 用统一方式管理数据库结构变化
3. 生成类型安全的数据库访问代码

## 3. Prisma 的工作流程，可以先粗暴理解成三步

### 第一步：写 Schema

你先写一份 Prisma schema，描述有哪些表、字段、关系。

这份 schema 更像是“数据库结构蓝图”。

### 第二步：做 Migration

Prisma 会根据 schema 变化，生成数据库迁移。

你可以把 migration 理解成：

“把数据库从旧结构升级到新结构的施工步骤”

### 第三步：生成 Client

Prisma 会生成一套 Node.js 可直接调用的数据库访问代码。

然后你在后端里就可以写类似这样的逻辑：

```ts
const user = await prisma.user.findUnique({
  where: { id: 'user-001' },
})
```

这比你手写 SQL 更容易上手，也更适合你现在这个阶段。

## 4. 在 LinkHome 里，Prisma schema 大概会放什么

如果我们把上一课那几张表翻译成 Prisma，大概会有这些 model：

- `User`
- `UserProfile`
- `Activity`
- `ActivityTag`
- `ActivitySchedule`
- `Signup`
- `UserMessageSetting`

你可以先把 `model` 理解成“数据库表的代码表达”。

## 5. 先看一个最简单的 Prisma model 长什么样

例如 `User` 可以先长成这样：

```prisma
model User {
  id           String   @id @default(cuid())
  wechatOpenId String?  @unique
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  profile         UserProfile?
  signups         Signup[]
  messageSettings UserMessageSetting[]
}
```

你现在不用急着记语法，先理解这几件事：

- `id` 是主键
- `@default(cuid())` 表示默认自动生成 id
- `createdAt` 和 `updatedAt` 是常见基础字段
- 后面那几行表示它和其他表之间的关系

## 6. `UserProfile` 为什么会单独一个 model

它可能会长成这样：

```prisma
model UserProfile {
  id         String   @id @default(cuid())
  userId     String   @unique
  nickname   String
  city       String?
  tagline    String?
  avatarText String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

这里你最应该关注的是：

- `userId` 是它和 `User` 关联的桥
- `@unique` 说明一个用户只对应一份 profile
- `@relation(...)` 表示这是明确的一对一关系

也就是说，Prisma 不只是帮你写字段，还会帮你把表和表之间的关系表达清楚。

## 7. `Activity` 在 Prisma 里为什么会比较大

因为活动本身就是这个项目最核心的业务对象。

它大概会长成这样：

```prisma
model Activity {
  id            String   @id @default(cuid())
  title         String
  summary       String
  organizerName String
  district      String
  locationName  String
  latitude      Float
  longitude     Float
  status        String
  accentColor   String?
  feeText       String?
  seatsTotal    Int?
  seatsLeft     Int?
  hostNote      String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  tags      ActivityTag[]
  schedules ActivitySchedule[]
  signups   Signup[]
}
```

这说明 Prisma model 本质上就是：

“表字段 + 关联关系”的组合表达。

## 8. 标签表和时间表为什么拆开，在 Prisma 里也能看得很清楚

例如标签表：

```prisma
model ActivityTag {
  id         String   @id @default(cuid())
  activityId String
  tagName    String

  activity Activity @relation(fields: [activityId], references: [id], onDelete: Cascade)
}
```

例如时间表：

```prisma
model ActivitySchedule {
  id           String   @id @default(cuid())
  activityId   String
  startAt      DateTime
  displayLabel String

  activity Activity @relation(fields: [activityId], references: [id], onDelete: Cascade)
}
```

这两张表让你很容易看出：

- 一个活动可以有多个标签
- 一个活动也可以有多个时间安排

## 9. `Signup` 是理解 Prisma 关系最值得练手的一张表

它可能会长成这样：

```prisma
model Signup {
  id               String   @id @default(cuid())
  activityId       String
  userId           String
  name             String
  phone            String
  campus           String?
  emergencyContact String?
  note             String?
  status           String
  submittedAt      DateTime @default(now())

  activity Activity @relation(fields: [activityId], references: [id], onDelete: Cascade)
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

这张表很重要，因为它同时连接了：

- 用户
- 活动

所以它是典型的“关联业务表”。

对 LinkHome 来说，这张表决定了：

- 谁报了哪个活动
- 报名时填了什么
- 当前报名状态是什么

## 10. `UserMessageSetting` 为什么适合作为单独表

它可以长成这样：

```prisma
model UserMessageSetting {
  id         String   @id @default(cuid())
  userId     String
  settingKey String
  enabled    Boolean  @default(false)
  updatedAt  DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

它的意义是：

把“消息设置”单独做成一个可以增删扩展的结构，而不是硬塞进 `User` 表。

这样以后增加新消息类型时，结构更灵活。

## 11. Prisma 为什么特别适合你现在这个阶段

因为它能让你把“数据库结构”和“TypeScript 代码”连接起来。

你现在其实最缺的不是“写 SQL 的勇气”，而是：

- 对表结构的清晰认识
- 对关系的稳定理解
- 对数据库变化的可追踪能力

Prisma 正好能在这三点上帮你降低难度。

## 12. Prisma schema 和数据库之间到底是什么关系

你可以这样理解：

- schema：蓝图
- migration：施工记录
- database：建好的房子
- Prisma Client：使用房子的说明书和工具集

这四者不是同一个东西。

很多初学者会混淆它们，所以你一定要分开记。

## 13. 如果以后我们真的接 Prisma，工作顺序会是什么

合理顺序通常是：

1. 先确认第一批表设计
2. 写 Prisma schema
3. 生成 migration
4. 初始化数据库
5. 在后端里引入 Prisma Client
6. 把当前内存数据逻辑一段段迁过去

也就是说，Prisma 不会自动替你完成业务，只是让这件事更清晰、更可控。

## 14. 这一课你最应该记住的一句话

Prisma 的核心价值不是“语法好看”。

它真正的价值是：

把“数据库结构、迁移历史、Node.js 代码”这三件本来容易脱节的事情，尽量保持在同一个体系里。

## 15. 下一课

下一步最值得学的是：

`如果 LinkHome 真要开始上数据库，PostgreSQL 和 MySQL 到底应该怎么选，以及这个选择会影响什么`

