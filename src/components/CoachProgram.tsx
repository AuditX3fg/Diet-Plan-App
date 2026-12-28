import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, PlayCircle, RefreshCw } from '../icons'
import { aliTrainingDays, exerciseName, type TrainingDayDefinition } from '../aliTraining'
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

function ExerciseTile({ video, order, active, onPick }: { video: CloudTrainingVideo; order: number; active: boolean; onPick: () => void }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    videoLink(video.id, controller.signal).then((next) => { if (!controller.signal.aborted) setUrl(next) }).catch(() => undefined)
    return () => controller.abort()
  }, [video.id])
  const name = exerciseName(video.title, getActiveLanguage())
  return (
    <button type="button" className={active ? 'coach-tile on' : 'coach-tile'} aria-pressed={active} onClick={onPick}>
      <span className="coach-still">{url ? <video src={`${url}#t=1`} muted playsInline preload="metadata" tabIndex={-1} aria-hidden /> : null}<PlayCircle size={26} /></span>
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
  const player = useRef<HTMLVideoElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const day = aliTrainingDays.find((item) => item.id === dayId)!
  const list = videos.filter((video) => video.sessionId === dayId)
  const current = list.find((video) => video.id === videoId) ?? list[0]
  const order = list.indexOf(current)

  useEffect(() => {
    if (!current) { setUrl(''); return }
    const controller = new AbortController()
    setFailed(false); setUrl('')
    videoLink(current.id, controller.signal, attempt > 0).then((next) => { if (!controller.signal.aborted) setUrl(next) }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [current?.id, attempt])

  // A video chosen in the manage lists below plays here.
  useEffect(() => {
    const video = videos.find((item) => item.id === picked?.id)
    if (!video) return
    started.current = true
    setDayId(video.sessionId); setVideoId(video.id); setAttempt(0)
    screen.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [picked])

  function pick(id: string) { started.current = true; setVideoId(id); setAttempt(0); player.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
  function pickDay(id: TrainingDayDefinition['id']) { setDayId(id); setVideoId(''); setAttempt(0) }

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
        <div className="coach-screen" ref={screen}>
          {url && current ? <video ref={player} key={url} src={url} controls playsInline loop autoPlay={started.current} preload="metadata" aria-label={exerciseName(current.title, getActiveLanguage())} onError={() => { if (attempt === 0) setAttempt(1); else setFailed(true) }} />
            : failed ? <button type="button" onClick={() => setAttempt((count) => count + 1)}><RefreshCw size={24} /><span>{tr('ما اشتغل الفيديو. جرّب مرة تانية', 'The video didn’t load. Try again')}</span></button>
              : current ? <LoaderCircle className="spin" size={28} /> : <span>{tr('ما في فيديوهات لهاليوم.', 'No videos for this day.')}</span>}
        </div>
        <div className="coach-list card-surface">
          <header><small>{tr('مع المدرب علي مراد', 'With coach Ali Murad')}</small><h2>{tr(day.focusAr, day.focus)}</h2><p>{current ? tr(`${toArabicNumber(order + 1)} من ${toArabicNumber(list.length)} · ${exerciseName(current.title, 'ar')}`, `${order + 1} of ${list.length} · ${exerciseName(current.title, 'en')}`) : ''}</p></header>
          <div className="coach-tiles">{list.map((video, index) => <ExerciseTile key={video.id} video={video} order={index + 1} active={video === current} onPick={() => pick(video.id)} />)}</div>
        </div>
      </div>
    </section>
  )
}
