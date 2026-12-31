import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ShieldCheck, Trash2, X } from '../icons'
import { getActiveLanguage, tr } from '../i18n'
import { deleteAccount } from '../services/auth'
import type { UserAccount } from '../types'
import { PrivacyLink } from './PrivacyLink'

const serverMessages: Record<string, [string, string]> = {
  'Password is incorrect.': ['كلمة المرور مش صحيحة.', 'Password is incorrect.'],
  'This is the only administrator account. Make someone else an administrator first.': ['هيدا حساب المشرف الوحيد. عيّن مشرف تاني قبل ما تحذفو.', 'This is the only administrator account. Make someone else an administrator first.'],
}

export function PrivacyCard({ account, onDeleted }: { account: UserAccount; onDeleted: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="settings-card card-surface privacy-card">
      <div className="settings-title"><span><ShieldCheck size={19} /></span><div><small>{tr('الخصوصية', 'Privacy')}</small><h3>{tr('بياناتك وحسابك', 'Your data and account')}</h3></div></div>
      <p className="setting-help">{tr('شو منحفظ، ليش، وكيف بتمحيه.', 'What we keep, why, and how to erase it.')}</p>
      <div className="privacy-actions">
        <PrivacyLink className="settings-action" language={getActiveLanguage()}>{tr('سياسة الخصوصية', 'Privacy policy')}</PrivacyLink>
        <PrivacyLink page="help" className="settings-action" language={getActiveLanguage()}>{tr('المساعدة', 'Help')}</PrivacyLink>
        <button className="settings-action danger" onClick={() => setOpen(true)}><Trash2 size={15} /> {tr('حذف الحساب', 'Delete account')}</button>
      </div>
      {open ? <DeleteDialog account={account} onClose={() => setOpen(false)} onDeleted={onDeleted} /> : null}
    </div>
  )
}

function DeleteDialog({ account, onClose, onDeleted }: { account: UserAccount; onClose: () => void; onDeleted: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { dialog.current?.showModal() }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await deleteAccount(account.id, password)
      onDeleted()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : ''
      const known = serverMessages[message]
      setError(known ? tr(...known) : tr('ما قدرنا نحذف الحساب. تأكد من الإنترنت وجرّب مرة تانية.', 'We could not delete the account. Check your connection and try again.'))
      setBusy(false)
    }
  }

  return (
    <dialog className="x3d-dialog delete-dialog" ref={dialog} aria-labelledby="delete-title" onClose={onClose} onCancel={(event) => { if (busy) event.preventDefault() }}>
      <form className="x3d-dialog-body" onSubmit={(event) => void submit(event)}>
        <header><h2 id="delete-title">{tr('حذف حسابك؟', 'Delete your account?')}</h2><button type="button" onClick={() => dialog.current?.close()} disabled={busy} aria-label={tr('إغلاق', 'Close')}><X size={19} /></button></header>
        <p>{tr('رح ينمحى نهائياً، وما فينا نرجّعو:', 'This is permanent and we cannot bring it back:')}</p>
        <ul>
          <li>{tr('اسمك، بريدك، ومعلومات الدخول', 'Your name, email and sign-in details')}</li>
          <li>{tr('وزنك، أهدافك، وجباتك، وكل المتابعة', 'Your weight, goals, meals and all tracking')}</li>
          <li>{tr('فيديوهات التمارين اللي رفعتها، حتى عند اللي بيتمرّنوا عليها', 'Training videos you uploaded, including for anyone who trains with them')}</li>
        </ul>
        <p>{tr('النسخ الاحتياطية بتنمحى لحالها خلال حوالي ١٤ يوم.', 'Backup copies are erased automatically within about 14 days.')}</p>
        <label className="setting-input"><span>{tr('اكتب كلمة المرور لتأكيد حذف', 'Enter your password to delete')} <bdi>@{account.username}</bdi></span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
        {error ? <p className="delete-error" role="alert">{error}</p> : null}
        <div className="privacy-actions">
          <button type="button" className="soft-btn" onClick={() => dialog.current?.close()} disabled={busy}>{tr('خلّي حسابي', 'Keep my account')}</button>
          <button type="submit" className="delete-confirm" disabled={busy || !password}>{busy ? tr('عم نحذف…', 'Deleting…') : tr('احذف نهائياً', 'Delete permanently')}</button>
        </div>
      </form>
    </dialog>
  )
}
