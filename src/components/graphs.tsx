/** The app's own instruments: a dial made of the day's plates, a week of rings, a card that fills with water,
 *  a scrubbable weight curve. Every one answers to a mouse, a finger and the keyboard, and mirrors in Arabic. */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import type { MealOption } from '../types'
import { ArrowLeft, Check, Minus, Plus } from '../icons'
import { MealThumbnail } from './MealThumbnail'
import { getActiveLanguage, localeCode, tr } from '../i18n'
import { toArabicNumber } from '../utils'

export interface Totals { calories: number; protein: number; carbs: number; fat: number }
export type Macro = 'protein' | 'carbs' | 'fat'
const macroName = (macro: Macro) => macro === 'protein' ? tr('بروتين', 'Protein', 'Protéines') : macro === 'carbs' ? tr('كارب', 'Carbs', 'Glucides') : tr('دهون', 'Fat', 'Lipides')
const kcalWord = () => tr('سعرة', 'kcal')
const whole = (value: number) => toArabicNumber(Math.round(value))
const isRtl = () => getActiveLanguage() === 'ar'
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/** Numbers that glide to their new values, starting from wherever they are on screen. */
function useGlide(target: number[], from?: number[]) {
  const [values, setValues] = useState(from ?? target)
  const live = useRef(values)
  const key = target.map((value) => value.toFixed(3)).join()
  useEffect(() => {
    const put = (next: number[]) => { live.current = next; setValues(next) }
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.hidden || live.current.length !== target.length
    if (still) { put(target); return }
    const start = live.current
    const begun = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const part = clamp((now - begun) / 520, 0, 1)
      const eased = 1 - (1 - part) ** 4
      put(target.map((value, index) => start[index] + (value - start[index]) * eased))
      if (part < 1) frame = requestAnimationFrame(step)
    })
    const settle = window.setTimeout(() => put(target), 900)
    return () => { cancelAnimationFrame(frame); window.clearTimeout(settle) }
  }, [key])
  return values.length === target.length ? values : target
}

/** Follow the pointer along a graph: hover with a mouse, press and drag with a finger. */
function useScrub(onMove: (share: number) => void, onEnd: () => void) {
  const share = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    return clamp((event.clientX - box.left) / box.width, 0, 1)
  }
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => { if (event.pointerType !== 'mouse') event.currentTarget.setPointerCapture(event.pointerId); onMove(share(event)) },
    onPointerMove: (event: PointerEvent<HTMLElement>) => onMove(share(event)),
    onPointerUp: (event: PointerEvent<HTMLElement>) => { if (event.pointerType !== 'mouse') onEnd() },
    onPointerCancel: onEnd,
    onPointerLeave: (event: PointerEvent<HTMLElement>) => { if (event.pointerType === 'mouse') onEnd() },
  }
}

export function Headline({ label, value, unit, note, tone }: { label: string; value: string; unit: string; note?: ReactNode; tone?: 'good' | 'warn' }) {
  return <div className="tg-head"><span>{label}</span><strong>{value}<small>{unit}</small></strong>{note ? <em className={tone}>{note}</em> : null}</div>
}

export interface DayColumn { id: string; long: string; totals: Totals; plates?: MealOption[] }
/** Day names lose the Arabic article, or shrink to three letters, so seven fit on a phone. */
const shortDay = (id: string) => { const name = new Intl.DateTimeFormat(localeCode(), { weekday: 'long' }).format(new Date(`${id}T12:00:00`)); return isRtl() ? name.replace(/^ال/, '') : name.slice(0, 3) }
const MACROS: Macro[] = ['protein', 'carbs', 'fat']
const ENERGY: Record<Macro, number> = { protein: 4, carbs: 4, fat: 9 }
const rad = (degrees: number) => (degrees * Math.PI) / 180

/** An arc on a circle, in degrees clockwise from the top. */
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const end = Math.min(to, from + 359.9)
  const point = (angle: number) => `${(cx + r * Math.sin(rad(angle))).toFixed(2)} ${(cy - r * Math.cos(rad(angle))).toFixed(2)}`
  return `M${point(from)}A${r} ${r} 0 ${end - from > 180 ? 1 : 0} 1 ${point(end)}`
}

