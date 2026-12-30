import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Pause, Play, RefreshCw } from '../icons'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { tr } from '../i18n'
import catalogFile from './catalog.json'
import { EXERCISE_DATA, exercise3DName, musclesAr, type Exercise3D, type ExerciseCatalog } from './index'
import { ExercisePlayer, type Sex } from './player'

export const catalog = catalogFile as unknown as ExerciseCatalog

const SPEEDS = [0.25, 0.5, 1]

export function ExerciseViewer({ exercise }: { exercise: Exercise3D }) {
  const stage = useRef<HTMLDivElement>(null)
  const player = useRef<ExercisePlayer | null>(null)
  const [sex, setSex] = useLocalStorage<Sex>('tawazon-3d-body-v1', 'male')
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(true)
  const [muscle, setMuscle] = useState(0)
  const [mistake, setMistake] = useState('')
  const [wrong, setWrong] = useState(false)
  const [state, setState] = useState<'loading' | 'ready' | 'failed' | 'unsupported'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    // The wheel scrolls the page. Pinching still zooms.
    canvas.addEventListener('wheel', (event) => { if (!event.ctrlKey) event.stopImmediatePropagation() }, { capture: true })
    stage.current!.prepend(canvas)
    try {
      player.current = new ExercisePlayer(canvas, { data: EXERCISE_DATA, accent: 0xf0444f, onMuscle: (picked) => { showForm('', false); setMuscle((current) => picked === current ? 0 : picked) } })
    } catch { setState('unsupported') }
    return () => {
      player.current?.dispose()
      player.current = null
      canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [])

  useEffect(() => {
    if (!player.current) return
    player.current.canvas.setAttribute('role', 'img')
    player.current.canvas.setAttribute('aria-label', exercise3DName(exercise))
    let current = true
    setState('loading'); setMuscle(0); setMistake(''); setWrong(false)
    player.current.load(exercise.id, sex, exercise.muscles.map(([, share]) => share))
      .then((shown) => { if (current && shown) setState('ready') })
      .catch(() => { if (current) setState('failed') })
    return () => { current = false }
  }, [exercise.id, sex, attempt])

  useEffect(() => { if (player.current) player.current.speed = speed }, [speed])
  useEffect(() => { if (playing) player.current?.play(); else player.current?.pause() }, [playing])
  useEffect(() => { if (state === 'ready') player.current?.select(muscle) }, [muscle, state])

  /** The same place on the body in red when it is done wrong, in green when it is done right. */
  function showForm(id: string, bad: boolean) {
    const picked = exercise.mistakes.find(([key]) => key === id)
    setMistake(id); setWrong(bad)
    if (picked) setMuscle(0)
    player.current?.compare(picked ? { id: picked[0], region: picked[1] } : null, bad)
  }

  return (
    <div className="x3d-viewer">
      <div className="x3d-stage" ref={stage}>
        {state === 'loading' ? <span className="x3d-state"><LoaderCircle className="spin" size={28} /></span> : null}
        {state === 'failed' ? <button type="button" className="x3d-state" onClick={() => setAttempt((count) => count + 1)}><RefreshCw size={24} />{tr('ما تحمّل التمرين. جرّب مرة تانية', 'The exercise didn’t load. Try again')}</button> : null}
        {state === 'unsupported' ? <span className="x3d-state">{tr('هالجهاز ما بيعرض صور ثلاثية الأبعاد.', 'This device can’t show 3D.')}</span> : null}
      </div>
      <div className="x3d-bar">
        <button type="button" className="x3d-play" onClick={() => setPlaying(!playing)} aria-label={playing ? tr('وقّف', 'Pause') : tr('شغّل', 'Play')}>{playing ? <Pause size={20} solid /> : <Play size={20} solid />}</button>
        <div className="x3d-switch" role="group" aria-label={tr('السرعة', 'Speed')}>{SPEEDS.map((value) => <button key={value} type="button" dir="ltr" aria-pressed={speed === value} onClick={() => setSpeed(value)} aria-label={tr(`السرعة ${value}`, `Speed ${value}`)}>{{ 0.25: '¼×', 0.5: '½×', 1: '1×' }[value]}</button>)}</div>
        <div className="x3d-switch" role="group" aria-label={tr('الجسم', 'Body')}><button type="button" aria-pressed={sex === 'male'} onClick={() => setSex('male')}>{tr('رجّال', 'Man')}</button><button type="button" aria-pressed={sex === 'female'} onClick={() => setSex('female')}>{tr('مرا', 'Woman')}</button></div>
      </div>
      {exercise.mistakes.length ? <section className="x3d-part"><h3>{tr('كيف بتنعمل', 'Form')}</h3><div className="x3d-switch x3d-form" role="group" aria-label={tr('كيف بتنعمل', 'Form')}>
        <button type="button" className="good-form" aria-pressed={!wrong} onClick={() => showForm(mistake || exercise.mistakes[0][0], false)}>{tr('الحركة الصح', 'Correct form')}</button>
        <button type="button" className="bad-form" aria-pressed={wrong} onClick={() => showForm(mistake || exercise.mistakes[0][0], true)}>{tr('الحركة الغلط', 'Wrong form')}</button>
      </div><div className="x3d-chips">
        {exercise.mistakes.map(([id, , label]) => <button key={id} type="button" className={wrong ? 'bad-form' : 'good-form'} aria-pressed={mistake === id} onClick={() => { if (mistake === id && wrong) showForm('', false); else showForm(id, true) }}>{tr(catalog.mistakes[label] ?? label, label)}</button>)}
      </div></section> : null}
      {exercise.muscles.length ? <section className="x3d-part"><h3>{tr('العضلات اللي بتشتغل', 'Working muscles')}</h3><ul className="x3d-muscles">
        {exercise.muscles.map(([name, share], index) => <li key={name}><button type="button" aria-pressed={muscle === index + 1} onClick={() => { if (mistake) showForm('', false); setMuscle(muscle === index + 1 ? 0 : index + 1) }}><span>{tr(musclesAr[name] ?? name, name)}</span><i><b style={{ width: `${Math.round(share * 100)}%` }} /></i></button></li>)}
      </ul></section> : null}
    </div>
  )
}
