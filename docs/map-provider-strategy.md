# LinkHome 地图接入策略

## 结论

微信小程序主链路优先采用“微信原生 map + 腾讯位置服务”的组合，保留高德作为后端可替换 provider。

推荐方案：

1. 前端地图展示层使用微信小程序原生 `map`
2. 搜索、POI、地理编码、逆地理编码、路线规划等能力通过服务端代理腾讯位置服务
3. 前端只依赖统一的 `map service` / `map api`，不直接绑定腾讯 key
4. 如果后端后续评估高德更合适，再在 provider adapter 层切换，不影响页面层

原因：

- 微信小程序原生地图体验、权限、定位、性能和组件能力最稳定
- 微信生态里腾讯位置服务接入路径更顺，联调心智也更统一
- 第三方地图 key 放在前端风险更高，不适合作为长期方案

## 当前工程里的落点

- 类型定义: `/Users/rvz/Projects/LinkHome/src/types/map.ts`
- mock 快照: `/Users/rvz/Projects/LinkHome/src/mock/map.ts`
- service 抽象: `/Users/rvz/Projects/LinkHome/src/services/map.ts`
- store: `/Users/rvz/Projects/LinkHome/src/stores/map.ts`
- 运行时配置: `/Users/rvz/Projects/LinkHome/src/config/app-config.ts`
- 环境变量示例: `/Users/rvz/Projects/LinkHome/.env.example`

## 后续接入顺序

1. 接微信定位授权
2. 申请腾讯位置服务 key，优先开通 WebServiceAPI / 地理编码 / 逆地理编码 / 搜索建议
3. 接地图页中心点、当前位置、拖拽回调
4. 接服务端地图聚合接口
5. 服务端转发腾讯位置服务
6. 再补搜索结果、路线规划、选点与发布链路

## 当前已落地到仓库的真实接口骨架

- `GET /api/v1/map/regeo`
- `GET /api/v1/map/poi/search`

说明：

- 后端优先调用腾讯位置服务
- 若本地联调阶段外部服务不可达，当前实现会先回退到 mock 数据，保证页面不断链

## 不推荐的方案

1. 在微信小程序里直接把第三方 JS/H5 地图当主地图承载
2. 前端直接请求腾讯位置服务或高德 Web Service 并暴露 key
3. 在业务页面里写死地图供应商逻辑，不做 provider 抽象

## 现在要不要先申请腾讯地图 key

建议现在就申请，但不是为了“先把底图显示出来”。

原因：

1. 原生 `map` 的底图和 marker 骨架可以先做，不强依赖你立刻拿到 key
2. 一旦开始做搜索、逆地理编码、选点回填、路线和发布链路，就会立刻依赖位置服务 key
3. 提前把 key 和调用配额准备好，后端接口联调不会被卡住

建议你现在先准备：

- 腾讯位置服务 key
- 对应应用类型与调用配额
- 允许调用的服务清单
- 后端环境变量托管方案
