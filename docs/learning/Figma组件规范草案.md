# 邻聚里 MVP Figma 组件规范草案

这份文档是连接“视觉方向”和“高保真页面”的中间层。

它的作用是：

1. 统一组件长什么样
2. 统一组件怎么命名
3. 统一组件有哪些状态
4. 统一组件在哪些页面里出现

当前这份规范不是最终 Design System，而是为 MVP 原型和高保真首页 / 地图页服务的轻量版组件规则。

## 1. 设计前提

当前项目的视觉基底已经比较明确：

- 浅色背景
- 青绿色主色
- 暖色点缀
- 大圆角卡片
- 柔和阴影
- 轻渐变
- PingFang SC 字体

所以组件规范要做的不是推翻，而是统一收口。

## 2. 组件分层

建议把组件分成 4 层：

1. 页面骨架组件
2. 内容展示组件
3. 操作组件
4. 状态反馈组件

### 2.1 页面骨架组件

- `TopNav`
- `BottomNav`
- 页面容器 `page-shell`

### 2.2 内容展示组件

- `HeroCard`
- `SceneEntry`
- `NearbyCard`
- `FeedCard`
- `SettingRow`

### 2.3 操作组件

- `primary-button`
- `secondary-button`
- `ghost-button`
- `pill`

### 2.4 状态反馈组件

- `StatusCard`
- `FormField`

## 3. 通用设计 Tokens

这部分和当前 `src/app.vue` 的变量保持一致。

### 3.1 颜色

- 背景：`--lh-bg`
- 表面：`--lh-surface`
- 弱表面：`--lh-surface-muted`
- 边框：`--lh-border`
- 主文字：`--lh-text`
- 次文字：`--lh-text-muted`
- 主色：`--lh-primary`
- 主色强调：`--lh-primary-strong`
- 主色浅底：`--lh-primary-soft`
- 暖色：`--lh-warm`
- 暖色强调：`--lh-warm-strong`
- 警告：`--lh-warning`
- 错误：`--lh-danger`
- 成功：`--lh-success`

### 3.2 圆角

- `--lh-radius-xxl`
- `--lh-radius-xl`
- `--lh-radius-lg`
- `--lh-radius-md`

### 3.3 阴影

- `--lh-shadow`

### 3.4 字体

- 中文字体：`PingFang SC`
- 备选字体：`Hiragino Sans GB`
- 基本文字颜色：`#131B36`

## 4. 页面骨架组件

### 4.1 `TopNav`

#### 目的

统一每个页面的顶部导航和返回行为。

#### 组成

- 状态栏留白
- 左侧返回区
- 中间标题区
- 可选副标题

#### 使用页面

- 首页
- 地图页
- 搜索结果页
- 活动详情页
- 报名表单页
- 报名成功页
- 我的主页
- 我的报名页
- 消息设置页

#### 变体

- `showBack = false`：适用于首页、地图、我的
- `showBack = true`：适用于二级页面

#### 设计规则

- 标题要短
- 副标题只做辅助说明
- 返回区要明显可点

### 4.2 `BottomNav`

#### 目的

承接 C 端一级入口。

#### 组成

- 首页
- 地图
- 我的

#### 使用页面

- 首页
- 地图页
- 我的主页

#### 设计规则

- 只保留 3 个一级入口
- 当前态必须清楚
- 不要把底部导航做得过高或太重

## 5. 内容组件

### 5.1 `HeroCard`

#### 目的

首页主推区，负责建立第一眼印象。

#### 结构

- badge
- title
- subtitle
- location
- stats chips
- primary action
- secondary action

#### 使用场景

- 首页首屏

#### 视觉规则

- 卡片要比普通内容更有情绪
- 主按钮和次按钮要形成强对比
- stats 作为补充信息，不要抢标题

### 5.2 `SceneEntry`

#### 目的

轻量分类入口，用于首页场景导航。

#### 结构

- title
- subtitle
- 进入提示

#### 使用场景

- 首页场景入口 2 x 2 网格

#### 视觉规则

- 轻
- 简
- 一眼可读

### 5.3 `NearbyCard`

#### 目的

承接活动列表和活动搜索结果。

#### 结构

- 顶部色块或 banner
- 状态标签
- title
- organizer
- time
- summary
- location
- distance
- tags

#### 使用场景

- 首页附近活动
- 地图页附近活动列表
- 搜索结果列表

#### 视觉规则

