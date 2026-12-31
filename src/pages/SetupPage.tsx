import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Info } from '../icons'
import { setActiveLanguage, tr } from '../i18n'
import type { Language, UserAccount, UserProfile } from '../types'
import { calculateHealthMetrics, toArabicNumber } from '../utils'
import { activityOptions, issueLabels } from './ProfilePage'
import { NumberSources } from '../components/NumberSources'
import { PrivacyLink } from '../components/PrivacyLink'
import { matchSystemBars } from '../native'

interface SetupPageProps {
  account: UserAccount
  onComplete: (profile: UserProfile, language: Language) => void
}

/** First start of a new account: the person's own numbers, so nothing in the app begins with invented ones. */
export function SetupPage({ account, onComplete }: SetupPageProps) {
  const [language, setLanguage] = useState<Language>(() => navigator.language.toLowerCase().startsWith('ar') ? 'ar' : 'en')
  const [gender, setGender] = useState<UserProfile['gender'] | ''>('')
  const [activityLevel, setActivityLevel] = useState<UserProfile['activityLevel'] | ''>('')
  const [goal, setGoal] = useState<UserProfile['goal']>('lose')
  const [numbers, setNumbers] = useState({ age: '', height: '', weight: '', targetWeight: '', goalWeeks: '' })
  const [tried, setTried] = useState(false)
  setActiveLanguage(language)

  const keeping = goal === 'maintain'
  const plan = account.dietPlan
  const complete = Boolean(gender && activityLevel && numbers.age && numbers.height && numbers.weight && (keeping || (numbers.targetWeight && numbers.goalWeeks)))
  const draft: UserProfile = {
    name: account.displayName, gender: gender || 'male', activityLevel: activityLevel || 'moderate', goal,
    age: Number(numbers.age), height: Number(numbers.height), weight: Number(numbers.weight),
    targetWeight: keeping ? Number(numbers.weight) : Number(numbers.targetWeight), goalWeeks: keeping ? 12 : Number(numbers.goalWeeks),
    targetCalories: 2000, targetProtein: 100, targetCarbs: 200, targetFat: 60,
  }
  const metrics = calculateHealthMetrics(draft)
  const ready = complete && metrics.isValid
  const targets = plan
    ? { targetCalories: plan.dailyCalories, targetProtein: plan.protein, targetCarbs: plan.carbs, targetFat: plan.fat }
    : { targetCalories: metrics.targetCalories, targetProtein: metrics.protein, targetCarbs: metrics.carbs, targetFat: metrics.fat }

  function submit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (ready) onComplete({ ...draft, ...targets }, language)
  }

  const field = (key: keyof typeof numbers, label: string, unit: string, min: number, max: number, step = 1) => (
    <label><span>{label}</span><div className="unit-input"><input type="number" inputMode="decimal" min={min} max={max} step={step} value={numbers[key]} onChange={(event) => setNumbers({ ...numbers, [key]: event.target.value })} required /><small>{unit}</small></div></label>
  )

  useEffect(() => { matchSystemBars(false, document.querySelector('.setup-shell')); return () => matchSystemBars(false) }, [])

  return (
    <main className="app-shell setup-shell" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
      <form className="setup-card card-surface" onSubmit={submit} noValidate>
        <div className="setup-languages" role="group" aria-label={tr('اللغة', 'Language')}>
          {([['ar', 'العربية'], ['en', 'English']] as const).map(([id, name]) => <button key={id} type="button" aria-pressed={language === id} onClick={() => setLanguage(id)}>{name}</button>)}
        </div>
        <h1>{tr('خبّرنا عنك', 'Tell us about you')}</h1>
        <p>{tr('منحسب سعراتك من هالأرقام، وبيبلّش رسم وزنك من اليوم. فيك تغيّرهن بأي وقت.', 'We use these numbers to work out your calories, and your weight chart starts from today. You can change them any time.')}</p>
        <div className="field-grid health-fields">
          <label><span>{tr('الجنس', 'Sex')}</span><select value={gender} onChange={(event) => setGender(event.target.value as UserProfile['gender'])} required><option value="" disabled>{tr('اختار', 'Choose')}</option><option value="male">{tr('ذكر', 'Male')}</option><option value="female">{tr('أنثى', 'Female')}</option></select></label>
          {field('age', tr('العمر', 'Age'), tr('سنة', 'years'), 20, 100)}
          {field('height', tr('الطول', 'Height'), tr('سم', 'cm'), 120, 230)}
          {field('weight', tr('وزنك اليوم', 'Your weight today'), tr('كغ', 'kg'), 30, 300, 0.1)}
          <label className="full"><span>{tr('الحركة بالأسبوع', 'Weekly activity')}</span><select value={activityLevel} onChange={(event) => setActivityLevel(event.target.value as UserProfile['activityLevel'])} required><option value="" disabled>{tr('اختار', 'Choose')}</option>{activityOptions.map((item) => <option key={item.id} value={item.id}>{tr(item.label, item.labelEn)}</option>)}</select></label>
          <div className="full"><span className="setup-label">{tr('هدفك', 'Your goal')}</span><div className="goal-segment">{([['lose', 'خسارة وزن', 'Lose weight'], ['maintain', 'ثبات', 'Maintain'], ['gain', 'زيادة وزن', 'Gain weight']] as const).map(([id, ar, en]) => <button key={id} type="button" className={goal === id ? 'active' : ''} aria-pressed={goal === id} onClick={() => setGoal(id)}>{tr(ar, en)}</button>)}</div></div>
          {!keeping && field('targetWeight', tr('الوزن المستهدف', 'Target weight'), tr('كغ', 'kg'), 30, 300, 0.1)}
          {!keeping && field('goalWeeks', tr('خلال', 'Within'), tr('أسبوع', 'weeks'), 1, 104)}
        </div>
        {tried && !ready ? <div className="health-validation" role="alert"><Info size={17} /><div>{complete ? metrics.issues.map((issue) => <span key={issue}>{tr(...issueLabels[issue])}</span>) : <span>{tr('عبّي كل الخانات لنكمّل.', 'Fill in every field to continue.')}</span>}</div></div> : null}
        {ready ? <p className="setup-target" role="status">{plan ? tr('هدفك اليومي من خطتك', 'Daily target from your plan') : tr('هدفك اليومي', 'Your daily target')} <b>{toArabicNumber(targets.targetCalories)} <small>{tr('سعرة', 'kcal')}</small></b></p> : null}
        <button className="primary-btn" type="submit">{tr('يلا نبلّش', 'Start')} <ArrowLeft size={17} className="icon-forward" /></button>
        <p className="setup-note">{tr('هالأرقام تقديرية وما بتغني عن الطبيب أو اختصاصي التغذية.', 'These numbers are estimates and do not replace advice from a doctor or dietitian.')} <PrivacyLink language={language}>{tr('كيف منحمي بياناتك', 'How we protect your data')}</PrivacyLink></p>
        <NumberSources />
      </form>
    </main>
  )
}
