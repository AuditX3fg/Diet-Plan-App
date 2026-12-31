import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from '../icons'
import { isNativeApp } from '../native'

/** Opens the privacy policy, or the help page, in a new tab on the website, and over the page inside the phone apps, where there are no tabs. */
export function PrivacyLink({ language, page = 'privacy', className, children }: { language: string; page?: 'privacy' | 'help'; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const url = `${import.meta.env.BASE_URL}${page}.html?lang=${language === 'ar' ? 'ar' : 'en'}`
  if (!isNativeApp) return <a className={className} href={url} target="_blank" rel="noreferrer">{children}</a>
  return <>
    <button type="button" className={className ?? 'link-button'} onClick={() => setOpen(true)}>{children}</button>
    {open ? createPortal(<PageDialog url={url} title={page === 'help' ? (language === 'ar' ? 'المساعدة' : 'Help') : language === 'ar' ? 'سياسة الخصوصية' : 'Privacy policy'} arabic={language === 'ar'} onClose={() => setOpen(false)} />, document.body) : null}
  </>
}

function PageDialog({ url, title, arabic, onClose }: { url: string; title: string; arabic: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return (
    <dialog className="privacy-dialog" ref={dialog} dir={arabic ? 'rtl' : 'ltr'} aria-label={title} onClose={onClose}>
      <header><b>{title}</b><button type="button" onClick={() => dialog.current?.close()} aria-label={arabic ? 'إغلاق' : 'Close'}><X size={20} /></button></header>
      <iframe src={url} title={title} />
    </dialog>
  )
}
