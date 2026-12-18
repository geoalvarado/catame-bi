const DEFAULT_LIMIT = 100
const MAX_RETRIES = 5

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function createCloverClient({
  apiBase = process.env.CLOVER_API_BASE,
  apiToken = process.env.CLOVER_API_TOKEN,
  merchantId = process.env.CLOVER_MERCHANT_ID,
} = {}) {
  if (!apiBase || !apiToken || !merchantId) {
    throw new Error('CLOVER_API_BASE, CLOVER_API_TOKEN, and CLOVER_MERCHANT_ID are required')
  }

  async function request(path, params = {}) {
    const url = new URL(`${apiBase}/v3/merchants/${merchantId}${path}`)
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) url.searchParams.set(key, String(value))
    }

    for (let attempt = 0; ; attempt += 1) {
      const res = await fetch(url, { headers: { Authorization: `Bearer ${apiToken}` } })

      if (res.status === 429 && attempt < MAX_RETRIES) {
        const retryAfterSeconds = Number(res.headers.get('retry-after')) || 2 ** attempt
        await sleep(retryAfterSeconds * 1000)
        continue
      }

      if (!res.ok) {
        throw new Error(`Clover API ${path} failed: ${res.status} ${await res.text()}`)
      }

      return res.json()
    }
  }

  async function fetchAllPages(path, params = {}) {
    const limit = params.limit ?? DEFAULT_LIMIT
    const elements = []
    for (let offset = 0; ; offset += limit) {
      const page = await request(path, { ...params, limit, offset })
      const batch = page.elements ?? []
      elements.push(...batch)
      if (batch.length < limit) break
    }
    return elements
  }

  return {
    fetchItems: () => fetchAllPages('/items', { expand: 'categories' }),
    fetchInventoryItems: () => fetchAllPages('/inventory/items'),
    // Single lightweight request to verify auth/connectivity without paging the full catalog.
    ping: () => request('/items', { limit: 1 }),
  }
}
