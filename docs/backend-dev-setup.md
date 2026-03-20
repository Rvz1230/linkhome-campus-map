# LinkHome 后端开发环境搭建

## 先说结论

如果你是第一次写 Node.js 后端，这一版建议只装这几样：

1. Node.js LTS
2. pnpm
3. 微信开发者工具
4. 可选：Postman / Bruno 用来测接口

数据库这阶段先不装。当前后端骨架先用内存 mock 把接口、错误码和联调流程跑顺，下一阶段再接 PostgreSQL。

## 你刚才问的“后面两个东西”是什么

我上条里有一句说得不够准确，这里纠正一下：

### 1. 后端环境变量入口

不是 `VITE_TENCENT_MAP_KEY`。

`VITE_` 前缀是前端变量约定，后端应该用自己的环境变量，例如：

```bash
TENCENT_MAP_KEY=你的腾讯位置服务key
```

这就是“后端环境里预留配置入口”的意思：让后端能从 `.env` 或部署环境里读到腾讯 key，而不是把 key 写死在代码里。

### 2. 开通 WebService 能力

意思是你在腾讯位置服务控制台里，不只是创建一个 key，还要确认这个 key 未来要用到的服务能力已经可用，比如：

- 地理编码
- 逆地理编码
- POI 搜索
- 搜索建议
- 路线规划

## 当前推荐的软件和配置

### 必装

- Node.js：你本机已经是 `v24.13.1`
- pnpm：你本机已经是 `10.32.1`
- PostgreSQL：当前已安装 `17.9`

### 现在不用急着装

- Docker Desktop
- PostgreSQL
- Prisma Studio
- Redis

这些都适合第二阶段再接。现在先把 API 骨架和联调方式跑通更重要。

## 已经帮你搭好的后端目录

- `/Users/rvz/Projects/LinkHome/server/package.json`
- `/Users/rvz/Projects/LinkHome/server/.env.example`
- `/Users/rvz/Projects/LinkHome/server/src/index.ts`
- `/Users/rvz/Projects/LinkHome/server/src/app.ts`

## 当前本机数据库状态

当前已经完成：

- PostgreSQL 17 安装完成
- 本地数据库服务已启动
- `psql` 连接验证已通过

验证命令示例：

```bash
/opt/homebrew/opt/postgresql@17/bin/psql --version
/opt/homebrew/opt/postgresql@17/bin/psql postgres -c "SELECT version();"
```

如果你想看服务状态：

```bash
brew services list | rg postgresql@17
```

如果以后重启服务：

```bash
brew services start postgresql@17
brew services stop postgresql@17
```

## 本地开发命令

安装依赖后：

```bash
pnpm --dir server install
pnpm --dir server dev
```

类型检查：

```bash
pnpm --dir server type-check
```

测试：

```bash
pnpm --dir server test
```

## 当前后端已经实现的接口

- `GET /health`
- `GET /api/v1/home`
- `GET /api/v1/map/snapshot`
- `GET /api/v1/activities/:activityId`
- `POST /api/v1/signups`
- `GET /api/v1/me/profile`

## 下一阶段再加什么

1. PostgreSQL
2. Prisma
3. 小程序登录态
4. 腾讯位置服务真实调用
5. 搜索和我的报名接口
