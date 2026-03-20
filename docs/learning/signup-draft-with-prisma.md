# LinkHome 后端学习笔记 14

## 主题

为什么 signup-draft 没有单独建表，而是先复用 `UserProfile` 来承载默认报名资料。

## 1. signup-draft 现在到底是什么

报名草稿并不是“正式业务记录”。

它更像是：

- 当前用户在报名表单中的默认值

例如：

- 姓名
- 手机号
- 校区
- 紧急联系人
- 默认备注

这类信息本质上更接近“用户资料的一个子集”。

## 2. 为什么没有单独建 `SignupDraft` 表

如果现在单独建表，也不是不行。

但当前阶段这么做会带来两个问题：

1. 学习复杂度更高
2. 维护成本更高

因为我们现在还没有“同一用户针对不同活动保存不同草稿”的需求。

所以更合理的最小方案是：

先把它理解成“用户默认报名资料”。

## 3. 这次具体怎么做的

这次在 `UserProfile` 上新增了几个字段：

- `realName`
- `phone`
- `campus`
- `emergencyContact`
- `defaultSignupNote`

然后在：

- `server/src/user-repository.ts`

新增了：

- `findSignupDraftByUserId`

它负责把这些资料字段组装成：

- `SignupFormDraft`

最后由：

- `GET /api/v1/activities/:activityId/signup-draft`

返回给前端。

## 4. 这一步你最该记住的一句话

建表不是越多越专业。

在需求还没有明确分化之前，

先让数据归属到最自然、最容易理解的模型里，通常是更好的选择。
