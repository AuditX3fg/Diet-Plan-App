import { createContext } from 'react'
import { getActiveLanguage } from '../i18n'

export type ExerciseGroup = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'glutes' | 'core' | 'mobility' | 'cardio'

export interface Exercise3D {
  id: string
  en: string
  ar: string
  group: ExerciseGroup
  /** Name and how hard it works, from 0 to 1. */
  muscles: [name: string, share: number][]
  mistakes: [id: string, region: string, label: string][]
}

export interface ExerciseCatalog { mistakes: Record<string, string>; exercises: Exercise3D[] }

/** Where the 3D files are. They are not part of the build: see scripts/exercises3d/README.md. */
export const EXERCISE_DATA = (import.meta.env.VITE_EXERCISE_DATA_URL || (import.meta.env.DEV ? '/exercise-data' : 'https://tawazon.2-24-42-211.sslip.io/exercise-data')).replace(/\/$/, '')

export const exerciseGroups: [id: ExerciseGroup, ar: string, en: string][] = [
  ['chest', 'الصدر', 'Chest'], ['back', 'الظهر', 'Back'], ['shoulders', 'الأكتاف', 'Shoulders'], ['arms', 'الذراعين', 'Arms'],
  ['legs', 'الأرجل', 'Legs'], ['glutes', 'الأرداف', 'Glutes'], ['core', 'البطن', 'Core'], ['mobility', 'مرونة وتمديد', 'Mobility'], ['cardio', 'كارديو', 'Cardio'],
]

export const musclesAr: Record<string, string> = {
  Quads: 'الفخاد الأمامية', Chest: 'الصدر', Glutes: 'الأرداف', 'Front Delts': 'الكتف الأمامي', Core: 'البطن', Lats: 'اللاتس', 'Upper Back': 'أعلى الظهر',
  Hamstrings: 'الفخاد الخلفية', Triceps: 'الترايسبس', Biceps: 'البايسبس', Obliques: 'جوانب البطن', 'Side Delts': 'الكتف الجانبي', Forearms: 'الساعد',
  'Rear Delts': 'الكتف الخلفي', Calves: 'السمانة', Traps: 'الترابيس', 'Lower Back': 'أسفل الظهر', Adductors: 'الفخد الداخلي', Abductors: 'جانب الورك',
  'Hip Flexors': 'ثنية الورك', Tibialis: 'عضلة قصبة الرجل', Neck: 'الرقبة',
}

export function exercise3DName(exercise: Exercise3D) {
  return getActiveLanguage() === 'ar' ? exercise.ar : exercise.en
}

/** Our plan's exercises, by their English name in the plan, and the coach's, by the title of his video. */
const matches: Record<string, string> = {
  Squat: 'barbell-squat', 'Bench press': 'dumbbell-bench-press', 'Seated row': 'machine-seated-cable-row', 'Romanian deadlift': 'barbell-romanian-deadlift',
  'Shoulder press': 'dumbbell-seated-overhead-press', 'Lat pulldown': 'lat-pulldown', Cycling: 'upright-stationary-bike',
  'Bodyweight squat': 'bodyweight-squat', 'Push-ups': 'push-up', Plank: 'hand-plank', Lunges: 'forward-lunge', 'Glute bridge': 'glute-bridge',
  'Mountain climbers': 'mountain-climber', 'Pike push-ups': 'pike-push-up',
  'Easy run': 'long-run', 'Fast/slow intervals': 'running-intervals', 'Recovery run': 'running-cooldown', 'Long run': 'long-run',
  'Easy ride': 'steady-state-ride', 'Speed intervals': 'cycling-intervals', 'Recovery ride': 'cycling-cooldown', 'Long ride': 'steady-state-ride',
  'Easy swim': 'freestyle-swim', 'Continuous swim': 'freestyle-swim', '8 × 50 m at moderate pace': 'freestyle-swim', 'Incline walk': 'incline-treadmill-walk',
  'Flat dumbbell press': 'dumbbell-bench-press', 'Incline neutral-grip press': 'dumbbell-neutral-high-incline-bench-press', 'Bench dips': 'bench-dips',
  'Dumbbell fly': 'dumbbell-chest-fly', 'Incline dumbbell press': 'dumbbell-incline-bench-press', 'Dumbbell fly — coach angle': 'dumbbell-chest-fly',
  'Seated calf raise': 'seated-calf-raise', 'Bulgarian split squat': 'dumbbell-bulgarian-split-squat', 'Elevated sumo squat': 'dumbbell-sumo-squat',
  'Dumbbell front squat': 'dumbbell-front-squat', 'Barbell back squat': 'barbell-squat', 'Chest-supported dumbbell row': 'chest-supported-dumbbell-row',
  'Dumbbell shrug': 'dumbbell-shrug', 'Bent-over reverse fly': 'dumbbell-rear-delt-fly', 'Seated lateral raise': 'dumbbell-seated-lateral-raises',
  'Preacher dumbbell curl': 'dumbbell-preacher-curl', 'One-arm dumbbell row': 'dumbbell-single-arm-row', 'Preacher hammer curl': 'dumbbell-hammer-preacher-curl',
  'Overhead cable extension': 'cable-rope-overhead-tricep-extension', 'Wide-grip pulldown': 'wide-grip-lat-pulldown', 'Reverse crunch': 'reverse-crunch',
  'Incline dumbbell fly': 'dumbbell-incline-chest-fly', 'Barbell lunge': 'barbell-walking-lunge', 'Chest-supported reverse fly': 'dumbbell-laying-reverse-fly',
  'Close-grip pull-up': 'neutral-grip-pull-up', 'Pull-up': 'pull-ups', Crunch: 'crunches', 'Lying leg raise': 'lying-straight-leg-raise',
}

