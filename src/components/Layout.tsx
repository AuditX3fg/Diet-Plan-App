import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  Bell,
  CalendarRange,
  ProgressIcon,
  ClipboardList,
  Dumbbell,
  HeartPulse,
  House,
  LayoutGrid,
  Leaf,
  ListChecks,
  LogOut,
  Moon,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  X,
} from '../icons'
import { look, matchSystemBars, onBackButton } from '../native'
import { hasNativeTabBar, useNativeTabBar } from '../tabBar'
import type { Language, View } from '../types'

interface LayoutProps {
  children: ReactNode
  view: View
  onViewChange: (view: View) => void
  darkMode: boolean
  onToggleTheme: () => void
  userName: string
  currentDate: string
  language: Language
  onLogout: () => void
  isSuperAdmin?: boolean
}

const navItems = [
  { id: 'today' as const, icon: House },
  { id: 'plan' as const, icon: ClipboardList },
  { id: 'week' as const, icon: CalendarRange },
  { id: 'habits' as const, icon: ListChecks },
  { id: 'scanner' as const, icon: ScanLine },
  { id: 'workouts' as const, icon: Dumbbell },
  { id: 'progress' as const, icon: ProgressIcon },
  { id: 'profile' as const, icon: HeartPulse },
  { id: 'settings' as const, icon: SlidersHorizontal },
  { id: 'admin' as const, icon: ShieldCheck },
]

const mobilePrimaryItems = navItems.filter(({ id }) => ['today', 'plan', 'week', 'progress'].includes(id))
const mobileMoreItems = navItems.filter(({ id }) => ['habits', 'scanner', 'workouts', 'profile', 'settings', 'admin'].includes(id))

const labels: Record<Language, Record<View, string>> = {
  ar: { today: 'الرئيسية', plan: 'خطتي', week: 'الأسبوع', habits: 'متابعة', scanner: 'مسح', workouts: 'تمرين', progress: 'التقدم', profile: 'الكتلة', settings: 'الإعدادات', admin: 'الإدارة' },
  en: { today: 'Home', plan: 'My plan', week: 'Week', habits: 'Tracker', scanner: 'Scan', workouts: 'Workout', progress: 'Progress', profile: 'Health', settings: 'Settings', admin: 'Admin' },
  fr: { today: 'Accueil', plan: 'Mon plan', week: 'Semaine', habits: 'Suivi', scanner: 'Scanner', workouts: 'Sport', progress: 'Progrès', profile: 'Santé', settings: 'Réglages', admin: 'Admin' },
}