// ------------------------------------------------------------------ today: a dial made of the day's plates

export interface DialMeal { id: string; title: string; option?: MealOption; totals: Totals }
const SWEEP = 252, DIAL_R = 142

export function MealDial({ meals, fruit = [], totals, targets, onOpen }: { meals: DialMeal[]; fruit?: string[]; totals: Totals; targets: Totals; onOpen?: (id: string) => void }) {
  const [hover, setHover] = useState<string | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const rtl = isRtl()
  const eaten = meals.filter((meal) => meal.totals.calories > 0)
  const extra = Math.max(0, totals.calories - eaten.reduce((sum, meal) => sum + meal.totals.calories, 0))
  const scale = Math.max(targets.calories, totals.calories, 1)
  const parts = [...eaten.map((meal) => ({ id: meal.id, title: meal.title, option: meal.option, photo: '', totals: meal.totals })), ...(extra > 1 ? [{ id: 'fruit', title: tr('الفواكه', 'Fruit', 'Fruits'), option: undefined, photo: fruit[0] ?? '', totals: { calories: extra, ...Object.fromEntries(MACROS.map((macro) => [macro, Math.max(0, totals[macro] - eaten.reduce((sum, meal) => sum + meal.totals[macro], 0))])) } as Totals }] : [])]
  const shares = useGlide(parts.map((part) => part.totals.calories / scale), parts.map(() => 0))
  const active = parts.find((part) => part.id === (hover ?? picked)) ?? null
  const shown = active?.totals ?? totals
  const [kcal, ...grams] = useGlide([shown.calories, ...MACROS.map((macro) => shown[macro])])
  const left = targets.calories - totals.calories
  const at = (angle: number) => rtl ? -angle : angle
  let start = -SWEEP / 2
  const placed = parts.map((part, index) => { const from = start; start += shares[index] * SWEEP; return { ...part, from, to: start, spot: (from + start) / 2 } })
  // plates of neighbouring small meals step apart instead of covering each other
  const plates = placed.filter((part) => part.option || part.photo)
  for (let pass = 0; pass < 6; pass += 1) plates.forEach((part, index) => { const next = plates[index + 1]; const short = next ? 25 - (next.spot - part.spot) : 0; if (next && short > 0) { part.spot -= short / 2; next.spot += short / 2 } })
  const draw = (from: number, to: number) => rtl ? arc(180, 172, DIAL_R, at(to), at(from)) : arc(180, 172, DIAL_R, from, to)
  return (
    <div className="dial">
      <div className="dial-face" onPointerLeave={() => setHover(null)}>
        <svg viewBox="0 0 360 290" aria-hidden>
          {SWEEP / 2 - start > 9 ? <path className="dial-track" d={draw(start + (parts.length ? 4.6 : 0), SWEEP / 2)} /> : null}
          {placed.map((part) => {
            const inset = Math.min(4.6, (part.to - part.from) / 2.2)
            return part.to - part.from > 0.6 ? <path key={part.id} className={active && active !== parts.find((item) => item.id === part.id) ? 'dial-part dim' : 'dial-part'} d={draw(part.from + inset, part.to - inset)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(part.id) }} onClick={() => setPicked(picked === part.id ? null : part.id)} /> : null
          })}
        </svg>
        {plates.map((part) => (
          <button key={part.id} type="button" className={active?.id === part.id ? 'dial-plate on' : 'dial-plate'} aria-pressed={picked === part.id} aria-label={`${part.title}: ${whole(part.totals.calories)} ${kcalWord()}`} style={{ left: `${((180 + DIAL_R * Math.sin(rad(at(part.spot)))) / 360) * 100}%`, top: `${((172 - DIAL_R * Math.cos(rad(part.spot))) / 290) * 100}%` }}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(part.id) }} onClick={() => setPicked(picked === part.id ? null : part.id)}>
            {part.photo ? <span className="dial-photo"><img src={part.photo} alt="" /></span> : <MealThumbnail option={part.option} className="dial-photo" />}
          </button>
        ))}
        <div className="dial-middle" aria-live="polite">
          <span>{active ? active.title : tr('خطة اليوم', 'Planned today')}</span>
          <strong>{whole(kcal)}</strong>
          <small>{active ? `${whole((active.totals.calories / Math.max(1, totals.calories)) * 100)}% ${tr('من سعرات اليوم', 'of the day')}` : Math.abs(left) < 25 ? tr('على الهدف تماماً', 'Right on target') : left > 0 ? tr(`باقي ${whole(left)} سعرة`, `${whole(left)} kcal left`) : tr(`${whole(-left)} سعرة فوق الهدف`, `${whole(-left)} kcal over`)}</small>
        </div>
      </div>
      <div className="dial-macros">
        {MACROS.map((macro, index) => (
          <div key={macro} style={{ '--c': `var(--${macro})`, '--p': clamp(grams[index] / Math.max(1, targets[macro]), 0, 1) } as CSSProperties}>
            <span>{macroName(macro)}</span><b>{whole(grams[index])}<small>/{whole(targets[macro])} {tr('غ', 'g')}</small></b><i />
          </div>
        ))}
      </div>
      {onOpen && active && active.id !== 'fruit' ? <button type="button" className="dial-open" onClick={() => onOpen(active.id)}><span>{tr(`افتح ${active.title}`, `Open ${active.title}`)}</span><ArrowLeft size={17} className="icon-forward" /></button> : null}
    </div>
  )
}

