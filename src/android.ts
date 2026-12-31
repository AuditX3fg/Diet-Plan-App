import '@fontsource-variable/google-sans-flex/wght.css'
import '@fontsource-variable/noto-sans-arabic/wght.css'
import './android.css'
import { drawWithMaterialSymbols } from './icons'
import { materialIcons } from './materialIcons'

/** Google's look: its symbols and the ripple under a finger. The colours are always Tawazon's green, set in android.css. */
export function startAndroidLook() {
  drawWithMaterialSymbols(materialIcons)
  document.addEventListener('pointerdown', ripple, { passive: true })
}

function ripple(event: PointerEvent) {
  const button = (event.target as Element | null)?.closest<HTMLElement>('button, summary')
  if (!button || (button as HTMLButtonElement).disabled) return
  const box = button.getBoundingClientRect()
  button.style.setProperty('--ripple-x', `${event.clientX - box.left}px`)
  button.style.setProperty('--ripple-y', `${event.clientY - box.top}px`)
  const mine = button.dataset.ripple = String(event.timeStamp)
  const run = button.animate([{ '--ripple-size': '1px', '--ripple-ink': 0.16 }, { '--ripple-size': `${Math.hypot(box.width, box.height)}px`, '--ripple-ink': 0.12, offset: 0.6 }, { '--ripple-size': `${Math.hypot(box.width, box.height)}px`, '--ripple-ink': 0 }] as Keyframe[], { duration: 450, easing: 'cubic-bezier(.2, 0, 0, 1)' })
  run.onfinish = () => { if (button.dataset.ripple === mine) delete button.dataset.ripple }
}
