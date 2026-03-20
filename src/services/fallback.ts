import { APP_CONFIG } from '@/config/app-config'

export async function withApiFallback<T>(
  taskName: string,
  remote: () => Promise<T>,
  mock: () => Promise<T>,
): Promise<T> {
  if (!APP_CONFIG.preferRealApi) {
    return mock()
  }

  try {
    return await remote()
  } catch (error) {
    if (!APP_CONFIG.apiFallbackToMock) {
      throw error
    }

    console.warn(`[LinkHome] ${taskName} 已回退到 mock`, error)
    return mock()
  }
}
