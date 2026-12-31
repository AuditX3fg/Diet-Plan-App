import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from '../icons'
import { isNativeApp } from '../native'

/** Opens the privacy policy in a new tab on the website, and over the page inside the phone apps, where there are no tabs. */
export function PrivacyLink({ language, className, children }: { language: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const url = `${import.meta.env.BASE_URL}privacy.html?lang=${language === 'ar' ? 'ar' : 'en'}`
  if (!isNativeApp) return <a className={className} href={url} target="_blank" rel="noreferrer">{children}</a>
  return <>
    <button type="button" className={className ?? 'link-button'} onClick={() => setOpen(true)}>{children}</button>
    {open ? createPortal(<PrivacyDialog url={url} arabic={language === 'ar'} onClose={() => setOpen(false)} />, document.body) : null}
  </>
}

function PrivacyDialog({ url, arabic, onClose }: { url: string; arabic: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = arabic ? 'سياسة الخصوصية' : 'Privacy policy'
  useEffect(() => { dialog.current?.showModal() }, [])
  return (
    <dialog className="privacy-dialog" ref={dialog} dir={arabic ? 'rtl' : 'ltr'} aria-label={title} onClose={onClose}>
      <header><b>{title}</b><button type="button" onClick={() => dialog.current?.close()} aria-label={arabic ? 'إغلاق' : 'Close'}><X size={20} /></button></header>
      <iframe src={url} title={title} />
    </dialog>
  )
}
