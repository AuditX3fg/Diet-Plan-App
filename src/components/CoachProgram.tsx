import { useContext, useEffect, useRef, useState } from 'react'
import { Cube, LoaderCircle, PlayCircle, RefreshCw } from '../icons'
import { aliTrainingDays, exerciseName, type TrainingDayDefinition } from '../aliTraining'
import { repWindow } from '../coachReps'
import { match3D, Open3D } from '../exercises3d'
import { getActiveLanguage, tr } from '../i18n'
import { createCloudTrainingVideoUrl, type CloudTrainingVideo } from '../services/cloud'
import { toArabicNumber } from '../utils'

/** Sunday to Saturday: four training days with rest between them, the same rhythm as the ready-made plan. */
const WEEK: (TrainingDayDefinition['id'] | null)[] = ['day-1', 'day-2', null, 'day-3', null, 'day-4', null]
const DAYS = [['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday'], ['السبت', 'Saturday']]
const LINK_LIFE = 50 * 60 * 1000
const links = new Map<string, { url: string; at: number }>()

async function videoLink(id: string, signal?: AbortSignal, fresh = false) {
  const kept = links.get(id)
  if (!fresh && kept && Date.now() - kept.at < LINK_LIFE) return kept.url
  const url = await createCloudTrainingVideoUrl(id, signal)
  links.set(id, { url, at: Date.now() })
  return url
}

/**
 * The browser opens only six connections to the server, and a paused video keeps its own.
 * So stills load two at a time, become a plain picture, and let go: the player always has room.
 */
const stills = new Map<string, string>()
const queue: (() => void)[] = []
let loading = 0

function takeSlot(start: () => void) {
  let state: 'waiting' | 'loading' | 'done' = 'waiting'
  const run = () => { state = 'loading'; loading += 1; start() }
  if (loading < 2) run(); else queue.push(run)
  return () => {
    if (state === 'waiting') queue.splice(queue.indexOf(run), 1)
    if (state === 'loading') { loading -= 1; queue.shift()?.() }
    state = 'done'
  }
}

function ExerciseStill({ video }: { video: CloudTrainingVideo }) {
  const [still, setStill] = useState(stills.get(video.id) ?? '')
  const [url, setUrl] = useState('')
  const release = useRef<() => void>(() => undefined)

  useEffect(() => {
    if (stills.has(video.id)) return
    const controller = new AbortController()
    let timer = 0
    const free = takeSlot(() => {
      // A phone that saves data may never load the frame: don't hold the others up for it.
      timer = window.setTimeout(() => release.current(), 8000)
      videoLink(video.id, controller.signal).then((next) => { if (!controller.signal.aborted) setUrl(next) }).catch(() => release.current())
    })
    release.current = () => { window.clearTimeout(timer); free() }
    return () => { controller.abort(); release.current() }
  }, [video.id])

  function keep(element: HTMLVideoElement) {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 360
      canvas.height = Math.round(360 * element.videoHeight / element.videoWidth)
      canvas.getContext('2d')!.drawImage(element, 0, 0, canvas.width, canvas.height)
      const picture = canvas.toDataURL('image/jpeg', .82)
      stills.set(video.id, picture)
      element.removeAttribute('src'); element.load()
      setStill(picture)
    } catch { /* The paused video stays as the picture. */ }
    release.current()
  }

  if (still) return <img src={still} alt="" />
  return url ? <video src={`${url}#t=${repWindow(video.sizeBytes)?.[0] ?? 1}`} crossOrigin="anonymous" muted playsInline preload="auto" tabIndex={-1} aria-hidden onLoadedData={(event) => keep(event.currentTarget)} onError={() => release.current()} /> : null
}

function ExerciseTile({ video, order, active, onPick }: { video: CloudTrainingVideo; order: number; active: boolean; onPick: () => void }) {
  const name = exerciseName(video.title, getActiveLanguage())
  return (
    <button type="button" className={active ? 'coach-tile on' : 'coach-tile'} aria-pressed={active} onClick={onPick}>
      <span className="coach-still"><ExerciseStill video={video} /><PlayCircle size={26} /></span>
      <span className="coach-tile-name"><small>{toArabicNumber(order)}</small><b>{name}</b></span>
    </button>
  )
}

