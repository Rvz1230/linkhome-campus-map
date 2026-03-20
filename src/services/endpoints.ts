export const API_ENDPOINTS = {
  home: '/home',
  mapSnapshot: '/map/snapshot',
  mapReverseGeocode: '/map/regeo',
  mapPoiSearch: '/map/poi/search',
  activities: '/activities',
  activityDetail: (activityId: string) => `/activities/${activityId}`,
  signupDraft: (activityId: string) => `/activities/${activityId}/signup-draft`,
  signups: '/signups',
  mySignups: '/me/signups',
  meProfile: '/me/profile',
  messageSettings: '/me/message-settings',
} as const