- 信息密度可以高一点
- 但必须保证扫读友好
- 标签不要太多，保留 2 个最重要的

### 5.4 `FeedCard`

#### 目的

首页推荐动态区的轻内容卡。

#### 结构

- cover
- tag
- time
- title
- description
- action

#### 使用场景

- 首页推荐动态

#### 视觉规则

- 作为次级内容，不要比活动卡更抢眼
- 适合轻情绪化处理

### 5.5 `SettingRow`

#### 目的

承接“我的”页功能入口和消息设置开关。

#### 结构

- title
- description
- value 或 switch

#### 使用场景

- 我的主页入口
- 消息设置列表

#### 视觉规则

- 用于配置和跳转都要清楚
- switch 态和 link 态不要混淆

## 6. 操作组件

### 6.1 主按钮 `primary-button`

#### 用途

页面最重要的行动，例如：

- 看看附近活动
- 去填写报名表
- 提交报名

#### 规则

- 只有一个主动作时，才用主按钮
- 不要一页放太多主按钮

### 6.2 次按钮 `secondary-button`

#### 用途

次级回流动作，例如：

- 查看报名进度
- 返回首页
- 去搜索结果页

#### 规则

- 只做辅助动作
- 视觉重量明显低于主按钮

### 6.3 轻按钮 `ghost-button`

#### 用途

状态卡、提示卡、次级回退操作。

#### 规则

- 不要和主按钮竞争
- 更适合错误态和说明区

### 6.4 `pill`

#### 用途

状态标签、筛选标签、统计标签。

#### 规则

- 短词
- 轻量
- 不要承载太长文案

## 7. 状态反馈组件

### 7.1 `StatusCard`

#### 用途

统一展示 loading、error、success、warning、info 这几类反馈。

#### 状态

- `info`
- `success`
- `warning`
- `error`

#### 使用场景

- 首页加载中
- 地图定位失败
- 详情失败
- 报名失败
- 我的资料加载中
- 消息设置保存中

#### 设计规则

- 标题要短
- 说明要明确下一步
- 如果需要操作，就加一个按钮

### 7.2 `FormField`

#### 用途

承接报名表单输入。

#### 类型

- `text`
- `number`
- `textarea`

#### 使用场景

- 报名表单页

#### 设计规则

- label 要清楚
- placeholder 要具体
- textarea 只在必要时使用

## 8. 页面到组件的映射

### 8.1 首页

- `TopNav`
- `HeroCard`
- `SceneEntry`
- `NearbyCard`
- `FeedCard`
- `BottomNav`
- `StatusCard`

### 8.2 地图页

- `TopNav`
- `StatusCard`
- `FormField`
- `NearbyCard`
- `BottomNav`

### 8.3 活动详情页

- `TopNav`
- `StatusCard`
- 普通内容卡
- 主按钮 / 次按钮

### 8.4 报名表单页

- `TopNav`
- `FormField`
- `StatusCard`
- 主按钮

### 8.5 我的主页

- `TopNav`
- 自定义用户信息卡
- 统计卡
- `SettingRow`
- `BottomNav`

### 8.6 我的报名页

- `TopNav`
- `StatusCard`
- 报名记录卡片

### 8.7 消息设置页

- `TopNav`
- `SettingRow`
- `StatusCard`

## 9. 命名建议

Figma 组件命名建议和代码保持一致：

- `TopNav`
- `BottomNav`
- `HeroCard`
- `SceneEntry`
- `NearbyCard`
- `FeedCard`
- `StatusCard`
- `FormField`
- `SettingRow`

如果后面要做更细的变体，再按以下方式扩展：

- `Button/Primary`
- `Button/Secondary`
- `Button/Ghost`
- `Pill/Default`
- `Pill/Active`

## 10. 不建议的组件化方式

- 不建议把所有东西都做成单一超大卡片
- 不建议把页面级结构和内容级组件混在一起
- 不建议一开始就把组件拆得过细
- 不建议在 MVP 阶段为了“设计系统感”过早过度抽象

## 11. 当前阶段的落地建议

如果要给高保真页面开画，建议优先把这几类组件先定下来：

1. `TopNav`
2. `HeroCard`
3. `NearbyCard`
4. `StatusCard`
5. `FormField`
6. `SettingRow`
7. `Button` 三态
8. `Pill`
9. `BottomNav`

这 9 个组件足够支撑当前 MVP 的主要页面。

