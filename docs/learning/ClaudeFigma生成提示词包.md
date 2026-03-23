# Claude Figma 生成提示词包

这份文档的目的，是把当前已经整理好的设计 md 文档，压成一套 Claude 可以稳定生成高保真设计方案的输入包。

核心原则只有一句话：

> 先让 Claude 理解，再让 Claude 生成；先让它生成主链路，再让它补边界页。

## 推荐输入分层

### 主控层

这几份文档优先给 Claude，看完以后再开始生成：

- [邻聚 Neo-minimal 视觉语言 v3 摘要](/Users/rvz/Projects/LinkHome/docs/learning/Neo-minimal视觉语言v3摘要.md)
- [Figma 画布排版顺序图](/Users/rvz/Projects/LinkHome/docs/learning/Figma画布排版顺序图.md)
- [首页高保真最终版规范](/Users/rvz/Projects/LinkHome/docs/learning/首页高保真最终版规范.md)
- [Figma 组件规范草案](/Users/rvz/Projects/LinkHome/docs/learning/Figma组件规范草案.md)
- [Figma 总开画清单](/Users/rvz/Projects/LinkHome/docs/learning/Figma总开画清单.md)

### 页面层

这几份文档适合在主控层之后按批次给 Claude：

- [首页与地图页高保真草图](/Users/rvz/Projects/LinkHome/docs/learning/首页与地图页高保真草图.md)
- [详情页与报名页高保真草图](/Users/rvz/Projects/LinkHome/docs/learning/详情页与报名页高保真草图.md)
- [我的页、我的报名页、消息设置页高保真草图](/Users/rvz/Projects/LinkHome/docs/learning/我的页-我的报名页-消息设置页高保真草图.md)

### 参考层

只有在 Claude 需要补背景时，再补这些：

- [原型输入稿](/Users/rvz/Projects/LinkHome/docs/learning/PRD原型输入稿.md)
- [low-fi 清单](/Users/rvz/Projects/LinkHome/docs/learning/低保真原型清单.md)
- [原型结构草案](/Users/rvz/Projects/LinkHome/docs/learning/原型结构草案.md)
- [逐帧文案草图](/Users/rvz/Projects/LinkHome/docs/learning/Figma逐帧文案草图.md)
- [核心页网格草图](/Users/rvz/Projects/LinkHome/docs/learning/核心页网格草图.md)
- [剩余页面网格与 frame 顺序](/Users/rvz/Projects/LinkHome/docs/learning/剩余页面网格与帧顺序.md)
- [Figma 评审顺序清单](/Users/rvz/Projects/LinkHome/docs/learning/Figma评审顺序清单.md)
- [视觉风格方向稿](/Users/rvz/Projects/LinkHome/docs/learning/视觉风格方向稿.md)

## 推荐批次

### 第一批

- 画布顺序图
- 首页高保真最终版规范
- Figma 组件规范草案
- Figma 总开画清单

### 第二批

- 首页与地图页高保真草图

### 第三批

- 详情页与报名页高保真草图

### 第四批

- 我的页、我的报名页、消息设置页高保真草图

### 第五批

- 只有当 Claude 仍然缺少上下文时，再补参考层文档

## 最佳实践

- 不要一次性把所有 md 全塞进去
- 先让 Claude 复述理解，再开始生成
- 每一批只处理一组页面
- 任何冲突都先列出来，不要让 Claude 自己猜
- 生成时严格沿用新视觉语言，不要再切回旧的轻软风格
- 页面结构优先于装饰，按钮和状态优先于“好看”
- 视觉语言优先级以 `Neo-minimal视觉语言v3摘要.md` 为准，旧视觉方向稿仅作背景参考
- 首页、地图页、详情页、报名页、我的页都要保留卡片化信息层级，不要变回纯列表
- 橙色只做第一优先级 CTA，不要在同屏多次滥用
- 地图页默认使用深色地图底 + 浮层控件 + 底部抽屉结构

## 可复制 Prompt

把下面这段直接复制给 Claude，然后把对应批次的文档内容一起贴进去：

```text
你现在是资深产品设计师和信息架构师，请基于我提供的 LinkHome / 邻聚里 MVP 设计文档，输出可直接用于 Figma 的高保真设计方案。

你的任务只有两个阶段：
1. 先用 5 到 8 句话复述你对产品目标、页面范围、视觉主线和当前约束的理解。
2. 再按我指定的批次生成设计方案。

总规则：
- 以我提供的最终版文档为准，不要自行改主流程
- 不要新增页面
- 不要更换视觉主线
- 如果文档之间有冲突，先单独列出冲突，再继续输出
- 如果上下文不足，先说明缺失信息，不要猜
- 输出必须具体、可落地、适合直接开 Figma

优先级从高到低如下：
1. 邻聚 Neo-minimal 视觉语言 v3 摘要
2. 画布排版顺序图
3. 首页高保真最终版规范
4. Figma 组件规范草案
5. 页面层高保真草图
6. 参考层背景文档

页面输出格式请固定为：
- 页面目标
- 布局结构
- 组件拆分
- 文案内容
- 状态与异常
- 跳转与交互
- 设计说明

约束：
- 保持青绿色主色、橙色唯一主 CTA、浅底、圆角卡片、柔和阴影、轻渐变 Hero
- 先保留当前 mock 里的真实文案，不要为了“更设计感”而改掉主文案
- 每个页面优先服务于转化闭环，而不是单独做成炫技作品
- 卡片式信息层级优先于纯列表
- 地图页默认使用深色地图底 + 浮层控件 + 底部抽屉
- 如果内容较长，请只输出当前批次，不要自动扩展到下一批

现在请先输出“理解摘要”和“冲突/缺失点清单”，然后等待我确认后再开始生成第一批。
```

## 使用建议

1. 先把主控层发给 Claude。
2. 让 Claude 先复述理解，确认没有跑偏。
3. 再按“第一批 -> 第二批 -> 第三批 -> 第四批”的顺序发页面层。
4. 如果需要补背景，再追加参考层。
5. 每批生成完，都检查是否仍然符合 `01-首页 -> 02-地图 -> 03-搜索结果 -> 04-活动详情 -> 05-报名表单 -> 06-报名成功 -> 07-我的 -> 08-我的报名 -> 09-消息设置` 的顺序。

## 这份包的用途

- 让 Claude 生成的设计稿更稳定
- 避免过程稿和最终稿混在一起
- 降低页面风格漂移的概率
- 方便后续把生成结果继续回填到 Figma 或代码
