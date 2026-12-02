import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronRight, Home, Menu, PanelLeftClose, PanelLeftOpen, Radio, RefreshCw, X } from 'lucide-react'
import { Brand } from '../components/Brand'
import { ThemeToggle } from '../components/ThemeToggle'
import { modules, modulePath, overview } from '../data/navigation'
import { useHealth } from '../hooks/useHealth'

function SideNav({ compact, close }: { compact: boolean; close?: () => void }) {
  const item = (name: string, path: string, Icon: typeof overview.icon) =>
    <NavLink
      key={path}
      end={path !== "/app/problems"}
      to={path}
      onClick={close}
      title={compact ? name : undefined}
      aria-label={name}
      className={({ isActive }) => 'side-link' + (isActive ? ' current' : '')}>
      <Icon size={17} />
      {!compact && <span>{name}</span>}
    </NavLink>
  return <nav aria-label="Application navigation" className="side-nav">
    {(['Workspace', 'Insights', 'Preferences'] as const).map(group => <div className="nav-group" key={group}>
      {!compact && <span className="micro">{group}</span>}
      {group === 'Workspace' && item(overview.name, overview.path, overview.icon)}
      {modules.filter(m => m.group === group).map(m => item(m.name, modulePath(m.slug), m.icon))}
    </div>)}
  </nav>
}
function ApiIndicator() {
  const { state, retry } = useHealth()
  const label = { checking: 'Checking API', online: 'API connected', unavailable: 'API unavailable' }[state]
  return <div className={'api-check ' + state}>
    <span role="status"><i />{label}</span>
    <button
      className="icon-btn small"
      disabled={state === 'checking'}
      onClick={retry}
      title="Check API connection"
      aria-label="Check API connection">
      <RefreshCw size={14} />
    </button>
  </div>
}
export function AppLayout() {
  const [compact, setCompact] = useState(() => { try { return localStorage.getItem('codearena-sidebar') === 'compact' } catch { return false } })
  const drawer = useRef<HTMLDialogElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const isCatalog = pathname === '/app/problems' || pathname.startsWith('/app/problems/')
  const name = isCatalog ? 'Problems' : modules.find(m => modulePath(m.slug) === pathname.replace(/\/$/, ''))?.name ?? 'Overview'
  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px)')
    const resize = () => { if (media.matches) drawer.current?.close() }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])
  function toggleSidebar() {
    setCompact(!compact)
    try { localStorage.setItem('codearena-sidebar', compact ? 'expanded' : 'compact') } catch { /* Optional persistence. */ }
  }
  return <div className={'app-frame' + (compact ? ' compact' : '')}>
    <aside className="desktop-sidebar">
      <div className="side-brand"><Brand compact={compact} /></div>
      <SideNav compact={compact} />
      <div className="side-bottom">
        <button
          type="button"
          className="side-link"
          onClick={toggleSidebar}
          aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          title={compact ? 'Expand sidebar' : 'Collapse sidebar'}>
          {compact ? <PanelLeftOpen size={17} /> : <><PanelLeftClose size={17} /><span>Collapse sidebar</span></>}
        </button>
      </div>
    </aside>
    <dialog
      className="mobile-drawer"
      aria-label="Workspace navigation"
      ref={drawer}
      onClose={() => openButton.current?.focus()}
      onClick={e => { if (e.target === drawer.current) drawer.current?.close() }}>
      <div className="drawer-content">
        <div className="drawer-head">
          <Brand />
          <button className="icon-btn" aria-label="Close sidebar" onClick={() => drawer.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <SideNav compact={false} close={() => drawer.current?.close()} />
      </div>
    </dialog>
    <div className="app-content">
      <header className="app-header">
        <button
          className="icon-btn drawer-trigger"
          ref={openButton}
          aria-label="Open sidebar"
          onClick={() => drawer.current?.showModal()}>
          <Menu size={19} />
        </button>
        <div className="crumbs">
          <Link to="/" aria-label="CodeArena home"><Home size={15} /></Link>
          <ChevronRight size={13} />
          <span>Workspace</span>
          <ChevronRight size={13} />
          <b>{name}</b>
        </div>
        <div className="header-end">
          <span className="demo-tag"><Radio size={13} /> {isCatalog ? "Problem library" : "Demo workspace"}</span>
          <ThemeToggle />
        </div>
      </header>
      <main className="dashboard-main" id="main-content" tabIndex={-1}><Outlet /></main>
      <footer className="app-footer">
        <span>CodeArena workspace preview</span>
        <ApiIndicator />
      </footer>
    </div>
  </div>
}
