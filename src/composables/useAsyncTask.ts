import { reactive, shallowRef } from 'vue'

export function useAsyncTask<TArgs extends unknown[], TResult>(
  task: (...args: TArgs) => Promise<TResult>,
) {
  const state = reactive({
    loading: false,
    errorMessage: '',
  })
  const result = shallowRef<TResult | null>(null)

  async function run(...args: TArgs) {
    state.loading = true
    state.errorMessage = ''

    try {
      const data = await task(...args)
      result.value = data
      return data
    } catch (error) {
      state.errorMessage = error instanceof Error ? error.message : '请求失败'
      throw error
    } finally {
      state.loading = false
    }
  }

  return {
    state,
    result,
    run,
  }
}
