import type { Detail, ProblemPage, Topic, CatalogStats } from '../types/catalog'
const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '') + '/api/v1'
async function read<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(base + path, {signal, headers: {Accept: 'application/json'}})
  if (!response.ok) {
    if (response.status === 404) throw new Error('This problem is unavailable or unpublished.')
    if (response.status === 400) throw new Error('The filter or page in this address is invalid.')
    throw new Error('The catalog API is unavailable.')
  }
  return response.json()
}
export const getProblems = (query: string, signal: AbortSignal) => read<ProblemPage>('/problems?' + query, signal)
export const getProblem = (slug: string, signal: AbortSignal) => read<Detail>('/problems/' + encodeURIComponent(slug), signal)
export const getStats = (signal: AbortSignal) => read<CatalogStats>('/problems/stats', signal)
export const getTopics = (signal: AbortSignal) => read<Topic[]>('/topics', signal)
