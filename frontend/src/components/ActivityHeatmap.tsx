import { useState } from 'react'
import { Activity } from 'lucide-react'
import { activity } from '../data/demo'

export function ActivityHeatmap() {
  const [weeks, setWeeks] = useState(26)
  const days = activity.slice(-7 * weeks)
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const active = days.filter(day => day.count > 0).length
  const monthLabels = Array.from({ length: weeks }, (_, w) => {
    const date = days[w * 7 + 3].date
    const prev = w ? days[(w - 1) * 7 + 3].date : null
    return !prev || date.getUTCMonth() !== prev.getUTCMonth() ? date.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) : ''
  })
  return <section className="panel activity-panel">
    <div className="panel-heading">
      <h2><Activity size={17} /> Coding activity</h2>
      <select aria-label="Coding activity period" value={weeks} onChange={e => setWeeks(Number(e.target.value))}>
        <option value="26">26 weeks</option>
        <option value="13">13 weeks</option>
      </select>
    </div>
    <p className="panel-sub">{total} sample submissions across {active} active days</p>
    <div
      className="heatmap-scroll"
      role="img"
      aria-label={'Activity heatmap for ' + weeks + ' weeks, ' + active + ' active days and ' + total + ' sample submissions.'}>
      <div className="heatmap-frame" style={{ '--weeks': weeks } as React.CSSProperties}>
        <div className="heat-months">
          {monthLabels.map((label, i) => <span key={i}>{label}</span>)}
        </div>
        <div className="day-labels"><span>Mon</span><span>Wed</span><span>Fri</span></div>
        <div className="heat-cells">
          {days.map(({ date, count }) => <i
            className={'heat h' + count}
            key={date.toISOString()}
            title={date.toISOString().slice(0, 10) + ' · ' + count + ' submissions'} />)}
        </div>
      </div>
    </div>
    <div className="heat-legend">Less {[0, 1, 2, 3, 4].map(n => <i key={n} className={'heat h' + n} />)} More</div>
  </section>
}
