import { useEffect, useReducer, useState } from 'react'
import { readHealth } from '../services/health'
import type { HealthState } from '../types/workspace'

export function useHealth() {
  const [state, setState] = useState<HealthState>('checking')
  const [attempt, retry] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    setState('checking')
    readHealth(controller.signal)
      .then(() => { if (active) setState('online') })
      .catch(() => { if (active) setState('unavailable') })
      .finally(() => clearTimeout(timeout))
    return () => { active = false; controller.abort(); clearTimeout(timeout) }
  }, [attempt])
  return { state, retry }
}