/** `Squat — 4 × 10` and `Flat dumbbell press` both find their 3D exercise. */
export function match3D(title: string): string | undefined {
  return matches[title.trim()] ?? matches[title.split(' — ')[0].trim()]
}

/** Sessions made of several exercises. The names are the ones in catalog.json, which only loads with the 3D player. */
export interface Move3D { id: string; ar: string; en: string }
const sessionMoves: Record<string, Move3D[]> = {
  'Core training': [
    { id: 'hand-plank', ar: 'بلانك على الإيدين', en: 'Hand Plank' },
    { id: 'crunches', ar: 'كرنش', en: 'Crunches' },
    { id: 'bicycle-crunches', ar: 'كرنش الدراجة', en: 'Bicycle Crunches' },
    { id: 'dead-bug', ar: 'ديد باغ', en: 'Dead Bug' },
  ],
  'Full-body stretch': [
    { id: 'worlds-greatest-stretch', ar: 'أفضل تمديد بالعالم', en: 'World’s Greatest Stretch' },
    { id: 'adductor-groin-stretch', ar: 'تمديد الفخد الداخلي', en: 'Adductor Groin Stretch' },
    { id: 'standing-wall-shoulder-opening-stretch', ar: 'فتح الكتف على الحيط', en: 'Standing Wall Shoulder Opening Stretch' },
    { id: 'half-kneeling-hip-flexor-rock', ar: 'تمديد ثنية الورك على ركبة واحدة', en: 'Half Kneeling Hip Flexor Rock' },
    { id: 'cat-camel', ar: 'القطة والجمل', en: 'Cat Camel' },
  ],
  'Full-body circuit': [
    { id: 'jumping-jack', ar: 'قفز فتح وضم', en: 'Jumping Jack' },
    { id: 'bodyweight-squat', ar: 'سكوات بوزن الجسم', en: 'Bodyweight Squat' },
    { id: 'push-up', ar: 'ضغط أرضي (بوش أب)', en: 'Push Up' },
    { id: 'mountain-climber', ar: 'متسلق الجبل', en: 'Mountain Climber' },
    { id: 'burpee', ar: 'بيربي', en: 'Burpee' },
  ],
  'Technique and breathing': [
    { id: 'swim-kick-drill', ar: 'تمرين الرجلين بالسباحة', en: 'Swim Kick Drill' },
    { id: 'swim-pull-drill', ar: 'تمرين الذراعين بالسباحة', en: 'Swim Pull Drill' },
    { id: 'breaststroke-swim', ar: 'سباحة الصدر', en: 'Breaststroke Swim' },
  ],
  'Beginner flow': [
    { id: 'cat-camel', ar: 'القطة والجمل', en: 'Cat Camel' },
    { id: 'abdominals-stretch-variation-one', ar: 'تمديد البطن ١', en: 'Abdominals Stretch Variation One' },
    { id: 'spiderman-stretch', ar: 'تمديد سبايدرمان', en: 'Spiderman Stretch' },
    { id: 'frog-rock-backs', ar: 'تمديد الضفدع', en: 'Frog Rock Backs' },
  ],
  'Hip and back mobility': [
    { id: '90-90-hip-switches', ar: 'تبديل الورك ٩٠/٩٠', en: '90/90 Hip Switches' },
    { id: 'frog-rock-backs', ar: 'تمديد الضفدع', en: 'Frog Rock Backs' },
    { id: 'open-book-rotation', ar: 'لف الكتاب المفتوح', en: 'Open Book Rotation' },
    { id: 'quadruped-thoracic-rotation', ar: 'لف أعلى الظهر على الأربع', en: 'Quadruped Thoracic Rotation' },
  ],
  'Power yoga': [
    { id: 'hand-plank', ar: 'بلانك على الإيدين', en: 'Hand Plank' },
    { id: 'elbow-side-plank', ar: 'بلانك جانبي على الكوع', en: 'Elbow Side Plank' },
    { id: 'push-up', ar: 'ضغط أرضي (بوش أب)', en: 'Push Up' },
    { id: 'glute-bridge', ar: 'جسر الورك', en: 'Glute Bridge' },
    { id: 'single-leg-balance', ar: 'توازن على رجل واحدة', en: 'Single Leg Balance' },
  ],
  'Recovery and breathing': [
    { id: 'cat-camel', ar: 'القطة والجمل', en: 'Cat Camel' },
    { id: 'pilates-mermaid', ar: 'حورية البيلاتس', en: 'Pilates Mermaid' },
    { id: 'open-book-rotation', ar: 'لف الكتاب المفتوح', en: 'Open Book Rotation' },
  ],
  'Short sprints': [
    { id: 'running-intervals', ar: 'ركض متقطع', en: 'Running Intervals' },
    { id: 'high-knees-running', ar: 'ركض برفع الركبتين', en: 'High Knees Running' },
    { id: 'bounds', ar: 'وثبات', en: 'Bounds' },
  ],
  'Brisk walk': [
    { id: 'leg-swings-front-to-back', ar: 'مرجحة الرجل لقدام وورا', en: 'Leg Swings (Front to Back)' },
    { id: 'walking-knee-hugs', ar: 'مشي مع ضم الركبة', en: 'Walking Knee Hugs' },
    { id: 'heel-and-toe-walks', ar: 'مشي على الكعب والأصابع', en: 'Heel and Toe Walks' },
  ],
  '6,000 steps throughout the day': [
    { id: 'heel-and-toe-walks', ar: 'مشي على الكعب والأصابع', en: 'Heel and Toe Walks' },
    { id: 'seated-ankle-circles', ar: 'دوائر الكاحل قاعد', en: 'Seated Ankle Circles' },
  ],
  'Long walk': [
    { id: 'hip-circles', ar: 'دوائر الورك', en: 'Hip Circles' },
    { id: 'leg-swings-front-to-back', ar: 'مرجحة الرجل لقدام وورا', en: 'Leg Swings (Front to Back)' },
    { id: 'walking-knee-hugs', ar: 'مشي مع ضم الركبة', en: 'Walking Knee Hugs' },
  ],
  'Skills and passing': [
    { id: 'hip-circles', ar: 'دوائر الورك', en: 'Hip Circles' },
    { id: 'leg-swings-front-to-back', ar: 'مرجحة الرجل لقدام وورا', en: 'Leg Swings (Front to Back)' },
    { id: 'bodyweight-alternating-lateral-lunge', ar: 'طعنات جانبية بالتبادل', en: 'Bodyweight Alternating Lateral Lunge' },
    { id: 'single-leg-balance-reach', ar: 'توازن على رجل واحدة مع مد', en: 'Single Leg Balance Reach' },
  ],
  'Light play': [
    { id: 'nordic-hamstring-curl', ar: 'ثني نوردك للخلفيات', en: 'Nordic Hamstring Curl' },
    { id: 'copenhagen-plank', ar: 'بلانك كوبنهاغن', en: 'Copenhagen Plank' },
    { id: 'single-leg-hop', ar: 'قفز برجل واحدة', en: 'Single Leg Hop' },
  ],
  'Match or training': [
    { id: 'walking-knee-hugs', ar: 'مشي مع ضم الركبة', en: 'Walking Knee Hugs' },
    { id: 'high-knees-running', ar: 'ركض برفع الركبتين', en: 'High Knees Running' },
    { id: 'bodyweight-alternating-lateral-lunge', ar: 'طعنات جانبية بالتبادل', en: 'Bodyweight Alternating Lateral Lunge' },
    { id: 'vertical-jump', ar: 'قفز عمودي', en: 'Vertical Jump' },
  ],
}

/** Sessions the 3D set has no move for (a flat walk, the ball): their moves go with the session, so they say what they are. */
const sessionNotes: Record<string, [ar: string, en: string]> = {
  'Brisk walk': ['إحماء قبل ما تبلّش', 'Warm up first'],
  '6,000 steps throughout the day': ['حركات للإجرين والكاحل', 'For your feet and ankles'],
  'Long walk': ['إحماء قبل ما تبلّش', 'Warm up first'],
  'Skills and passing': ['إحماء قبل ما تبلّش', 'Warm up first'],
  'Light play': ['تقوية بتفيدك بالملعب', 'Strength for football'],
  'Match or training': ['إحماء قبل ما تبلّش', 'Warm up first'],
}

export function sessionNote3D(title: string): [ar: string, en: string] | undefined {
  return sessionNotes[title.split(' — ')[0].trim()]
}

export function sessionMoves3D(title: string): Move3D[] {
  return sessionMoves[title.split(' — ')[0].trim()] ?? []
}

/** Opens one exercise in 3D over the page. */
export const Open3D = createContext<(id: string) => void>(() => undefined)
