export async function mockAsync<T>(payload: T, delay = 180): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, delay))

  return JSON.parse(JSON.stringify(payload)) as T
}