// ------------------------------------------------------------------ the week: a ring for every day

export function WeekRings({ days, targets, onOpen }: { days: DayColumn[]; targets: Totals; onOpen?: (id: string) => void }) {
  const [hover, setHover] = useState<number | null>(null)
  const [picked, setPicked] = useState(0)
  const rtl = isRtl()
  const index = Math.min(hover ?? picked, days.length - 1)
  const day = days[index]
  const [kcal, ...grams] = useGlide(day ? [day.totals.calories, ...MACROS.map((macro) => day.totals[macro])] : [0, 0, 0, 0])
  const [grow] = useGlide([1], [0])
  if (!day) return null
  const gap = day.totals.calories - targets.calories
  const close = Math.abs(gap) <= targets.calories * 0.1
  return (
    <div className="week" onPointerLeave={() => setHover(null)}>
      <div className="week-top">
        <Headline label={day.long} value={whole(kcal)} unit={kcalWord()} note={Math.abs(gap) < 25 ? tr('على الهدف تماماً', 'Right on target') : gap > 0 ? tr(`${whole(gap)} فوق الهدف`, `${whole(gap)} over target`) : tr(`${whole(-gap)} تحت الهدف`, `${whole(-gap)} under target`)} tone={close ? 'good' : 'warn'} />
        <ul className="week-macros">{MACROS.map((macro, order) => <li key={macro} style={{ '--c': `var(--${macro})` } as CSSProperties}><span>{macroName(macro)}</span><b>{whole(grams[order])}<small>{tr('غ', 'g')}</small></b></li>)}</ul>
      </div>
      <div className="week-days" role="group" aria-label={tr('أيام الأسبوع', 'Days of the week')}>
        {days.map((item, order) => {
          const energy = MACROS.map((macro) => item.totals[macro] * ENERGY[macro])
          const all = energy.reduce((sum, value) => sum + value, 0) || 1
          const full = Math.min(1, item.totals.calories / Math.max(1, targets.calories)) * 360 * grow
          let from = 0
          return (
            <button key={item.id} type="button" className={order === index ? 'on' : ''} aria-pressed={order === picked} aria-label={`${item.long}: ${whole(item.totals.calories)} ${kcalWord()}`} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(order) }} onFocus={() => setPicked(order)} onClick={() => setPicked(order)}>
              <span className="week-name">{shortDay(item.id)}</span>
              <svg viewBox="0 0 48 48" aria-hidden>
                <circle className="week-track" cx="24" cy="24" r="19" />
                {MACROS.map((macro, part) => { const size = (energy[part] / all) * full, begin = from + 5, end = from + size - 5; from += size; return end > begin ? <path key={macro} stroke={`var(--${macro})`} d={rtl ? arc(24, 24, 19, -end, -begin) : arc(24, 24, 19, begin, end)} /> : null })}
              </svg>
              <span className="week-date">{toArabicNumber(Number(item.id.slice(8)))}</span>
            </button>
          )
        })}
      </div>
      {day.plates?.length || onOpen ? <div className="week-foot">
        <div className="week-plates" aria-hidden>{day.plates?.map((plate, order) => <MealThumbnail key={`${day.id}-${order}`} option={plate} className="week-plate" />)}</div>
        {onOpen ? <button type="button" onClick={() => onOpen(day.id)}><span>{tr('افتح اليوم', 'Open the day')}</span><ArrowLeft size={17} className="icon-forward" /></button> : null}
      </div> : null}
    </div>
  )
}

