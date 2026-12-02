import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Braces, Code2, Columns2, Flag, Layers3, Menu, MessagesSquare, Monitor, Terminal, Trophy, Video, X } from 'lucide-react'
import { Brand } from '../components/Brand'
import { ThemeToggle } from '../components/ThemeToggle'
import { WorkspacePreview } from '../components/WorkspacePreview'
import { SignalField } from '../components/SignalField'

const capabilities = [
  { title: 'Collaborative coding', text: 'Pair on the same problem with shared files, visible cursors and a private room for your team.', path: 'rooms', link: 'Explore rooms', icon: MessagesSquare, theme: 'purple', graphic: 'pair' },
  { title: 'Technical interviews', text: 'Bring the problem, editor and interviewer notes into one focused session.', path: 'interviews', link: 'Explore interviews', icon: Video, theme: 'blue', graphic: 'interview' },
  { title: 'Competitive programming', text: 'Build a practice routine with timed contests, problem sets and round standings.', path: 'contests', link: 'Explore contests', icon: Trophy, theme: 'amber', graphic: 'contest' },
]
function CapabilityArt({ kind }: { kind: string }) {
  return <div className={'cap-art ' + kind} aria-hidden="true">
    {kind === 'pair' && <>
      <span className="art-terminal"><Terminal size={19} /><i /><i /></span>
      <span className="art-terminal second"><Code2 size={19} /><i /><i /></span>
      <span className="art-link" />
    </>}
    {kind === 'interview' && <>
      <span className="art-screen"><Video size={24} /></span>
      <span className="art-note"><i /><i /><i /></span>
    </>}
    {kind === 'contest' && <>
      <span className="art-podium"><i /><i /><i /></span>
      <Flag className="art-flag" size={18} />
    </>}
  </div>
}
export function Landing() {
  const [open, setOpen] = useState(false)
  return <div className="landing">
    <header className="public-header">
      <div className="shell nav-inner">
        <Brand />
        <nav className="desktop-links" aria-label="Main navigation">
          <a href="#platform">Platform</a>
          <a href="#workspace">Workspace</a>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <span className="nav-divider" />
          <Link className="button nav-cta" to="/app">Open dashboard</Link>
          <button
            className="icon-btn mobile-toggle"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="public-menu"
            onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <nav
        id="public-menu"
        aria-label="Mobile navigation"
        className="public-menu"
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
        <a href="#platform" onClick={() => setOpen(false)}>Platform</a>
        <a href="#workspace" onClick={() => setOpen(false)}>Workspace</a>
        <Link to="/app">Dashboard</Link>
      </nav>}
    </header>
    <main id="main-content" tabIndex={-1}>
      <div className="hero-stage">
        <div className="hero-backdrop" aria-hidden="true"><SignalField /></div>
        <section className="hero-copy shell">
          <div className="hero-kicker"><span className="pulse-mark" /> Developer workspace</div>
          <h1>Code. Collaborate. <em>Compete.</em></h1>
          <p>A shared workspace for solving problems, pairing with other developers,<br className="wide-break" /> and practicing technical interviews.</p>
          <div className="hero-actions">
            <Link to="/app" className="button primary"><Layers3 size={16} /> Explore dashboard</Link>
            <a href="#workspace" className="button secondary"><Terminal size={16} /> View workspace</a>
          </div>
        </section>
        <div className="shell editor-shell"><WorkspacePreview /></div>
      </div>
      <section id="platform" className="capabilities shell">
        <div className="section-label"><Columns2 size={14} /> Platform overview</div>
        <div className="section-heading">
          <h2>One arena. Three ways to code.</h2>
          <p>Explore the workspaces planned for CodeArena.</p>
        </div>
        <div className="cap-grid">
          {capabilities.map(({ icon: Icon, ...c }) => <section className={'cap-card ' + c.theme} key={c.path}>
            <CapabilityArt kind={c.graphic} />
            <div className="cap-copy">
              <h3><Icon size={19} />{c.title}</h3>
              <p>{c.text}</p>
              <Link to={'/app/' + c.path}>{c.link}</Link>
            </div>
          </section>)}
        </div>
      </section>
      <section className="landing-callout shell">
        <span className="callout-icon"><Monitor size={27} /></span>
        <div>
          <h2>Inside the dashboard</h2>
          <p>Explore sample activity, solving progress and your next challenge.</p>
        </div>
        <Link to="/app" className="button secondary">View overview</Link>
      </section>
    </main>
    <footer className="public-footer">
      <div className="shell footer-inner">
        <Brand />
        <span>Developer platform preview</span>
        <nav aria-label="Footer">
          <a href="#platform"><Braces size={14} /> Platform</a>
          <Link to="/app"><Activity size={14} /> Dashboard</Link>
        </nav>
      </div>
    </footer>
  </div>
}
