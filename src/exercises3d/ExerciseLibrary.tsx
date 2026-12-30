import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from '../icons'
import { tr } from '../i18n'
import { toArabicNumber } from '../utils'
import { catalog, ExerciseViewer } from './ExerciseViewer'
import { EXERCISE_DATA, exercise3DName, exerciseGroups, musclesAr, type Exercise3D, type ExerciseGroup } from './index'

const PAGE = 36

/** One spelling for search: no marks, no difference between the forms of alef, ya and ta. */
function plain(text: string) {
  return text.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/-/g, ' ')
}

const searchable = new Map(catalog.exercises.map((exercise) => [exercise.id, plain([exercise.ar, exercise.en, ...exercise.muscles.flatMap(([name]) => [name, musclesAr[name] ?? ''])].join(' '))]))

function Credits() {
  return <p className="x3d-credits">{tr('الحركات للإرشاد، ومدربك بيحدد الأنسب إلك.', 'The movements are a guide; your coach decides what suits you.')} <a href={`${EXERCISE_DATA}/LICENSE.txt`} target="_blank" rel="noreferrer">{tr('رخصة التمارين', 'Exercise licence')}</a> · <a href={`${EXERCISE_DATA}/equipment/gym3d-LICENSE.txt`} target="_blank" rel="noreferrer">{tr('رخصة الأجهزة', 'Machine licence')}</a></p>
}

export function ExerciseLibrary() {
  const [group, setGroup] = useState<ExerciseGroup | ''>('')
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(catalog.exercises.find((exercise) => exercise.id === 'barbell-squat')!)
  const [shown, setShown] = useState(PAGE)
  const search = useDeferredValue(query)
  const view = useRef<HTMLDivElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const list = useMemo(() => {
    const words = plain(search).split(/\s+/).filter(Boolean)
    return catalog.exercises.filter((exercise) => (!group || exercise.group === group) && words.every((word) => searchable.get(exercise.id)!.includes(word)))
  }, [group, search])

  useEffect(() => setShown(PAGE), [group, search])
  useEffect(() => {
    if (!more.current) return
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setShown((count) => count + PAGE) }, { rootMargin: '600px' })
    watch.observe(more.current)
    return () => watch.disconnect()
  }, [list, shown])

  function pick(exercise: Exercise3D) {
    setPicked(exercise)
    view.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  return (
    <section className="x3d-library">
      <div className="x3d-view card-surface" ref={view}><header><small>{tr(...groupLabel(picked.group))}</small><h2>{exercise3DName(picked)}</h2></header><ExerciseViewer exercise={picked} /></div>
      <div className="x3d-list card-surface">
        <div className="x3d-search"><Search size={19} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr('فتّش عن تمرين أو عضلة', 'Search an exercise or muscle')} aria-label={tr('فتّش عن تمرين أو عضلة', 'Search an exercise or muscle')} />{query ? <button type="button" onClick={() => setQuery('')} aria-label={tr('امسح', 'Clear')}><X size={17} /></button> : null}</div>
        <div className="x3d-chips" role="group" aria-label={tr('المجموعات', 'Groups')}>
          <button type="button" aria-pressed={!group} onClick={() => setGroup('')}>{tr('الكل', 'All')}</button>
          {exerciseGroups.map(([id, ar, en]) => <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>{tr(ar, en)}</button>)}
        </div>
        <p className="x3d-count" role="status">{list.length ? `${toArabicNumber(list.length)} ${tr('تمرين', 'exercises')}` : tr('ما لقينا تمرين بهالاسم. جرّب كلمة تانية.', 'No exercise with that name. Try another word.')}</p>
        <div className="x3d-tiles">
          {list.slice(0, shown).map((exercise) => <button key={exercise.id} type="button" className="x3d-tile" aria-pressed={exercise.id === picked.id} onClick={() => pick(exercise)}>
            <span><img src={`${EXERCISE_DATA}/thumbs/${exercise.id}.webp`} alt="" loading="lazy" width="320" height="320" onError={(event) => { event.currentTarget.style.visibility = 'hidden' }} /></span><b>{exercise3DName(exercise)}</b>
          </button>)}
        </div>
        {shown < list.length ? <button type="button" ref={more} className="soft-btn x3d-more" onClick={() => setShown(shown + PAGE)}>{tr('كمان تمارين', 'More exercises')}</button> : null}
        <Credits />
      </div>
    </section>
  )
}

function groupLabel(id: ExerciseGroup): [string, string] {
  const [, ar, en] = exerciseGroups.find(([key]) => key === id)!
  return [ar, en]
}

/** One exercise over the page, opened from the plan or from the coach's program. */
export function ExerciseDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const exercise = catalog.exercises.find((item) => item.id === id)
  useEffect(() => { dialog.current?.showModal() }, [])
  if (!exercise) return null
  return (
    <dialog className="x3d-dialog" ref={dialog} aria-labelledby="x3d-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="x3d-dialog-body"><header><h2 id="x3d-title">{exercise3DName(exercise)}</h2><button type="button" onClick={() => dialog.current?.close()} aria-label={tr('إغلاق', 'Close')}><X size={19} /></button></header><ExerciseViewer exercise={exercise} /></div>
    </dialog>
  )
}
