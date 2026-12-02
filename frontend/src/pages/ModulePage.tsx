import { Link } from 'react-router-dom'
import { CircleDashed, Layers3, Monitor, Moon, Sun } from 'lucide-react'
import type { Module } from '../data/navigation'
import { useTheme } from '../hooks/useTheme'

export function ModulePage({ module }: { module: Module }) {
  const { theme, setTheme } = useTheme()
  const Icon = module.icon
  return <>
    <div className="page-intro">
      <div className="section-label"><Layers3 size={14} />{module.group}</div>
      <h1>{module.name}</h1>
      <p>{module.description}</p>
    </div>
    {module.slug === 'settings' && <section className="panel preference-panel">
      <div>
        <h2><Monitor size={17} /> Appearance</h2>
        <p>Save a theme for this browser.</p>
      </div>
      <div className="theme-options">
        {(['dark', 'light'] as const).map(t => <button key={t} aria-pressed={theme === t} onClick={() => setTheme(t)}>
          {t === 'dark' ? <><Moon size={14} /> Dark</> : <><Sun size={14} /> Light</>}
        </button>)}
      </div>
    </section>}
    <section className="module-preview panel">
      <div className="module-illustration"><Icon size={33} /></div>
      <div className="section-label">Planned module</div>
      <h2>{module.slug === 'settings' ? 'Account preferences' : module.name} preview</h2>
      <p>This functionality is scheduled for a later development phase.</p>
      <ul>
        {module.planned.map(item => <li key={item}><CircleDashed size={14} />{item}</li>)}
      </ul>
      <Link to="/app" className="button secondary">Back to overview</Link>
    </section>
  </>
}
export function NotFound() {
  return <main className="missing" id="main-content" tabIndex={-1}>
    <div className="section-label">404</div>
    <h1>Page not found</h1>
    <p>This workspace address doesn’t exist.</p>
    <Link className="button primary" to="/app">Open overview</Link>
  </main>
}
