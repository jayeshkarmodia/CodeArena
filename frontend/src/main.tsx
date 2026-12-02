import { StrictMode, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from './hooks/useTheme'
import { Landing } from './pages/Landing'
import { Overview } from './pages/Overview'
import { ModulePage, NotFound } from './pages/ModulePage'
import { AppLayout } from './layouts/AppLayout'
import { modules } from './data/navigation'
import './styles.css'
import './styles/catalog.css'
import {Problems} from './pages/Problems'
import {ProblemDetail} from './pages/ProblemDetail'

function RouteEffects() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)
  useEffect(() => {
    const title = document.querySelector('h1')?.textContent ?? 'Developer workspace'
    document.title = pathname === '/' ? 'CodeArena | Developer workspace' : title + ' | CodeArena'
    if (previous.current !== pathname) {
      document.getElementById('main-content')?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
      previous.current = pathname
    }
  }, [pathname])
  return null
}
function App() {
  return <ThemeProvider>
    <BrowserRouter>
      <a className="skip" href="#main-content">Skip to content</a>
      <RouteEffects />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="app" element={<AppLayout />}>
          <Route index element={<Overview />} />
          <Route path="problems" element={<Problems/>}/>
          <Route path="problems/:slug" element={<ProblemDetail/>}/>
          {modules.filter(m=>m.slug!=="problems").map(m => <Route key={m.slug} path={m.slug} element={<ModulePage module={m} />} />)}
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
