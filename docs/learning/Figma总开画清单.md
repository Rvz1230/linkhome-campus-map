# 邻聚里 MVP Figma 总开画清单

这份文档把前面所有原型、文案、网格、高保真草图和评审顺序收成一份总清单。

如果你现在要真正打开 Figma 开始画，这份就是最适合直接照着执行的文件。

## 1. 文档输入顺序

建议先按这个顺序快速过一遍：

1. [原型输入稿](/Users/rvz/Projects/LinkHome/docs/learning/PRD原型输入稿.md)
2. [low-fi 清单](/Users/rvz/Projects/LinkHome/docs/learning/低保真原型清单.md)
3. [结构草案](/Users/rvz/Projects/LinkHome/docs/learning/原型结构草案.md)
4. [逐帧文案草图](/Users/rvz/Projects/LinkHome/docs/learning/Figma逐帧文案草图.md)
5. [核心页网格草图](/Users/rvz/Projects/LinkHome/docs/learning/核心页网格草图.md)
6. [剩余页面网格与 frame 顺序](/Users/rvz/Projects/LinkHome/docs/learning/剩余页面网格与帧顺序.md)
7. [Figma 评审顺序清单](/Users/rvz/Projects/LinkHome/docs/learning/Figma评审顺序清单.md)
8. [视觉风格方向稿](/Users/rvz/Projects/LinkHome/docs/learning/视觉风格方向稿.md)
9. [Figma 组件规范草案](/Users/rvz/Projects/LinkHome/docs/learning/Figma组件规范草案.md)
10. [首页与地图页高保真草图](/Users/rvz/Projects/LinkHome/docs/learning/首页与地图页高保真草图.md)
11. [详情页与报名页高保真草图](/Users/rvz/Projects/LinkHome/docs/learning/详情页与报名页高保真草图.md)
12. [我的页、我的报名页、消息设置页高保真草图](/Users/rvz/Projects/LinkHome/docs/learning/我的页-我的报名页-消息设置页高保真草图.md)
13. [首页与地图页 frame 级摆放草图](/Users/rvz/Projects/LinkHome/docs/learning/首页与地图页帧级摆放草图.md)

## 2. Figma 文件结构建议

建议一个 Figma 文件里至少分三块：

1. `00-封面与说明`
2. `01-原型`
3. `02-高保真草图`

### 2.1 `00-封面与说明`

放这些内容：

- 项目名称
- 版本号
- 当前阶段说明
- 使用说明
- frame 命名规则

### 2.2 `01-原型`

放这些内容：

- 所有 low-fi frame
- 所有状态 frame
- 主链路跳转箭头

### 2.3 `02-高保真草图`

放这些内容：

- 首页高保真
- 地图页高保真
- 详情页高保真
- 报名页高保真
- 报名成功页高保真
- 我的页高保真
- 我的报名页高保真
- 消息设置页高保真

## 3. Frame 命名总表

### 3.1 主页面

- `01-首页`
- `02-地图`
- `03-搜索结果`
- `04-活动详情`
- `05-报名表单`
- `06-报名成功`
- `07-我的`
- `08-我的报名`
- `09-消息设置`

### 3.2 状态帧

- `01-首页-loading`
- `01-首页-error`
- `02-地图-定位失败`
- `02-地图-同步中`
- `02-地图-空结果`
- `03-搜索结果-loading`
- `03-搜索结果-error`
- `03-搜索结果-empty`
- `04-活动详情-loading`
- `04-活动详情-error`
- `04-活动详情-名额不足`
- `04-活动详情-活动已结束`
- `05-报名表单-loading`
- `05-报名表单-error`
- `05-报名表单-提交中`
- `05-报名表单-校验失败`
- `06-报名成功-empty-record`
- `07-我的-loading`
- `07-我的-empty`
- `08-我的报名-loading`
- `08-我的报名-empty`
- `09-消息设置-loading`
- `09-消息设置-error`
- `09-消息设置-saving`

## 4. 开画顺序

### 4.1 第一阶段

先画主链路：

1. `01-首页`
2. `02-地图`
3. `04-活动详情`
4. `05-报名表单`
5. `06-报名成功`

### 4.2 第二阶段

补回流和管理页：

1. `07-我的`
2. `08-我的报名`
3. `09-消息设置`
4. `03-搜索结果`

### 4.3 第三阶段

补状态帧：

1. 首页状态
2. 地图状态
3. 详情状态
4. 报名状态
5. 我的和消息设置状态

## 5. 评审节奏

### 5.1 第一次评审

只看主链路：

- 首页
- 地图
- 详情
- 报名表单
- 报名成功

### 5.2 第二次评审

只看回流和管理：

- 我的
- 我的报名
- 消息设置
- 搜索结果

### 5.3 第三次评审

只看异常状态：

- loading
- error
- empty
- 定位失败
- 提交失败
- 名额不足

## 6. 评审通过标准

如果下面这些点都成立，就可以进入高保真收口：

- 首页和地图页能把用户快速带到活动详情
- 详情页能清楚说明活动信息
- 报名页能顺利提交
- 成功页能把用户带回报名记录
- 我的页能承接用户回流
- 消息设置页看起来足够轻，不会打断主链路
- 所有关键页面都有 loading、empty、error 或失败回退态

## 7. 最终输出物

这次 MVP Figma 最终至少要有：

1. 一套 low-fi 原型
2. 一套高保真首页和地图页
3. 一套高保真详情、报名、成功、我的、消息设置
4. 一套完整状态帧
5. 一份可复盘的评审记录

## 8. 一句话总结

这套 Figma 的目标不是“把所有页做满”，而是“把从发现到报名再到回流的闭环做顺”。

