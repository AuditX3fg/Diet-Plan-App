import { useEffect, useRef } from 'react'
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'

interface TabBarItem { id: string; title: string }
interface TabBarPlugin {
  show(options: { items: TabBarItem[]; selected: string; dark: boolean; rtl: boolean }): Promise<void>
  hide(): Promise<void>
  addListener(event: 'select', listener: (tab: { id: string }) => void): Promise<PluginListenerHandle>
}
const TabBar = registerPlugin<TabBarPlugin>('TabBar')

/** On iPhone the tab bar is Apple's own, drawn by the phone over the page. */
export const hasNativeTabBar = Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('TabBar')

const isTyping = () => !!document.activeElement?.matches('input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"]), textarea')

export function useNativeTabBar({ items, selected, dark, language, onSelect }: { items: TabBarItem[]; selected: string; dark: boolean; language: string; onSelect: (id: string) => void }) {
  const select = useRef(onSelect)
  select.current = onSelect
  const state = useRef({ items, selected, dark, rtl: language === 'ar' })
  state.current = { items, selected, dark, rtl: language === 'ar' }

  useEffect(() => { if (hasNativeTabBar && !isTyping()) void TabBar.show(state.current) }, [selected, dark, language, items.length])

  useEffect(() => {
    if (!hasNativeTabBar) return
    document.documentElement.classList.add('native-tabs')
    const listener = TabBar.addListener('select', ({ id }) => select.current(id))
    // It steps aside while a sheet is open or the keyboard is up.
    let hidden = false
    const update = () => {
      const next = isTyping() || !!document.querySelector('dialog[open]')
      if (next === hidden) return
      hidden = next
      void (hidden ? TabBar.hide() : TabBar.show(state.current))
    }
    const settle = () => window.setTimeout(update, 0)
    const watcher = new MutationObserver(update)
    watcher.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] })
    document.addEventListener('focusin', settle)
    document.addEventListener('focusout', settle)
    return () => {
      watcher.disconnect()
      document.removeEventListener('focusin', settle)
      document.removeEventListener('focusout', settle)
      document.documentElement.classList.remove('native-tabs')
      void listener.then((handle) => handle.remove())
      void TabBar.hide()
    }
  }, [])
}
