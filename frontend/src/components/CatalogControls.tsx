import { useEffect, useState } from 'react'
import { Braces, ChevronRight, Search, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Difficulty, Problem, Topic } from '../types/catalog'

export function Badge({ value }: { value: Difficulty }) {
  return <span className={'catalog-badge ' + value.toLowerCase()}>{value.toLowerCase()}</span>
}
export function Failure({ message, retry }: { message: string; retry: () => void }) {
  return <div className="catalog-message" role="alert">
    <strong>Couldn’t load this view</strong>
    <p>{message}</p>
    <button className="button secondary" onClick={retry}>Retry</button>
  </div>
}
export function Skeleton() {
  return <div className="catalog-skeleton" role="status" aria-label="Loading catalog">
    {[1, 2, 3, 4].map(n => <i key={n} />)}
  </div>
}
export function Filters({ query, topics, change, clear }: {
  query: URLSearchParams; topics: Topic[]; change: (patch: Record<string, string>, replace?: boolean) => void; clear: () => void
}) {
  const q = query.get('q') || ''
  const [draft, setDraft] = useState(q)
  useEffect(() => setDraft(q), [q])
  useEffect(() => {
    if (draft === q) return
    const timer = setTimeout(() => change({ q: draft, page: '' }, true), 300)
    return () => clearTimeout(timer)
  }, [draft, q, change])
  const diff = query.get('difficulty') || '', topic = query.get('topic') || ''
  const sort = query.get('sort') || 'number', dir = query.get('direction') || 'asc'
  return <div className="catalog-filters">
    <div className="catalog-toolbar">
      <label className="catalog-search">
        <Search size={16} />
        <input
          aria-label="Search by title"
          placeholder="Search by title…"
          maxLength={120}
          value={draft}
          onChange={e => setDraft(e.target.value)} />
      </label>
      <select aria-label="Difficulty" value={diff} onChange={e => change({ difficulty: e.target.value, page: '' })}>
        <option value="">All difficulties</option>
        {['EASY', 'MEDIUM', 'HARD'].map(d => <option key={d}>{d}</option>)}
      </select>
      <select aria-label="Topic" value={topic} onChange={e => change({ topic: e.target.value, page: '' })}>
        <option value="">All topics</option>
        {topics.map(t => <option key={t.slug} value={t.slug}>{t.name} ({t.count})</option>)}
      </select>
      <label className="sort-control">
        <SlidersHorizontal size={15} />
        <select
          aria-label="Sort order"
          value={sort + '-' + dir}
          onChange={e => { const [s, d] = e.target.value.split('-'); change({ sort: s, direction: d, page: '' }) }}>
          {Object.entries({ number: 'Number', title: 'Title', difficulty: 'Difficulty' }).flatMap(([k, v]) => ['asc', 'desc'].map(d => <option key={k + d} value={k + '-' + d}>{v} {d === 'asc' ? '↑' : '↓'}</option>))}
        </select>
      </label>
    </div>
    {(query.size > 0 || draft) && <div className="catalog-active">
      {[q, diff, topic].filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}
      <button onClick={() => { setDraft(''); clear() }}>Clear filters</button>
    </div>}
  </div>
}
export function ProblemTable({ items, search }: { items: Problem[]; search: string }) {
  return <table className="catalog-table">
    <thead>
      <tr>
        <th>No.</th>
        <th>Problem</th>
        <th>Difficulty</th>
        <th>Topics</th>
        <th><span className="sr-only">Open</span></th>
      </tr>
    </thead>
    <tbody>
      {items.map(p => <tr key={p.slug}>
        <td className="catalog-num">{String(p.number).padStart(3, '0')}</td>
        <td>
          <Link className="problem-link" state={{ search }} to={'/app/problems/' + p.slug}>
            {p.title}
          </Link>
          <small className="mobile-topics">{p.topics.join(" · ")}</small>
        </td>
        <td><Badge value={p.difficulty} /></td>
        <td>
          <div className="topic-list">{p.topics.map(t => <span key={t}>{t}</span>)}</div>
        </td>
        <td>
          <Link aria-label={'Open ' + p.title} state={{ search }} to={'/app/problems/' + p.slug}>
            <ChevronRight size={16} />
          </Link>
        </td>
      </tr>)}
    </tbody>
  </table>
}
export function CatalogLabel({ children }: { children: React.ReactNode }) { return <div className="section-label"><Braces size={14} />{children}</div> }