export function Layout({ children, view, onViewChange, darkMode, onToggleTheme, userName, currentDate, language, onLogout, isSuperAdmin = false }: LayoutProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const languageLabels = labels[language]
  const moreLabel = language === 'ar' ? 'المزيد' : language === 'fr' ? 'Plus' : 'More'
  const exploreLabel = language === 'ar' ? 'المزيد من الأدوات' : language === 'fr' ? 'Plus d’outils' : 'More tools'
  const visibleNavItems = navItems.filter(({ id }) => id !== 'admin' || isSuperAdmin)
  const visibleMobileMoreItems = mobileMoreItems.filter(({ id }) => id !== 'admin' || isSuperAdmin)
  const phone = look !== 'web'
  const title = view === 'today' ? `${language === 'ar' ? 'أهلاً' : language === 'fr' ? 'Bonjour' : 'Hello'} ${userName.split(' ')[0]}` : languageLabels[view]
  const insideMore = visibleMobileMoreItems.some(({ id }) => id === view)
  // iPhone: More is a page of its own, and the pages in it lead back to it, as in Apple's own tab bars.
  const morePage = look === 'ios' && mobileMenuOpen
  const pageTitle = morePage ? moreLabel : title
  const [scrolled, setScrolled] = useState(false)
  const moreActive = mobileMenuOpen || visibleMobileMoreItems.some(({ id }) => id === view)

  useEffect(() => { matchSystemBars(darkMode, document.querySelector('.app-shell')); return () => matchSystemBars(false) }, [darkMode])
  useEffect(() => onBackButton(() => {
    if (mobileMenuOpen) setMobileMenuOpen(false)
    else if (notificationsOpen) setNotificationsOpen(false)
    else if (view !== 'today') onViewChange('today')
    else return false
    return true
  }), [mobileMenuOpen, notificationsOpen, view])

  useEffect(() => {
    if (!phone) return
    const update = () => setScrolled(window.scrollY > 44)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [phone])
  useEffect(() => { if (phone) window.scrollTo(0, 0) }, [phone, view, morePage])

  useNativeTabBar({
    language, dark: darkMode, selected: moreActive ? 'more' : view,
    items: [...mobilePrimaryItems.map(({ id }) => ({ id: id as string, title: languageLabels[id] })), { id: 'more', title: moreLabel }],
    onSelect: (id) => { if (id === 'more') setMobileMenuOpen(true); else navigate(id as View) },
  })

  function navigate(nextView: View) {
    onViewChange(nextView)
    setMobileMenuOpen(false)
  }

  return (
    <div className={darkMode ? 'app-shell dark' : 'app-shell'} dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
      <aside className="sidebar">
        <button className="brand" onClick={() => onViewChange('today')} aria-label={language === 'ar' ? 'العودة للرئيسية' : 'Back to home'}>
          <span className="brand-mark"><Leaf size={20} /></span>
          <span><b>{language === 'ar' ? 'توازن' : 'Tawazon'}</b><small>{language === 'ar' ? 'خطتك، بطريقتك' : 'Your plan, your way'}</small></span>
        </button>

        <nav className="side-nav" aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}>
          {visibleNavItems.map(({ id, icon: Icon }) => (
            <button key={id} className={view === id ? 'nav-link active' : 'nav-link'} onClick={() => onViewChange(id)}>
              <Icon size={23} solid={view === id} />
              <span>{languageLabels[id]}</span>
            </button>
          ))}
        </nav>

        <button className="profile-mini" onClick={() => onViewChange('profile')}>
          <span className="avatar">{userName.trim().slice(0, 1) || (language === 'ar' ? 'م' : 'U')}</span>
          <span><b>{userName}</b><small>{language === 'ar' ? 'الخطة المتوازنة' : language === 'fr' ? 'Plan équilibré' : 'Balanced plan'}</small></span>
        </button>
        <button className="logout-mini" onClick={onLogout}><LogOut size={16} /><span>{language === 'ar' ? 'تسجيل الخروج' : language === 'fr' ? 'Se déconnecter' : 'Sign out'}</span></button>
      </aside>

      <main className="main-area">
        {phone ? <>
          <div className={scrolled ? 'app-bar scrolled' : 'app-bar'}>
            <div className="app-bar-start">{look === 'ios' && insideMore && !morePage ? <button className="bar-btn" onClick={() => setMobileMenuOpen(true)} aria-label={language === 'ar' ? 'رجوع إلى المزيد' : language === 'fr' ? 'Retour à Plus' : 'Back to More'}><ArrowLeft size={22} /></button> : null}</div>
            <strong className="app-bar-title" aria-hidden>{pageTitle}</strong>
            <div className="app-bar-actions">
              <button className="bar-btn notification" aria-label={language === 'ar' ? 'الإشعارات' : 'Notifications'} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((value) => !value)}><Bell size={22} /><span /></button>
              <button className="bar-avatar" onClick={() => navigate('profile')} aria-label={languageLabels.profile}>{userName.trim().slice(0, 1) || (language === 'ar' ? 'م' : 'U')}</button>
              {notificationsOpen && <div className="notification-popover"><b>{language === 'ar' ? 'تذكيرات اليوم' : 'Today’s reminders'}</b><button onClick={() => { onViewChange('today'); setNotificationsOpen(false) }}>{language === 'ar' ? 'تبقّى لك من هدف الماء اليوم' : 'You still have water left in today’s goal'}</button><button onClick={() => { onViewChange('habits'); setNotificationsOpen(false) }}>{language === 'ar' ? 'حدّث مهام المتابعة قبل نهاية اليوم' : 'Update your tracker before the day ends'}</button></div>}
            </div>
          </div>
          {notificationsOpen && <button className="popover-away" aria-label={language === 'ar' ? 'إغلاق' : 'Close'} onClick={() => setNotificationsOpen(false)} />}
          <header className="big-title">{view === 'today' && !morePage ? <p>{currentDate}</p> : null}<h1>{pageTitle}</h1></header>
        </> : <header className="topbar">
          <div>
            <p className="eyebrow">{currentDate}</p>
            <h1>{title}</h1>
          </div>
          <div className="topbar-actions">
            <button className="round-btn" onClick={onToggleTheme} aria-label={language === 'ar' ? 'تبديل المظهر' : 'Toggle theme'}>
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button className="round-btn notification" aria-label={language === 'ar' ? 'الإشعارات' : 'Notifications'} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((value) => !value)}>
              <Bell size={19} />
              <span />
            </button>
            <button className="top-avatar" onClick={() => onViewChange('profile')}>{userName.trim().slice(0, 1) || (language === 'ar' ? 'م' : 'U')}</button>
            {notificationsOpen && <div className="notification-popover"><b>{language === 'ar' ? 'تذكيرات اليوم' : 'Today’s reminders'}</b><button onClick={() => { onViewChange('today'); setNotificationsOpen(false) }}>{language === 'ar' ? 'تبقّى لك من هدف الماء اليوم' : 'You still have water left in today’s goal'}</button><button onClick={() => { onViewChange('habits'); setNotificationsOpen(false) }}>{language === 'ar' ? 'حدّث مهام المتابعة قبل نهاية اليوم' : 'Update your tracker before the day ends'}</button></div>}
          </div>
        </header>}
        {morePage ? <div className="page-wrap"><div className="more-list card-surface">{visibleMobileMoreItems.map(({ id, icon: Icon }) => <button key={id} data-place={id} onClick={() => navigate(id)}><span><Icon size={18} solid /></span><b>{languageLabels[id]}</b><ArrowLeft size={16} /></button>)}</div></div> : null}
        <div className="page-wrap" hidden={morePage}>{children}</div>
      </main>

      {look === 'android' && (view === 'today' || view === 'plan') && !mobileMenuOpen ? <button className="fab" onClick={() => navigate('scanner')}><ScanLine size={24} /><span>{languageLabels.scanner}</span></button> : null}

      {mobileMenuOpen && !morePage && <button className="mobile-nav-scrim" aria-label={language === 'ar' ? 'إغلاق قائمة المزيد' : 'Close more menu'} onClick={() => setMobileMenuOpen(false)} />}
      {mobileMenuOpen && !morePage && <section className="mobile-more-menu card-surface" aria-label={exploreLabel}>
        <header><b>{exploreLabel}</b><button onClick={() => setMobileMenuOpen(false)} aria-label={language === 'ar' ? 'إغلاق' : 'Close'}><X size={19} /></button></header>
        <div>{visibleMobileMoreItems.map(({ id, icon: Icon }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => navigate(id)}><span><Icon size={24} solid={view === id} /></span><b>{languageLabels[id]}</b></button>)}</div>
      </section>}

      {hasNativeTabBar ? null : <nav className="bottom-nav" aria-label={language === 'ar' ? 'التنقل الرئيسي للهاتف' : 'Mobile navigation'}>
        {mobilePrimaryItems.map(({ id, icon: Icon }) => (
          <button key={id} className={view === id && !morePage ? 'active' : ''} onClick={() => navigate(id)} aria-current={view === id && !morePage ? 'page' : undefined}>
            <span className="bottom-nav-icon"><Icon size={24} solid={view === id && !morePage} /></span>
            <span className="bottom-nav-label">{languageLabels[id]}</span>
          </button>
        ))}
        <button className={moreActive ? 'active' : ''} onClick={() => setMobileMenuOpen((value) => look === 'ios' || !value)} aria-expanded={mobileMenuOpen}>
          <span className="bottom-nav-icon"><LayoutGrid size={24} solid={moreActive} /></span>
          <span className="bottom-nav-label">{moreLabel}</span>
        </button>
      </nav>}
    </div>
  )
}