// ------------------------------------------------------------------ water: the card is the glass

export function WaterGraph({ value, goal = 8, onChange }: { value: number; goal?: number; onChange: (value: number) => void }) {
  const card = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const TOP = 0.86
  const live = drag ?? value
  const shown = Math.round(live)
  const level = (clamp(live, 0, goal) / goal) * TOP * 100
  const read = (event: PointerEvent<HTMLElement>) => {
    const box = card.current!.getBoundingClientRect()
    return clamp(((box.bottom - event.clientY) / box.height / TOP) * goal, 0, goal)
  }
  const copy = <><span>{tr('الماء اليوم', 'Water today')}</span><strong>{toArabicNumber(shown)}<small>{shown >= goal ? tr('وصلت لهدفك', 'Goal reached') : tr(`من ${toArabicNumber(goal)} أكواب`, `of ${goal} glasses`)}</small></strong></>
  return (
    <div className={drag === null ? 'glass-card' : 'glass-card held'} ref={card} style={{ '--level': level } as CSSProperties}>
      <div className="glass-crest" aria-hidden />
      <div className="glass-copy">{copy}</div>
      <div className="glass-water" aria-hidden><div className="glass-copy">{copy}</div></div>
      <div className="glass-grip" role="slider" tabIndex={0} aria-orientation="vertical" aria-label={tr('أكواب الماء', 'Glasses of water')} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={shown}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDrag(read(event)) }} onPointerMove={(event) => { if (drag !== null) setDrag(read(event)) }}
        onPointerUp={() => { if (drag !== null && Math.round(drag) !== value) onChange(Math.round(drag)); setDrag(null) }} onPointerCancel={() => setDrag(null)}
        onKeyDown={(event) => { const step = { ArrowUp: 1, ArrowDown: -1 }[event.key]; if (step) { event.preventDefault(); onChange(clamp(value + step, 0, goal)) } }}><i /></div>
      <div className="glass-buttons">
        <button type="button" disabled={value <= 0} aria-label={tr('ناقص كوب', 'Remove one')} onClick={() => onChange(value - 1)}><Minus size={20} /></button>
        <button type="button" disabled={value >= goal} aria-label={tr('زيد كوب', 'Add a glass')} onClick={() => onChange(value + 1)}><Plus size={20} /></button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ weight, and where it is heading

