export const ROUTES = {
  home: '/pages/home/index',
  map: '/pages/map/index',
  publish: '/pages/publish/index',
  search: '/pages/search/index',
  detail: '/pages/detail/index',
  apply: '/pages/apply/index',
  applySuccess: '/pages/apply-success/index',
  mine: '/pages/mine/index',
  mySignups: '/pages/my-signups/index',
  messageSettings: '/pages/message-settings/index',
} as const

export type RouteKey = keyof typeof ROUTES
