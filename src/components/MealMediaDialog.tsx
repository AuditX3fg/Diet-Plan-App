import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { tr } from '../i18n'

interface MealMediaDialogProps {
  title: string
  /** A direct video file from an imported plan. Without one, the meal photo is shown with a slow zoom. */
  videoUrl?: string
  imageUrl?: string
  onClose: () => void
}

export function MealMediaDialog({ title, videoUrl, imageUrl, onClose }: MealMediaDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog ref={dialog} className={videoUrl ? 'video-dialog' : 'video-dialog photo'} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === dialog.current) onClose() }}>
      <div className="video-dialog-body">
        <div className="video-dialog-head"><b title={title}>{title}</b><button type="button" onClick={onClose} aria-label={tr('إغلاق', 'Close')}><X size={20} /></button></div>
        {failed
          ? <p className="video-dialog-error" role="alert">{tr('تعذر العرض. تحقق من الاتصال وحاول مرة أخرى.', 'This could not be shown. Check your connection and try again.')}</p>
          : videoUrl
            ? <video src={videoUrl} controls autoPlay muted loop playsInline onError={() => setFailed(true)} />
            : <div className="meal-photo-frame"><img src={imageUrl} alt={title} onError={() => setFailed(true)} /></div>}
      </div>
    </dialog>
  )
}
