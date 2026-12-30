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
  'Easy swim': 'freestyle-swim', 'Continuous swim': 'freestyle-swim', 'Incline walk': 'incline-treadmill-walk',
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

/** Opens one exercise in 3D over the page. */
export const Open3D = createContext<(id: string) => void>(() => undefined)
