import { Link } from 'react-router-dom'
import { Braces, CalendarDays, Check, CircleDot, Code2, Flag, Layers3, ListChecks, MessagesSquare, PieChart, Timer, Video, X } from 'lucide-react'
import { ActivityHeatmap } from '../components/ActivityHeatmap'
import { challenge, contests, progress, recent } from '../data/demo'

export function Overview() {
  const solved = progress.reduce((sum, item) => sum + item.count, 0)
  const goal = progress.reduce((sum, item) => sum + item.goal, 0)
  return <>
    <div className="page-intro">
      <div className="section-label"><Layers3 size={14} /> Overview</div>
      <h1>Welcome to your workspace.</h1>
      <p>A preview of your coding activity, progress and upcoming challenges.</p>
    </div>
    <div className="overview-grid">
      <section className="panel progress-panel">
        <div className="panel-heading">
          <h2><PieChart size={17} /> Problem-solving progress</h2>
        </div>
        <div className="progress-summary">
          <strong>{solved}</strong>
          <div><b>problems solved</b><span>of {goal} in the sample goal</span></div>
        </div>
        <div className="progress-track" aria-hidden="true">
          {progress.map(row => <i
            key={row.difficulty}
            className={row.difficulty.toLowerCase()}
            style={{ width: row.count / goal * 100 + '%' }} />)}
        </div>
        <div className="difficulty-list">
          {progress.map(row => <div key={row.difficulty}>
            <span>
              <i className={'diff-dot ' + row.difficulty.toLowerCase()} />
              {row.difficulty}
            </span>
            <b>{row.count} <small>/ {row.goal}</small></b>
          </div>)}
        </div>
      </section>
      <ActivityHeatmap />
    </div>
    <div className="overview-grid second-grid">
      <section className="panel submission-panel">
        <div className="panel-heading">
          <h2><ListChecks size={17} /> Recent submissions</h2>
          <Link to="/app/submissions">View all</Link>
        </div>
        <div className="table-scroll" tabIndex={0} aria-label="Recent sample submissions">
          <table>
            <thead><tr><th>Problem</th><th>Result</th><th>Language</th><th>Date</th></tr></thead>
            <tbody>
              {recent.map(r => <tr key={r.name}>
                <td>
                  <b>{r.name}</b>
                  <span className={'diff-text ' + r.difficulty.toLowerCase()}>{r.difficulty}</span>
                </td>
                <td>
                  <span className={'verdict ' + (r.result === 'Accepted' ? 'accepted' : 'wrong')}>
                    {r.result === 'Accepted' ? <Check size={12} /> : <X size={12} />}
                    {r.result}
                  </span>
                </td>
                <td>{r.language}</td>
                <td>{r.when}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel daily">
        <div className="section-label"><Flag size={14} /> Daily challenge</div>
        <div className="challenge-meta">
          <span className="difficulty-badge">{challenge.difficulty}</span>
          <span>{challenge.topic}</span>
        </div>
        <h2>{challenge.name}</h2>
        <p>Sample problem selection</p>
        <Link className="button secondary" to="/app/problems"><Braces size={15} /> Explore problems</Link>
      </section>
    </div>
    <div className="overview-grid second-grid">
      <section className="panel">
        <div className="panel-heading">
          <h2><CalendarDays size={17} /> Upcoming contests</h2>
          <Link to="/app/contests">View all</Link>
        </div>
        {contests.map(c => <div className="contest-row" key={c.day}>
          <span className="date-block"><small>{c.month}</small><b>{c.day}</b></span>
          <div><b>{c.name}</b><p><Timer size={12} />{c.detail}</p></div>
          <span className="sample-label">Sample</span>
        </div>)}
      </section>
      <section className="panel quick-panel">
        <div className="panel-heading"><h2><CircleDot size={17} /> Quick actions</h2></div>
        <Link to="/app/problems"><Code2 size={16} /> Browse problems</Link>
        <Link to="/app/rooms"><MessagesSquare size={16} /> Explore rooms</Link>
        <Link to="/app/interviews"><Video size={16} /> Preview interviews</Link>
      </section>
    </div>
  </>
}
