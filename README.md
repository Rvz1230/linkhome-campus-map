# LinkHome

LinkHome 微信小程序项目，当前以前端 `uni-app (Vue 3 + TypeScript)` 与后端 `Node.js + Fastify` 的同仓库协作方式推进。

## 包管理器

当前项目统一使用 `pnpm`。

## 微信开发日常流程

1. 运行 `pnpm install`
2. 运行 `pnpm dev:mp-weixin`
3. 在微信开发者工具中导入项目根目录：`/Users/rvz/Projects/LinkHome`
4. 如果开发者工具已经打开过，首次编译后建议关闭再重新打开项目

根目录 [project.config.json](/Users/rvz/Projects/LinkHome/project.config.json) 已指向 `dist/dev/mp-weixin`，因此开发阶段推荐直接导入仓库根目录。

## 构建流程

1. 运行 `pnpm build:mp-weixin`
2. 如果你想直接查看生产构建产物，可在微信开发者工具中导入 `/Users/rvz/Projects/LinkHome/dist/build/mp-weixin`

## 常用命令

- `pnpm dev:mp-weixin`
- `pnpm build:mp-weixin`
- `pnpm type-check`

## 项目文档

- `/Users/rvz/Projects/LinkHome/AGENTS.md`
- `/Users/rvz/Projects/LinkHome/docs/project-memory.md`
- `/Users/rvz/Projects/LinkHome/docs/decision-log.md`
- `/Users/rvz/Projects/LinkHome/docs/dev-journal.md`
- `/Users/rvz/Projects/LinkHome/docs/learning/README.md`

## 后端开发流程

1. 把 `/Users/rvz/Projects/LinkHome/server/.env.example` 复制成 `server/.env`
2. 填入 `TENCENT_MAP_KEY`
3. 运行 `pnpm --dir server install`
4. 运行 `pnpm --dir server dev`

后端常用命令：

- `pnpm --dir server dev`
- `pnpm --dir server type-check`
- `pnpm --dir server test`
