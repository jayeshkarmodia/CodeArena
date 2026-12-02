import { Link } from 'react-router-dom'
export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link to="/" className="brand" aria-label="CodeArena home">
    <img src="/mark.svg" alt="" width="31" height="31" />
    {!compact && <span>CodeArena</span>}
  </Link>
}