export function CoachProgram({ videos, picked }: { videos: CloudTrainingVideo[]; picked?: { id: string } | null }) {
  const today = new Date().getDay()
  const [dayId, setDayId] = useState<TrainingDayDefinition['id']>(WEEK[today] ?? WEEK.slice(today).find(Boolean) ?? 'day-1')
  const [videoId, setVideoId] = useState('')
  const [url, setUrl] = useState('')
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [whole, setWhole] = useState(false)
  const player = useRef<HTMLVideoElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const open3D = useContext(Open3D)
  const day = aliTrainingDays.find((item) => item.id === dayId)!
  const list = videos.filter((video) => video.sessionId === dayId)
  const current = list.find((video) => video.id === videoId) ?? list[0]
  const order = list.indexOf(current)
  const reps = current ? repWindow(current.sizeBytes) : null
  const model = current ? match3D(current.title) : undefined
  const repeating = Boolean(reps) && !whole

  useEffect(() => {
    if (!current) { setUrl(''); return }
    const controller = new AbortController()
    setFailed(false); setUrl('')
    videoLink(current.id, controller.signal, attempt > 0).then((next) => { if (!controller.signal.aborted) setUrl(next) }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [current?.id, attempt])

  // Replay the clean repetitions of the original video. Dragging the bar outside them shows the whole video.
  useEffect(() => {
    const video = player.current
    if (!video || !reps || !repeating) return
    const [start, end] = reps
    let frame = 0
    const begin = () => { if (video.currentTime < start - .3 || video.currentTime > end + .3) video.currentTime = start }
    const watch = () => { if (video.currentTime >= end) video.currentTime = start; frame = requestAnimationFrame(watch) }
    const dragged = () => { if (video.currentTime < start - .5 || video.currentTime > end + .5) setWhole(true) }
    const ready = () => { begin(); video.addEventListener('seeking', dragged); frame = requestAnimationFrame(watch) }
    if (video.readyState > 0) ready(); else video.addEventListener('loadedmetadata', ready, { once: true })
    return () => { cancelAnimationFrame(frame); video.removeEventListener('loadedmetadata', ready); video.removeEventListener('seeking', dragged) }
  }, [url, repeating, current?.id])

  function show(full: boolean) {
    setWhole(full)
    const video = player.current
    if (!video) return
    started.current = true
    if (full) video.currentTime = 0
    void video.play().catch(() => undefined)
  }

  // A video chosen in the manage lists below plays here.
  useEffect(() => {
    const video = videos.find((item) => item.id === picked?.id)
    if (!video) return
    started.current = true
    setDayId(video.sessionId); setVideoId(video.id); setAttempt(0); setWhole(false)
    screen.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [picked])

  function pick(id: string) { started.current = true; setVideoId(id); setAttempt(0); setWhole(false); player.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
  function pickDay(id: TrainingDayDefinition['id']) { setDayId(id); setVideoId(''); setAttempt(0); setWhole(false) }

  return (
    <section className="coach-program">
      <div className="coach-week card-surface" role="group" aria-label={tr('برنامج الأسبوع', 'Weekly program')}>
        {WEEK.map((id, index) => {
          const session = aliTrainingDays.find((item) => item.id === id)
          return <button key={index} type="button" disabled={!session} aria-pressed={Boolean(session) && id === dayId} onClick={() => session && pickDay(session.id)}><small>{index === today ? tr('اليوم', 'Today') : tr(DAYS[index][0], DAYS[index][1])}</small><b>{session ? tr(session.focusAr, session.focus) : tr('راحة', 'Rest')}</b></button>
        })}
        <button type="button" aria-pressed={dayId === 'abs'} onClick={() => pickDay('abs')}><small>{tr('بآخر التمرين', 'To finish')}</small><b>{tr('البطن', 'Abs')}</b></button>
      </div>
      <div className="coach-stage">
        <div className="coach-view">
        <div className="coach-screen" ref={screen}>
          {url && current ? <video ref={player} key={url} src={url} controls playsInline loop autoPlay={started.current} preload="metadata" aria-label={exerciseName(current.title, getActiveLanguage())} onError={() => { if (attempt === 0) setAttempt(1); else setFailed(true) }} />
            : failed ? <button type="button" onClick={() => setAttempt((count) => count + 1)}><RefreshCw size={24} /><span>{tr('ما اشتغل الفيديو. جرّب مرة تانية', 'The video didn’t load. Try again')}</span></button>
              : current ? <LoaderCircle className="spin" size={28} /> : <span>{tr('ما في فيديوهات لهاليوم.', 'No videos for this day.')}</span>}
        </div>
        {reps ? <div className="coach-mode" role="group" aria-label={tr('طريقة العرض', 'Playback')}>
          <button type="button" aria-pressed={!whole} onClick={() => show(false)}>{tr('تكرار العدّات', 'Repeat the reps')}</button>
          <button type="button" aria-pressed={whole} onClick={() => show(true)}>{tr('الفيديو كامل', 'Whole video')}</button>
        </div> : null}
        {model ? <button type="button" className="soft-btn coach-3d" onClick={() => open3D(model)}><Cube size={18} />{tr('شوف الحركة 3D من كل الجهات', 'See it in 3D from every side')}</button> : null}
        </div>
        <div className="coach-list card-surface">
          <header><small>{tr('مع المدرب علي مراد', 'With coach Ali Murad')}</small><h2>{tr(day.focusAr, day.focus)}</h2><p>{current ? tr(`${toArabicNumber(order + 1)} من ${toArabicNumber(list.length)} · ${exerciseName(current.title, 'ar')}`, `${order + 1} of ${list.length} · ${exerciseName(current.title, 'en')}`) : ''}</p></header>
          <div className="coach-tiles">{list.map((video, index) => <ExerciseTile key={video.id} video={video} order={index + 1} active={video === current} onPick={() => pick(video.id)} />)}</div>
        </div>
      </div>
    </section>
  )
}
