import { FormEvent, useState } from 'react'
import { WeekRings, WeightGraph } from '../components/graphs'
import type { DayPlan, UserProfile, WeightEntry } from '../types'
import { localeCode, tr } from '../i18n'
import { toArabicNumber } from '../utils'

interface Totals {
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface ProgressPageProps {
  days: DayPlan[]
  weeklyTotals: Totals[]
  profile: UserProfile
  weightEntries: WeightEntry[]
  onAddWeight: (weight: number) => void
}

export function ProgressPage({ days, weeklyTotals, profile, weightEntries, onAddWeight }: ProgressPageProps) {
  const [weight, setWeight] = useState(String(profile.weight))
  const latest = weightEntries.at(-1)?.value ?? profile.weight
  const change = latest - (weightEntries[0]?.value ?? latest)
  const average = weeklyTotals.reduce((sum, day) => sum + day.calories, 0) / Math.max(1, weeklyTotals.length)
  const near = weeklyTotals.filter((day) => Math.abs(day.calories - profile.targetCalories) <= profile.targetCalories * 0.1).length
  const targets = { calories: profile.targetCalories, protein: profile.targetProtein, carbs: profile.targetCarbs, fat: profile.targetFat }
  const kg = tr('كغ', 'kg')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next = Number(weight)
    if (next > 30 && next < 300) onAddWeight(next)
  }

  return (
    <div className="progress-page">
      <dl className="fact-row card-surface">
        <div><dt>{tr('التغيّر من أول قياس', 'Change since the first')}</dt><dd>{change > 0 ? '+' : change < 0 ? '−' : ''}{toArabicNumber(Math.abs(change).toFixed(1))} <small>{kg}</small></dd></div>
        <div><dt>{tr('باقي للهدف', 'Left to goal')}</dt><dd>{toArabicNumber(Math.abs(latest - profile.targetWeight).toFixed(1))} <small>{kg}</small></dd></div>
        <div><dt>{tr('معدّل خطة الأسبوع', 'Week plan average')}</dt><dd>{toArabicNumber(Math.round(average))} <small>{tr('سعرة', 'kcal')}</small></dd></div>
        <div><dt>{tr('أيام قريبة من الهدف', 'Days near target')}</dt><dd>{toArabicNumber(near)} <small>{tr('من ٧', 'of 7')}</small></dd></div>
      </dl>
      <section className="progress-grid">
        <div className="card-surface progress-weight">
          <h2 className="tg-title">{tr('الوزن', 'Weight')}</h2>
          <WeightGraph entries={weightEntries} goal={profile.targetWeight} />
          <form className="weight-form" onSubmit={handleSubmit}>
            <label><span>{tr('سجّل وزنك اليوم', 'Log today’s weight')}</span><div><input type="number" min="30" max="300" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} /><small>kg</small></div></label>
            <button className="primary-btn" type="submit">{tr('إضافة القياس', 'Add entry')}</button>
          </form>
          <details className="chart-data-table"><summary>{tr('عرض القياسات كجدول', 'View measurements as a table')}</summary><div><table><thead><tr><th>{tr('التاريخ', 'Date')}</th><th>{tr('الوزن', 'Weight')}</th><th>{tr('التغيّر', 'Change')}</th></tr></thead><tbody>{weightEntries.map((entry, index) => { const delta = index ? entry.value - weightEntries[index - 1].value : null; return <tr key={`${entry.date}-table`}><td>{new Intl.DateTimeFormat(localeCode(), { dateStyle: 'medium' }).format(new Date(`${entry.date}T12:00:00`))}</td><td>{toArabicNumber(entry.value.toFixed(1))} kg</td><td>{delta === null ? '—' : `${delta > 0 ? '+' : ''}${toArabicNumber(delta.toFixed(1))} kg`}</td></tr> })}</tbody></table></div></details>
        </div>
        <div className="card-surface progress-week">
          <h2 className="tg-title">{tr('سعرات خطة الأسبوع', 'Calories planned this week')}</h2>
          <WeekRings days={days.map((day, index) => ({ id: day.id, long: day.isToday ? tr('اليوم', 'Today') : tr(day.date, day.dateEn), totals: weeklyTotals[index] }))} targets={targets} />
        </div>
      </section>
    </div>
  )
}
