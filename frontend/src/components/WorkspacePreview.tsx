import { useState } from 'react'
import { Braces, Check, ChevronDown, ChevronRight, Code2, FileCode2, FolderOpen, GitBranch, Hash, Terminal, Users } from 'lucide-react'
import { room } from '../data/demo'
import { highlight } from '../utils/highlight'

export function WorkspacePreview() {
  const [index, select] = useState(0)
  const file = room.files[index]
  return <figure className="workspace-window" id="workspace" aria-label="Illustrative coding workspace">
    <figcaption className="window-bar">
      <span className="window-lights" aria-hidden="true"><i /><i /><i /></span>
      <span className="window-title"><Terminal size={14} /> arena-workspace <span className="window-separator">/</span> <b>pair-session</b></span>
      <span className="preview-tag"><span />Illustrative preview</span>
    </figcaption>
    <div className="editor-body">
      <aside className="explorer" aria-label="Example file explorer">
        <div className="micro">Explorer</div>
        <div className="tree-root"><ChevronDown size={12} /><FolderOpen size={15} /> workspace</div>
        <div className="tree-files">
          {room.files.map((entry, i) => <button
            type="button"
            key={entry.name}
            aria-pressed={i === index}
            className={i === index ? 'selected' : ''}
            onClick={() => select(i)}>
            {i === 0 ? <Code2 size={14} /> : <Braces size={13} />}
            {entry.name}
          </button>)}
        </div>
      </aside>
      <div className="editor-main">
        <div className="file-tabs" aria-label="Preview files">
          {room.files.map((entry, i) => <button
            key={entry.name}
            type="button"
            aria-pressed={index === i}
            onClick={() => select(i)}
            className={index === i ? 'active' : ''}>
            {i === 0 ? <Code2 size={14} /> : <Braces size={13} />}
            {entry.name}
          </button>)}
        </div>
        <div className="editor-path"><FolderOpen size={12} /> workspace <ChevronRight size={11} /> <FileCode2 size={12} />{file.name}</div>
        <div className="code-scroll" tabIndex={0} aria-label={file.name + ' source preview'}>
          {file.lines.map((line, n) => <div key={n} className={'code-row ' + (index === 0 && n === 5 ? 'cursor-line' : '')}>
            <span className="line-no" aria-hidden="true">{n + 1}</span>
            <code>
              {highlight(line).map((token, j) => <span className={'token-' + token.kind} key={j}>{token.text}</span>)}
              {index === 0 && n === 5 && <span className="code-caret" aria-label="Illustrated cursor for Mira">
                <span>Mira</span>
              </span>}
            </code>
          </div>)}
        </div>
      </div>
      <aside className="session" aria-label="Example room details">
        <div className="micro"><Users size={13} /> Participants <span>02</span></div>
        {room.members.map(p => <div key={p.name} className="member">
          <span className={'avatar ' + p.color}>{p.initials}</span>
          <div><strong>{p.name}</strong><small>{p.role}</small></div>
        </div>)}
        <div className="session-rule" />
        <div className="micro"><Hash size={12} /> Session</div>
        <p>{room.name}</p>
      </aside>
    </div>
    <div className="status-bar">
      <span><GitBranch size={13} />{room.branch}</span>
      <span className="saved"><Check size={13} /> Sample file</span>
      <span className="status-right">{file.type}<i />UTF-8</span>
    </div>
  </figure>
}
