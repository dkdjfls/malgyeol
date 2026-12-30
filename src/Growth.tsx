import { useState, type PointerEvent } from 'react'
import { growthDays, growthStages, tickStep, type Day } from './growthData'
import { useLanguage } from './i18n'
import type { Entry } from './storage'

const SERIES = ['made', 'recalled'] as const

/** 표현이 쌓이고 익숙해지는 과정. 저장된 기록만으로 그리고 AI를 호출하지 않는다. */
export default function Growth({ entries }: { entries: Entry[] }) {
  const { t } = useLanguage()
  const shortDate = (time: number) => new Intl.DateTimeFormat(t.locale, { month: 'long', day: 'numeric' }).format(time)
  const [hover, setHover] = useState<number>()
  const days = growthDays(entries)
  const stages = growthStages(entries)
  const last = days.length - 1
  const step = tickStep(days[last].made)

  const x = (i: number) => (i / last) * 100
  const y = (count: number) => 100 - (count / (step * 2)) * 100
  const path = (key: keyof Day) => days.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d[key])}`).join('')

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setHover(Math.max(0, Math.min(last, Math.round(((e.clientX - box.left) / box.width) * last))))
  }
  const at = hover === undefined ? last : Math.min(hover, last)

  return (
    <section className="growth" aria-labelledby="growth-title">
      <h2 id="growth-title">{t.growth}</h2>
      <p className="lead">
        {t.growthLead(days[last].made, days[last].recalled)}
      </p>

      <ul className="legend">
        {SERIES.map((key) => (
          <li key={key} className={key}>{t[key]} <strong>{days[last][key]}</strong></li>
        ))}
      </ul>
      <div className="chart">
        <div className="ticks" aria-hidden="true">
          {[2, 1, 0].map((n) => <span key={n}>{n * step}</span>)}
        </div>
        <div
          className="plot"
          role="img"
          aria-label={t.chartLabel(shortDate(days[0].time), [days[0].made, days[last].made], [days[0].recalled, days[last].recalled])}
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={() => setHover(undefined)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((line) => <path key={line} className="grid" d={`M0 ${line}H100`} />)}
            {hover !== undefined && <path className="cross" d={`M${x(at)} 0V100`} />}
            {SERIES.map((key) => <path key={key} className={key} d={path(key)} />)}
          </svg>
          {SERIES.map((key) => (
            <i key={key} className={key} style={{ left: `${x(at)}%`, top: `${y(days[at][key])}%` }} />
          ))}
          {hover !== undefined && (
            <div className="tip" style={{ left: `${x(at)}%`, translate: `-${x(at)}% 0` }}>
              <strong>{at === last ? t.today : shortDate(days[at].time)}</strong>
              {SERIES.map((key) => <span key={key}>{t[key]} {t.count(days[at][key])}</span>)}
            </div>
          )}
        </div>
        <div className="range" aria-hidden="true">
          <span>{shortDate(days[0].time)}</span>
          <span>{t.today}</span>
        </div>
      </div>

      <h3>{t.stagesTitle}</h3>
      <ul className="stages">
        {stages.map(({ key, count }) => (
          <li key={key}>
            <span>{t.stages[key]}</span>
            <span className="track"><i style={{ width: `${(count / entries.length) * 100}%` }} /></span>
            <strong>{t.count(count)}</strong>
          </li>
        ))}
      </ul>

      <details>
        <summary>{t.numbers}</summary>
        <table>
          <thead>
            <tr><th scope="col">{t.date}</th>{SERIES.map((key) => <th key={key} scope="col">{t[key]}</th>)}</tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.time}><td>{shortDate(d.time)}</td><td>{d.made}</td><td>{d.recalled}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
