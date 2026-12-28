export interface TrainingDayDefinition {
  id: 'day-1' | 'day-2' | 'day-3' | 'day-4' | 'abs'
  title: string
  titleAr: string
  focus: string
  focusAr: string
}

export const ALI_SAADE_USERNAME = 'alisaade'
const assignedTrainingUsernames = new Set([ALI_SAADE_USERNAME, 'khalil', '7made', '7obbalino'])

export const aliTrainingDays: TrainingDayDefinition[] = [
  { id: 'day-1', title: 'Day 1', titleAr: 'اليوم الأول', focus: 'Chest & triceps', focusAr: 'الصدر والترايسبس' },
  { id: 'day-2', title: 'Day 2', titleAr: 'اليوم الثاني', focus: 'Legs', focusAr: 'الأرجل' },
  { id: 'day-3', title: 'Day 3', titleAr: 'اليوم الثالث', focus: 'Back & traps', focusAr: 'الظهر والترابيس' },
  { id: 'day-4', title: 'Day 4', titleAr: 'اليوم الرابع', focus: 'Shoulders, arms & back', focusAr: 'الأكتاف والذراعان والظهر' },
  { id: 'abs', title: 'ABS', titleAr: 'البطن', focus: 'Core finisher', focusAr: 'ختام عضلات البطن' },
]

export function isAliSaadeAccount(username: string) {
  return username.trim().toLowerCase() === ALI_SAADE_USERNAME
}

export function hasAssignedTrainingLibrary(username: string) {
  return assignedTrainingUsernames.has(username.trim().toLowerCase())
}

/** Arabic names for the coach's exercises, keyed by the title stored with each video. */
const exerciseNamesAr: Record<string, string> = {
  'Flat dumbbell press': 'ضغط دمبل على بنش مستوي',
  'Incline neutral-grip press': 'ضغط دمبل مائل بقبضة متقابلة',
  'Bench dips': 'ديبس على البنش',
  'Dumbbell fly': 'تفتيح بالدمبل',
  'Incline dumbbell press': 'ضغط دمبل على بنش مائل',
  'Dumbbell fly — coach angle': 'تفتيح بالدمبل، من زاوية المدرب',
  'Seated calf raise': 'رفع السمانة قاعد',
  'Bulgarian split squat': 'سكوات بلغاري',
  'Elevated sumo squat': 'سكوات سومو مرتفع',
  'Dumbbell front squat': 'سكوات أمامي بالدمبل',
  'Barbell back squat': 'سكوات بالبار',
  'Chest-supported dumbbell row': 'سحب دمبل مع سند الصدر',
  'Dumbbell shrug': 'رفع الترابيس بالدمبل',
  'Bent-over reverse fly': 'تفتيح خلفي منحني',
  'Seated lateral raise': 'رفرفة جانبية قاعد',
  'Incline dumbbell shoulder press': 'ضغط كتف بالدمبل على بنش مائل',
  'Preacher dumbbell curl': 'بايسبس دمبل على بنش الارتكاز',
  'One-arm dumbbell row': 'سحب دمبل بيد واحدة',
  'Preacher hammer curl': 'بايسبس هامر على بنش الارتكاز',
  'Overhead cable extension': 'ترايسبس كابل فوق الراس',
  'Wide-grip pulldown': 'سحب علوي بقبضة واسعة',
  'Standing oblique crunch': 'كرنش جانبي واقف',
  'Reverse crunch': 'كرنش عكسي',
  'Flutter kicks': 'رفرفة الرجلين',
  'Incline dumbbell fly': 'تفتيح بالدمبل على بنش مائل',
  'Barbell lunge': 'طعنات بالبار',
  'Chest-supported reverse fly': 'تفتيح خلفي مع سند الصدر',
  'Close-grip pull-up': 'عقلة بقبضة ضيقة',
  'Pull-up': 'عقلة',
  'Crunch': 'كرنش',
  'Lying leg raise': 'رفع الرجلين ممدّد',
}

export function exerciseName(title: string, language: string) {
  return language === 'ar' ? exerciseNamesAr[title.trim()] ?? title : title
}
