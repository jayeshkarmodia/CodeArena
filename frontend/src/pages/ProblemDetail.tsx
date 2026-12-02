import { useCallback } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { Clock, MemoryStick, ChevronLeft } from 'lucide-react'
import { getProblem } from '../services/catalog'
import { useCatalogRequest } from '../hooks/useCatalogRequest'
import { Badge, CatalogLabel, Failure, Skeleton } from '../components/CatalogControls'
import { ExampleBlock, StarterPreview } from '../components/StarterPreview'

export function ProblemDetail() {
  const { slug = '' } = useParams()
  const { state } = useLocation()
  const search = typeof state?.search === 'string' ? state.search : ''
  const { data, error, retry } = useCatalogRequest(useCallback(signal => getProblem(slug, signal), [slug]))
  return <div className="catalog">
    <nav className="problem-pager">
      <Link to={'/app/problems' + (search ? '?' + search : '')}><ChevronLeft size={15} />Problem library</Link>
      <div>
        {data?.previous && <Link state={{ search }} to={'/app/problems/' + data.previous}>Previous problem</Link>}
        {data?.next && <Link state={{ search }} to={'/app/problems/' + data.next}>Next problem</Link>}
      </div>
    </nav>
    {error ? <Failure message={error} retry={retry} /> : !data ? <Skeleton /> : <>
      <header className="page-intro">
        <CatalogLabel>Problem {String(data.problem.number).padStart(3, '0')}</CatalogLabel>
        <h1>{data.problem.title}</h1>
        <div className="detail-tags">
          <Badge value={data.problem.difficulty} />
          <div className="topic-list">
            {data.problem.topics.map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </header>
      <div className="detail-grid">
        <article className="statement">
          <h2>Problem statement</h2>
          <p>{data.description}</p>
          <div className="limits">
            <span><Clock size={14} />{data.timeMs} ms</span>
            <span><MemoryStick size={14} />{data.memoryMb} MB</span>
          </div>
          <h2>Input format</h2>
          <p>{data.inputFormat}</p>
          <h2>Output format</h2>
          <p>{data.outputFormat}</p>
          <h2>Constraints</h2>
          <p>{data.constraints}</p>
          <h2>Examples</h2>
          {data.examples.map((e, i) => <ExampleBlock key={slug + i} example={e} index={i} />)}
        </article>
        <StarterPreview key={slug} detail={data} />
      </div>
    </>}
  </div>
}
