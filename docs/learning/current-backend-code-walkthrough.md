# LinkHome 后端学习笔记 10

## 主题

基于当前真实代码，走读 LinkHome 后端现在最重要的 3 条主链路。

## 1. 先看总入口：app.ts 负责什么

当前后端入口最值得你盯住的是：

- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts)

它的职责不是“把所有业务都做掉”，而是：

- 定义接口路径
- 读取请求参数
- 调用真正的业务/数据库函数
- 把结果包装成统一响应

你可以先把它理解成“总调度台”。

### 重点看 3 个位置

活动列表：
- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L140)

活动详情：
- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L170)

报名提交：
- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L194)

这 3 个接口已经不是纯内存逻辑了，而是优先走数据库。

## 2. 活动列表这条链路到底怎么流动

请求从这里进来：

- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L140)

代码先把 `page`、`pageSize`、`keyword`、`status`、`district` 整理成 `params`。

然后调用：

- [activity-repository.ts](/Users/rvz/Projects/LinkHome/server/src/activity-repository.ts#L55)

这里是数据库仓储层，真正负责：

- 把前端筛选条件翻译成 Prisma 查询条件
- 处理分页
- 同时查 `items` 和 `total`

### 你现在要重点看哪几行

状态映射：
- [activity-repository.ts](/Users/rvz/Projects/LinkHome/server/src/activity-repository.ts#L15)

这段是在做：

- 前端中文状态 -> 数据库英文枚举

Prisma 查询条件：
- [activity-repository.ts](/Users/rvz/Projects/LinkHome/server/src/activity-repository.ts#L71)

这里你会看到：

- 标题模糊搜索
- 简介模糊搜索
- 组织者模糊搜索
- 校区模糊搜索
- 标签表的关系查询

分页和总数：
- [activity-repository.ts](/Users/rvz/Projects/LinkHome/server/src/activity-repository.ts#L123)

这里用的是：

- `count`
- `findMany`
- `skip`
- `take`

这就是一个标准列表接口的后端写法。

## 3. 活动详情这条链路到底怎么流动

请求从这里进来：

- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L170)

先校验 `activityId` 是否存在，然后调用：

- [activity-repository.ts](/Users/rvz/Projects/LinkHome/server/src/activity-repository.ts#L151)

这里做的是单条查询：

- 根据活动 id 查数据库
- 顺便把标签和时间安排一起带出来

### 你要重点看的一点

这里不是直接把数据库结果原样返回，而是经过了一层转换：

- [activity-repository.ts](/Users/rvz/Projects/LinkHome/server/src/activity-repository.ts#L25)

这说明数据库字段名和前端页面字段名，不一定要完全一样。

这是后端里很重要的意识：

数据库是数据库的模型，

接口返回是接口返回的模型。

两者可以有关联，但不必完全绑定死。

## 4. 报名提交这条链路到底怎么流动

请求从这里进来：

- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L194)

第一步不是立刻写数据库，而是先做请求校验：

- [validators.ts](/Users/rvz/Projects/LinkHome/server/src/validators.ts)

这里负责：

- 判断字段是否为空
- 校验手机号格式

校验通过后，路由调用：

- [signup-repository.ts](/Users/rvz/Projects/LinkHome/server/src/signup-repository.ts#L23)

### 这段代码里最关键的 4 个步骤

确保当前开发用户存在：
- [signup-repository.ts](/Users/rvz/Projects/LinkHome/server/src/signup-repository.ts#L24)

检查是否重复报名：
- [signup-repository.ts](/Users/rvz/Projects/LinkHome/server/src/signup-repository.ts#L52)

扣减名额并增加报名人数：
- [signup-repository.ts](/Users/rvz/Projects/LinkHome/server/src/signup-repository.ts#L68)

创建报名记录：
- [signup-repository.ts](/Users/rvz/Projects/LinkHome/server/src/signup-repository.ts#L89)

这些步骤被包进了同一个事务里：
- [signup-repository.ts](/Users/rvz/Projects/LinkHome/server/src/signup-repository.ts#L35)

这就是“写路径”和“读路径”最大的区别之一。

## 5. 为什么报名成功后还会去改 mock 数据

这个逻辑在：

- [app.ts](/Users/rvz/Projects/LinkHome/server/src/app.ts#L197)
- [data.ts](/Users/rvz/Projects/LinkHome/server/src/data.ts#L522)

这是为了兼容当前迁移阶段。

因为现在：

- 报名已经写数据库了
- 但 `我的报名`、部分资料统计、部分页面还没有全部从数据库读

如果不把成功结果同步回 mock 状态，前端一些地方暂时会表现得像“没报名成功”。

所以你可以把这段逻辑理解成：

迁移期兼容层。

## 6. 你现在最应该形成的代码阅读顺序

以后你看到一个接口，不要一上来就从上往下全扫。

建议按这个顺序看：

1. 路由入口在不在 `app.ts`
2. 参数校验是不是在 `validators.ts`
3. 数据库查询/写入是不是在某个 `repository.ts`
4. 还有没有 fallback 到 `data.ts`
5. 最后再去看测试文件

## 7. 当前你已经可以明确说出的后端结构

如果现在有面试官问你：

“你这个项目后端是怎么组织的？”

你已经可以回答成这样：

- `app.ts` 负责路由和调度
- `validators.ts` 负责请求校验
- `activity-repository.ts` 和 `signup-repository.ts` 负责数据库读写
- `prisma.ts` 负责数据库客户端单例
- `data.ts` 在迁移期提供 mock fallback 和兼容状态同步

这就不再是泛泛而谈了。
