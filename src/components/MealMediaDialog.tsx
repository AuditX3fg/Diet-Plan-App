import { useEffect, useRef, useState } from 'react'
import { X } from '../icons'
import { tr } from '../i18n'
import type { Recipe } from '../recipes'
import { toArabicNumber } from '../utils'

interface MealMediaDialogProps {
  title: string
  /** A direct video file from an imported plan. Without one, the meal photo is shown with a slow zoom. */
  videoUrl?: string
  imageUrl?: string
  recipe?: Recipe
  onClose: () => void
}

export function MealMediaDialog({ title, videoUrl, imageUrl, recipe, onClose }: MealMediaDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog ref={dialog} className={videoUrl ? 'video-dialog' : recipe ? 'video-dialog recipe' : 'video-dialog photo'} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === dialog.current) onClose() }}>
      <div className="video-dialog-body">
        <div className="video-dialog-head"><b title={title}>{title}</b><button type="button" onClick={onClose} aria-label={tr('إغلاق', 'Close')}><X size={20} /></button></div>
        <div className={recipe ? 'recipe-layout' : undefined}>
        {failed
          ? <p className="video-dialog-error" role="alert">{tr('تعذر العرض. تحقق من الاتصال وحاول مرة أخرى.', 'This could not be shown. Check your connection and try again.')}</p>
          : videoUrl
            ? <video src={videoUrl} controls autoPlay muted loop playsInline onError={() => setFailed(true)} />
            : <div className="meal-photo-frame"><img src={imageUrl} alt={title} onError={() => setFailed(true)} /></div>}
        {recipe ? (
          <div className="recipe-copy">
            <p className="recipe-meta">{tr(`حصة كاملة · ${recipe.yields.ar} · ${toArabicNumber(recipe.minutes)} دقيقة`, `Full portion · ${recipe.yields.en} · ${recipe.minutes} minutes`)}</p>
            <h3>{tr('المكوّنات', 'Ingredients')}</h3>
            <ul>{recipe.ingredients.map((item) => <li key={item.name.en}><b>{tr(item.amount.ar, item.amount.en)}</b> <span>{tr(item.name.ar, item.name.en)}</span></li>)}</ul>
            <h3>{tr('طريقة التحضير', 'Method')}</h3>
            <ol>{recipe.steps.map((step, index) => <li key={step.en}><b aria-hidden="true">{toArabicNumber(index + 1)}</b><span>{tr(step.ar, step.en)}</span></li>)}</ol>
            <p className="recipe-note">{tr('الكميات تقديرية لتطابق سعرات الحصة.', 'Amounts are estimates that match the calories of the portion.')}</p>
          </div>
        ) : null}
        </div>
      </div>
    </dialog>
  )
}
