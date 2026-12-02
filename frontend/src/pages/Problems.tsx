import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CatalogLabel, Failure, Filters, ProblemTable, Skeleton } from '../components/CatalogControls'
import { useCatalogRequest } from '../hooks/useCatalogRequest'
import { getProblems, getStats, getTopics } from '../services/catalog'

export function Problems() {
  const [params, setParams] = useSearchParams()
  const search = params.toString()
  const change = useCallback((patch: Record<string, string>, replace = false) => {
    setParams(prev => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(patch)) { if (value) next.set(key, value); else next.delete(key) }
      return next
    }, { replace })
  }, [setParams])
  const list = useCatalogRequest(useCallback(signal => getProblems(search, signal), [search]))
  const stats = useCatalogRequest(getStats), topics = useCatalogRequest(getTopics)
  const error = list.error || topics.error || stats.error
  function retryFailedRequests() {
    if (list.error) list.retry()
    if (topics.error) topics.retry()
    if (stats.error) stats.retry()
  }
  const result = list.data
  const pages = result ? Math.ceil(result.total / result.size) : 0
  return <div className="catalog">
    <header className="page-intro">
      <CatalogLabel>Practice library</CatalogLabel>
      <h1>Problems</h1>
      <p>Find your next challenge by topic or difficulty.</p>
    </header>
    {stats.data && <div className="catalog-counts">
      {(['total', 'easy', 'medium', 'hard'] as const).map(k => <div key={k}>
        <small>{k === 'total' ? 'Published problems' : k}</small>
        <b className={k}>{stats.data![k]}</b>
      </div>)}
    </div>}
    <section className="catalog-list">
      <Filters query={params} topics={topics.data || []} change={change} clear={() => setParams({})} />
      {error && <Failure message={error} retry={retryFailedRequests} />}
      {list.error ? null : !result ? <Skeleton /> : !result.items.length ? <div className="catalog-message">
        <strong>No matching problems</strong>
        <p>Try another title, topic or difficulty.</p>
        <button className="button secondary" onClick={() => setParams({})}>Reset search</button>
      </div> : <ProblemTable items={result.items} search={search} />}
      {result && <footer className="catalog-pagination">
        <span>{result.total} results{pages > 0 && ' · Page ' + result.page + ' of ' + pages}</span>
        <div>
          <button
            disabled={result.page <= 1}
            onClick={() => change({ page: String(Math.min(result.page - 1, Math.max(1, pages))) })}>Previous</button>
          <button disabled={result.page >= pages} onClick={() => change({ page: String(result.page + 1) })}>Next</button>
        </div>
      </footer>}
    </section>
  </div>
}
