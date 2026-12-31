import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core'

/** The same app runs on the website and inside the iPhone and Android apps. These parts are for the phone apps. */
export const isNativeApp = Capacitor.isNativePlatform()
export const appPlatform = isNativeApp ? Capacitor.getPlatform() as 'ios' | 'android' : 'web'

/** Which design is drawn: the website's own, Apple's on iPhone, Google's on Android. While developing, ?app=ios or ?app=android shows a phone's design in the browser. */
const asked = import.meta.env.DEV ? new URLSearchParams(location.search).get('app') : null
export const look: 'web' | 'ios' | 'android' = isNativeApp ? appPlatform : asked === 'ios' || asked === 'android' ? asked : 'web'

/** Handlers for Android's back button, the newest first. Each says whether it did something. */
const backHandlers: (() => boolean)[] = []

export function onBackButton(handler: () => boolean) {
  backHandlers.unshift(handler)
  return () => { backHandlers.splice(backHandlers.indexOf(handler), 1) }
}

/** Loads the phone's design before the first page is drawn. The website never downloads it. */
export async function loadLook() {
  if (look === 'web') return
  document.documentElement.classList.add('native', look)
  if (look === 'ios') await import('./ios.css')
  else (await import('./android')).startAndroidLook()
}

export async function startNativeApp() {
  if (!isNativeApp) return
  // Fill the screen, and on iPhone don't zoom in each time a field is tapped.
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', `width=device-width, initial-scale=1, viewport-fit=cover${appPlatform === 'ios' ? ', maximum-scale=1' : ''}`)
  // A light tap under the finger when a switch flips or a choice changes.
  const { Haptics } = await import('@capacitor/haptics')
  const feel = () => void Haptics.selectionChanged().catch(() => undefined)
  document.addEventListener('change', (event) => { if ((event.target as Element).matches('input[type="checkbox"]')) feel() })
  document.addEventListener('click', (event) => { if ((event.target as Element).closest('[aria-pressed], .bottom-nav button, .goal-segment button, .theme-row button, .day-strip button, .task-button')) feel() })
  if (appPlatform !== 'android') return
  const { App } = await import('@capacitor/app')
  await App.addListener('backButton', () => {
    const dialog = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].pop()
    if (dialog) {
      if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close()
      return
    }
    if (!backHandlers.some((handler) => handler())) void App.minimizeApp()
  })
}

const ScreenEdges = registerPlugin<{ paint(options: { color: string }): Promise<void> }>('ScreenEdges')

/** Dark clock and battery on light pages, light ones on dark pages. Older Android phones can't draw the page behind them, so there the strips get the page's colour. */
export function matchSystemBars(dark: boolean, page?: Element | null) {
  if (!isNativeApp) return
  void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => undefined)
  if (!Capacitor.isPluginAvailable('ScreenEdges')) return
  // The colour itself, not what is on screen: that is still fading when the theme has just changed.
  const color = page && getComputedStyle(page).getPropertyValue('--bg').trim()
  void ScreenEdges.paint({ color: color || '#f5fbf5' }).catch(() => undefined)
}
