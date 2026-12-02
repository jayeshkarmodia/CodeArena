import { useState } from 'react'
import { Clipboard, Code2, RotateCcw, Play, Upload } from 'lucide-react'
import type { Detail, Example, Language } from '../types/catalog'

export function Copy({ text, label }: { text: string; label: string }) {
  const [notice, setNotice] = useState('')
  async function copy() {
    try { await navigator.clipboard.writeText(text); setNotice('Copied') }
    catch { setNotice('Select and copy the text manually.') }
  }
  return <span className="copy-action">
    <button aria-label={label} title={label} onClick={copy}>
      <Clipboard size={14} />
    </button>
    <small role="status">{notice}</small>
  </span>
}
export function ExampleBlock({ example, index }: { example: Example; index: number }) {
  return <section className="example">
    <h3>Example {index + 1}</h3>
    <div className="io-grid">
      <div>
        <label>Input <Copy label={'Copy example ' + (index + 1) + ' input'} text={example.input} /></label>
        <pre>{example.input.trimEnd()}</pre>
      </div>
      <div><label>Output</label><pre>{example.output.trimEnd()}</pre></div>
    </div>
    <p>{example.explanation}</p>
  </section>
}
const names = { cpp: 'C++', java: 'Java', python: 'Python' }
function Source({ source }: { source: string }) {
  return <pre className="starter-source" tabIndex={0} aria-label="Starter code">
    <code>
      {source.trimEnd().split('\n').map((line, i) => <span className="source-line" key={i}>
        <i aria-hidden="true">{i + 1}</i>
        <span>
          {line.split(/(\/\/.*|# .*|"[^"]*"|\b(?:include|int|return|public|static|void|class|import|def|using|for|if|new|namespace|from|throws)\b)/g).map((part, j) => <span
            key={j}
            className={j % 2 === 0 ? '' : part.startsWith('//') || part.startsWith('# ') ? 'token-comment' : 'token-keyword'}>
            {part}
          </span>)}
        </span>
      </span>)}
    </code>
  </pre>
}
export function StarterPreview({ detail }: { detail: Detail }) {
  const [lang, setLang] = useState<Language>((detail.starters[0]?.language ?? 'cpp'))
  const [index, setIndex] = useState(0)
  const starter = detail.starters.find(s => s.language === lang)!
  const example = detail.examples[index]
  if (!starter) return <aside className="catalog-editor"><header>Starter code unavailable</header></aside>
  return <aside className="catalog-editor">
    <header><h2><Code2 size={17} />Workspace preview</h2><span>Read-only</span></header>
    <div className="editor-tools">
      <select value={lang} aria-label="Starter language" onChange={e => setLang(e.target.value as Language)}>
        {detail.starters.map(s => <option key={s.language} value={s.language}>{names[s.language]}</option>)}
      </select>
      <Copy key={lang} label="Copy starter code" text={starter.source} />
      <button
        title="Reset preview"
        aria-label="Reset preview"
        onClick={() => { setLang((detail.starters[0]?.language ?? 'cpp')); setIndex(0) }}>
        <RotateCcw size={14} />
      </button>
    </div>
    <Source source={starter.source} />
    {example && <section className="preview-cases">
      <select aria-label="Preview example" value={index} onChange={e => setIndex(Number(e.target.value))}>
        {detail.examples.map((_, i) => <option key={i} value={i}>Public example {i + 1}</option>)}
      </select>
      <div className="io-grid">
        <div><label>Input</label><pre>{example.input.trimEnd()}</pre></div>
        <div><label>Expected output</label><pre>{example.output.trimEnd()}</pre></div>
      </div>
    </section>}
    <footer>
      <div>
        <button disabled><Play size={13} /> Run</button>
        <button disabled><Upload size={13} /> Submit</button>
      </div>
      <p>Code execution and judging arrive in a later phase.</p>
    </footer>
  </aside>
}
