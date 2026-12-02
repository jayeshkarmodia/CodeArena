import { useEffect, useState } from 'react'

export function useCatalogRequest<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{load: typeof load; attempt: number; data?: T; error?: string}>()
  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort('timeout'), 10000)
    let active = true
    load(controller.signal).then(data => {
      if (active) setResult({load, attempt, data})
    }).catch(error => {
      if (active) setResult({load, attempt, error: error instanceof Error ? error.message : 'Request timed out.'})
    }).finally(() => clearTimeout(timeout))
    return () => { active = false; controller.abort(); clearTimeout(timeout) }
  }, [load, attempt])
  const current = result?.load === load && result.attempt === attempt ? result : undefined
  return {data: current?.data, error: current?.error, retry: () => setAttempt(a => a + 1)}
}