const DAY = 86_400_000
export function WeightGraph({ entries, goal }: { entries: { date: string; value: number }[]; goal: number }) {
  const [ref, measured] = useWidth()
  const [mode, setMode] = useState<'past' | 'ahead'>('past')
  const [at, setAt] = useState<number | null>(null)
  const fill = useId()
  const rtl = isRtl()
  const width = Math.max(240, measured), height = width < 560 ? 230 : 290
  const points = useMemo(() => entries.map((entry) => ({ t: new Date(`${entry.date}T12:00:00`).getTime(), v: entry.value })).sort((a, b) => a.t - b.t), [entries])
  const first = points[0], last = points.at(-1)
  const perDay = first && last && last.t > first.t ? (last.v - first.v) / ((last.t - first.t) / DAY) : 0
  const away = last ? goal - last.v : 0
  const daysLeft = perDay && Math.sign(perDay) === Math.sign(away) && Math.abs(away) > 0.05 ? away / perDay : null
  const reachable = daysLeft !== null && daysLeft < 730
  const ahead = mode === 'ahead' && reachable
  const arrive = last && reachable ? last.t + daysLeft! * DAY : null
  const values = points.map((point) => point.v)
  const low = Math.min(...values, ...(ahead ? [goal] : [])), high = Math.max(...values, ...(ahead ? [goal] : []))
  const room = Math.max(0.6, (high - low) * 0.22)
  const view = useGlide([first?.t ?? 0, ahead ? arrive! : Math.max(last?.t ?? 1, (first?.t ?? 0) + DAY), low - room, high + room].map((n, i) => i < 2 ? n / DAY : n))
  if (!first || !last) return <div className="tg-empty">{tr('أضف أول قياس ليبدأ الرسم.', 'Add your first measurement to start the graph.')}</div>
  const [t0, t1, v0, v1] = [view[0] * DAY, view[1] * DAY, view[2], view[3]]
  const padTop = 34, padBottom = 54, edge = 14, axis = 14
  const x = (t: number) => { const part = (t - t0) / Math.max(1, t1 - t0); return rtl ? width - axis - part * (width - axis - edge) : axis + part * (width - axis - edge) }
  const y = (v: number) => padTop + (1 - (v - v0) / Math.max(0.1, v1 - v0)) * (height - padTop - padBottom)
  const path = points.map((point, index) => {
    if (!index) return `M${x(point.t)} ${y(point.v)}`
    const before = points[index - 1], mid = (x(before.t) + x(point.t)) / 2
    return `C${mid} ${y(before.v)} ${mid} ${y(point.v)} ${x(point.t)} ${y(point.v)}`
  }).join('')
  const move = (share: number) => {
    const t = t0 + clamp(((rtl ? 1 - share : share) * width - axis) / (width - axis - edge), 0, 1) * (t1 - t0)
    setAt(t > last.t + DAY && ahead ? t : points.reduce((best, point) => Math.abs(point.t - t) < Math.abs(best.t - t) ? point : best).t)
  }
  const scrub = useScrub(move, () => setAt(null))
  const order = points.findIndex((point) => point.t === (at ?? last.t))
  const guessed = at !== null && at > last.t
  const shown = guessed ? last.v + perDay * ((at - last.t) / DAY) : points[order]?.v ?? last.v
  const before = order > 0 ? points[order - 1].v : null
  const day = (t: number, long = false) => new Intl.DateTimeFormat(localeCode(), long ? { day: 'numeric', month: 'long', ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' as const } : {}) } : { day: 'numeric', month: 'short' }).format(new Date(t))
  const diff = guessed || before === null ? null : shown - before
  const kg = tr('كغ', 'kg')
  const note = guessed ? tr('تقدير على نفس الوتيرة', 'Estimate at this pace')
    : at === null && ahead ? tr(`على هالوتيرة بتوصل لـ ${toArabicNumber(goal)} حوالي ${day(arrive!, true)}`, `At this pace you reach ${toArabicNumber(goal)} around ${day(arrive!, true)}`)
      : diff === null ? tr('أول قياس', 'First measurement') : `${diff > 0 ? '+' : diff < 0 ? '−' : ''}${toArabicNumber(Math.abs(diff).toFixed(1))} ${kg} ${tr('عن القياس اللي قبلو', 'since the one before')}`
  const top = points.reduce((best, point) => point.v > best.v ? point : best), bottom = points.reduce((best, point) => point.v < best.v ? point : best)
  const ends = !ahead && top.v !== bottom.v ? [top, bottom] : []
  // Never more names than days, so a new account's first weight shows its date once.
  const names = Math.min(1 + Math.max(1, Math.min(4, Math.floor((width - axis) / 105))), 1 + Math.round(((ahead ? arrive! : last.t) - first.t) / DAY))
  return (
    <div className="tg-weight">
      <div className="tg-top">
        <Headline label={at === null ? tr('آخر قياس', 'Latest') : day(at, true)} value={toArabicNumber(shown.toFixed(1))} unit={kg} note={note} tone={diff !== null && !ahead ? (diff === 0 || Math.sign(diff) === Math.sign(away || diff) ? 'good' : 'warn') : undefined} />
        {reachable ? <div className="tg-switch" role="group"><button type="button" aria-pressed={mode === 'past'} onClick={() => setMode('past')}>{tr('القياسات', 'So far')}</button><button type="button" aria-pressed={mode === 'ahead'} onClick={() => setMode('ahead')}>{tr('لوين رايح', 'What’s ahead')}</button></div> : null}
      </div>
      <div className="tg-plot" ref={ref} style={{ height }}>
        <div className="tg-surface" role="slider" tabIndex={0} aria-label={tr('تنقّل بين القياسات', 'Move between measurements')} aria-valuemin={1} aria-valuemax={points.length} aria-valuenow={Math.max(1, order + 1)} aria-valuetext={`${day(at ?? last.t, true)}: ${shown.toFixed(1)} ${kg}`} {...scrub} onBlur={() => setAt(null)}
          onKeyDown={(event) => { const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key]; if (step) { event.preventDefault(); setAt(points[clamp((order < 0 ? points.length - 1 : order) + step, 0, points.length - 1)].t) } }}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
            <defs><linearGradient id={fill} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--text)" stopOpacity=".13" /><stop offset="1" stopColor="var(--text)" stopOpacity="0" /></linearGradient><clipPath id={`${fill}c`}><rect width={width} height={height - 26} /></clipPath></defs>
            <g clipPath={`url(#${fill}c)`}>
              {points.length > 1 ? <path d={`${path}L${x(last.t)} ${height}L${x(first.t)} ${height}Z`} fill={`url(#${fill})`} /> : null}
              {goal > v0 && goal < v1 ? <><line className="tg-goal" x1={rtl ? 0 : axis} x2={rtl ? width - axis : width} y1={y(goal)} y2={y(goal)} /></> : null}
              {ahead ? <line className="tg-ahead" x1={x(last.t)} y1={y(last.v)} x2={x(arrive!)} y2={y(goal)} /> : null}
              <path className="tg-line" d={path} />
              <circle className="tg-halo" cx={x(points[Math.max(0, order)].t)} cy={y(points[Math.max(0, order)].v)} r={13} /><circle className="tg-point" cx={x(points[Math.max(0, order)].t)} cy={y(points[Math.max(0, order)].v)} r={6.5} />
              {ahead ? <circle className="tg-arrive" cx={x(arrive!)} cy={y(goal)} r={7} /> : null}
              {at !== null ? <line className="tg-cursor" x1={x(at)} x2={x(at)} y1={padTop} y2={height - padBottom} /> : null}
              {guessed ? <circle className="tg-dot" cx={x(at)} cy={y(shown)} r={6} /> : null}
            </g>
            {at === null ? ends.map((point, index) => <text key={index} className="tg-end" x={clamp(x(point.t), 22, width - 22)} y={y(point.v) + (index ? 24 : -14)} textAnchor="middle">{toArabicNumber(point.v.toFixed(1))}</text>) : null}
            {goal > v0 && goal < v1 ? <text className="tg-end" x={rtl ? 0 : width} y={y(goal) + 20} textAnchor={rtl ? 'start' : 'end'}>{tr('الهدف', 'Goal')} {toArabicNumber(goal)}</text> : null}
            {Array.from({ length: names }, (_, index) => { const part = names > 1 ? index / (names - 1) : 0, t = t0 + (t1 - t0) * part, start = part === 0, end = part === 1; return <text key={index} x={start ? (rtl ? width - axis : axis) : end ? (rtl ? 0 : width) : x(t)} y={height - 8} textAnchor={start ? (rtl ? 'end' : 'start') : end ? (rtl ? 'start' : 'end') : 'middle'}>{day(t)}</text> })}
          </svg>
        </div>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ tasks ticked: two weeks of days

export function AdherenceGraph({ days, total, streak }: { days: { id: string; done: number }[]; total: number; streak?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const at = hover ?? picked
  const day = days[at ?? days.length - 1]
  const date = (id: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(localeCode(), options).format(new Date(`${id}T12:00:00`))
  const name = (id: string) => date(id, { weekday: 'long', day: 'numeric', month: 'short' })
  const run = streak !== undefined && at === null
  return (
    <div className="beads">
      {run
        ? <Headline label={tr('أيام كاملة ورا بعض', 'Full days in a row')} value={toArabicNumber(streak)} unit={tr('يوم', streak === 1 ? 'day' : 'days')} note={streak ? tr('كمّل، ما تقطعها', 'Keep it going') : tr('كمّل مهام اليوم لتبلّش', 'Finish today’s tasks to start')} />
        : <Headline label={name(day.id)} value={toArabicNumber(day.done)} unit={tr(`من ${toArabicNumber(total)} مهام`, `of ${total} tasks`)} note={day.done === total ? tr('يوم كامل', 'Complete day') : day.done ? tr(`ناقص ${toArabicNumber(total - day.done)}`, `${total - day.done} to go`) : tr('ما في تسجيل', 'Nothing logged')} tone={day.done === total ? 'good' : undefined} />}
      <div className="beads-grid" onPointerLeave={() => setHover(null)}>
        {days.slice(-7).map((item) => <span key={item.id} aria-hidden>{date(item.id, { weekday: 'narrow' })}</span>)}
        {days.map((item, index) => (
          <button key={item.id} type="button" className={`${item.done === total ? 'full' : ''}${item === day && !run ? ' on' : ''}${index === days.length - 1 ? ' today' : ''}`} aria-label={`${name(item.id)}: ${item.done}/${total}`} aria-pressed={index === picked} style={{ '--p': item.done / Math.max(1, total) } as CSSProperties}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(index) }} onClick={() => setPicked(picked === index ? null : index)}>
            <i>{item.done === total ? <Check size={15} /> : toArabicNumber(Number(item.id.slice(8)))}</i>
          </button>
        ))}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ body mass index: a ruler that rises under the finger

export function BmiGraph({ bmi, height }: { bmi: number; height: number }) {
  const [at, setAt] = useState<number | null>(null)
  const low = 15, high = 40
  const rtl = isRtl()
  const value = at ?? bmi
  const [needle] = useGlide([clamp(value, low, high)], [low])
  const zones = [{ to: 18.5, name: tr('أقل من الطبيعي', 'Underweight'), color: 'var(--water)' }, { to: 25, name: tr('طبيعي', 'Healthy'), color: 'var(--good)' }, { to: 30, name: tr('زيادة وزن', 'Overweight'), color: 'var(--carbs)' }, { to: Infinity, name: tr('سمنة', 'Obesity'), color: 'var(--protein)' }]
  const zoneOf = (mark: number) => zones.find((item) => mark < item.to) ?? zones[3]
  const zone = zoneOf(value)
  const scrub = useScrub((share) => setAt(Math.round((low + (rtl ? 1 - share : share) * (high - low)) * 10) / 10), () => setAt(null))
  return (
    <div className="ruler">
      <Headline label={at === null ? tr('مؤشر كتلة جسمك', 'Your body mass index') : tr('لو كان وزنك', 'If you weighed')} value={toArabicNumber((at === null ? bmi : at * (height / 100) ** 2).toFixed(1))} unit={at === null ? 'BMI' : tr('كغ', 'kg')} note={at === null ? zone.name : `BMI ${toArabicNumber(at.toFixed(1))} · ${zone.name}`} tone={zone === zones[1] ? 'good' : 'warn'} />
      <div className="ruler-ticks" role="slider" tabIndex={0} aria-label={tr('جرّب وزناً آخر', 'Try another weight')} aria-valuemin={low} aria-valuemax={high} aria-valuenow={value} aria-valuetext={`${value.toFixed(1)}, ${zone.name}`} {...scrub} onBlur={() => setAt(null)}
        onKeyDown={(event) => { const step = { ArrowRight: rtl ? -0.5 : 0.5, ArrowLeft: rtl ? 0.5 : -0.5 }[event.key]; if (step) { event.preventDefault(); setAt(clamp(value + step, low, high)) } }}>
        {Array.from({ length: 51 }, (_, index) => { const mark = low + index / 2, near = Math.exp(-((mark - needle) ** 2) / 2.4); return <i key={mark} style={{ height: `${28 + near * 72}%`, background: zoneOf(mark).color, opacity: 0.38 + near * 0.62 }} /> })}
      </div>
      <div className="ruler-names" aria-hidden>{[18.5, 25, 30].map((mark) => <span key={mark} style={{ insetInlineStart: `${((mark - low) / (high - low)) * 100}%` }}>{toArabicNumber(mark)}</span>)}</div>
    </div>
  )
}
