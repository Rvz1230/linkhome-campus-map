# LinkHome 发布工作台 section 拆分与数据流

## 这是什么

当前发布工作台已经不是一个单独的大表单页了，而是一个“路由壳子 + 工作台编排器 + 多个 section 组件”的结构。

现在的关键文件是：

- [pages/publish/index.vue](/Users/rvz/Projects/LinkHome/src/pages/publish/index.vue)
- [PublishWorkbench.vue](/Users/rvz/Projects/LinkHome/src/components/publish/PublishWorkbench.vue)
- [PublishApplicationSection.vue](/Users/rvz/Projects/LinkHome/src/components/publish/PublishApplicationSection.vue)
- [PublishBaseInfoSection.vue](/Users/rvz/Projects/LinkHome/src/components/publish/PublishBaseInfoSection.vue)
- [PublishConfigSection.vue](/Users/rvz/Projects/LinkHome/src/components/publish/PublishConfigSection.vue)
- [PublishStatusSection.vue](/Users/rvz/Projects/LinkHome/src/components/publish/PublishStatusSection.vue)

## 为什么要这样拆

### 1. 页面层要保持薄

`pages/publish/index.vue` 只负责接页面生命周期，把 `onShow` 转发给工作台组件。

这样做的好处是：

- 路由页更好读
- 后面接活动 CRUD 或审核流时，不会把路由层越堆越重
- 页面生命周期和业务状态分开了

### 2. 工作台层要负责状态和编排

`PublishWorkbench.vue` 仍然是这页的总控：

- 维护本地草稿
- 请求远端发布申请状态
- 计算完成度和校验结果
- 决定保存、提交、滚动到哪一段

它不再负责每个输入框的布局细节。

### 3. section 层要只管自己的职责

现在每个 section 组件都只负责一段明确内容：

- `PublishApplicationSection` 负责主体申请
- `PublishBaseInfoSection` 负责活动基础信息
- `PublishConfigSection` 负责发布方式、受众、渠道和补充配置

这就是 `props down, events up` 的典型写法。

## 当前请求在代码里是怎么流动的

### 1. 页面显示

当页面进入 `onShow` 时：

- `pages/publish/index.vue` 调用工作台暴露出来的 `handlePageShow()`
- `PublishWorkbench.vue` 先读本地草稿
- 然后再拉一次远端最新发布申请

### 2. 用户编辑表单

用户在某个 section 里输入内容时：

- 子组件里的 `FormField`、`PublishChoiceGroup` 或 `PublishChannelGroup` 触发更新事件
- section 组件把事件继续往上抛
- `PublishWorkbench.vue` 更新自己的 `form` 响应式对象

所以真正的数据源只有一份：父组件里的 `form`。

### 3. 保存和提交

保存草稿时：

- `PublishWorkbench.vue` 把当前 `form` 序列化到 `uni` 存储
- 更新本地状态标签

提交审核时：

- 先跑 `applicationErrors` 和 `fieldErrors`
- 如果有问题，就根据 `completionChecks` 找到最先缺内容的 section
- 如果没问题，就调用后端发布方申请接口

## 关键判断写在哪一层

### 路由层

`pages/publish/index.vue` 只管生命周期转发，不管业务判断。

### 工作台层

`PublishWorkbench.vue` 负责：

- 表单状态
- 校验
- 完成度
- 本地草稿
- 远端申请状态
- 滚动定位

### section 层

section 组件只负责展示和字段回传，不做跨 section 的流程判断。

## 这次拆分的一个关键点

`completionChecks` 的顺序和 section 的顺序是对齐的，所以：

- 完成度是怎么涨的，代码里看得出来
- 哪个 section 先缺内容，代码里也能找到

这比把“校验”和“滚动定位”分成两套规则更稳。

## 你以后可以怎么复盘这件事

如果面试官问你“为什么要把一个表单页拆成多个 section 组件”，你可以这样答：

- 路由页保持薄，方便接生命周期
- 工作台负责状态和业务判断
- section 组件只负责一段 UI 和字段回传
- 校验、完成度和滚动定位共用一套顺序，减少维护成本

这就是一个很标准的“页面壳子 -> feature 容器 -> section 组件”演进过程。

## 补充：发布状态 section

`publish-review` 这一块刚开始只是父组件里的一个 `StatusCard`，后来也被单独抽成了 `PublishReviewSection`。

这样做的原因很简单：

- 它和其它 section 一样，都是工作台里稳定的一段
- 抽出来后，父组件更像真正的编排器
- 后续如果要给这一块加埋点、标题或权限判断，不用再回头重排父模板

它本身还是继续复用 `StatusCard`，所以视觉和交互没有变，只是边界更清楚了。

## 补充：活动草稿筛选

活动草稿库现在又多了一层工作流筛选，逻辑上还是同一条“路由壳子 -> 工作台编排器 -> section 组件”的链路，只是数据流更细了。

现在的关键点是：

- `PublishWorkbench` 维护一个单独的 `workflowFilter`
- `PublishActivitySection` 把筛选状态渲染成 chips
- `fetchPublisherActivities()` 负责把 `workflowStatus` 带给后端
- `ALL` 代表“不过滤”，其余值直接对应后端的工作流枚举

这意味着：

1. 页面上看到的筛选标签，和真正请求的参数是一致的
2. 空态不是简单的“没有数据”，而是“当前筛选下没有数据”
3. 用户切换状态后，列表会跟着重新读取，而不是只在前端做假筛选

### 为什么这一步重要

活动一多，发布方最关心的往往不是“总共有多少条”，而是：

- 哪些还在草稿里
- 哪些已经提交待审
- 哪些已经上线
- 哪些被下架了
- 哪些被驳回要重新处理

如果只给一个纯列表，后面再想找某一类状态会越来越慢。把状态直接做成筛选，不只是 UI 更好用，也是把业务状态机明明白白露给用户看。

### 这一步在代码里的分工

- `PublishWorkbench` 负责保存当前筛选值，并把它翻译成查询条件
- `PublishActivitySection` 负责 chips、空态和筛选提示
- `PublishActivityCard` 负责把单条活动的工作流状态讲清楚
- `publisher-activities.ts` 负责把筛选条件对接到真实 API 和本地 fallback

### 以后复盘可以怎么讲

如果以后被问到“为什么活动草稿库要加筛选”，可以直接回答：

- 我们不是在做一个静态列表，而是在展示活动生命周期
- 列表越长，按状态分桶越贴近业务处理习惯
- 前端筛选和后端查询共用一套枚举，能减少假状态和假筛选
- 空态和卡片提示一起补上，用户就能知道当前下一步该做什么
