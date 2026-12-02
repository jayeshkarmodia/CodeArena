const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export async function readHealth(signal: AbortSignal): Promise<void> {
  const response = await fetch(base + '/api/v1/health', {
    signal, cache: 'no-store', headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error('API unavailable')
  const body = await response.json()
  if (body?.service !== 'codearena-api' || body.status !== 'UP' || !Number.isFinite(Date.parse(body.checkedAt))) {
    throw new Error('Unexpected health response')
  }
}
