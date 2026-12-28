import { AdherenceGraph, MealDial, WaterGraph, WeekRings, type Totals } from '../components/graphs'
import { MealThumbnail } from '../components/MealThumbnail'
import { ArrowLeft, fruitPhoto } from '../icons'
import { habitTasks } from '../data'
import { mealName, mealTitle, tr } from '../i18n'
import type { DayPlan, HabitMap, MealGroup, SelectionMap, UserProfile } from '../types'
import { formatPortion, getMealItems, getMealTotals, toArabicNumber } from '../utils'

interface TodayPageProps {
  days: DayPlan[]
  mealGroups: MealGroup[]
  selections: SelectionMap
  totals: Totals
  weeklyTotals: Totals[]
  profile: UserProfile
  water: number
  habits: HabitMap
  fruit: string[]
  habitStreak: number
  onWaterChange: (value: number) => void
  onOpenMeal: (mealId: string) => void
  onOpenDay: (dayId: string) => void
  onOpenHabits: () => void
}

export function TodayPage({ days, mealGroups, selections, totals, weeklyTotals, profile, water, habits, fruit, habitStreak, onWaterChange, onOpenMeal, onOpenDay, onOpenHabits }: TodayPageProps) {
  const targets: Totals = { calories: profile.targetCalories, protein: profile.targetProtein, carbs: profile.targetCarbs, fat: profile.targetFat }
  const meals = mealGroups.map((meal) => {
    const selection = selections[days[0].id]?.[meal.id]
    const items = getMealItems(meal, selection)
    return { id: meal.id, title: mealTitle(meal), clock: tr(meal.time, meal.timeEn), option: items[0]?.option, totals: getMealTotals(meal, selection), dishes: items.map(({ option, portion }) => portion === 1 ? mealName(option) : `${mealName(option)} ×${formatPortion(portion)}`).join(tr(' و', ' + ')) }
  })

  const fortnight = Array.from({ length: 14 }, (_, index) => {
    const date = new Date()
    date.setHours(12, 0, 0, 0)
    date.setDate(date.getDate() - (13 - index))
    const id = date.toISOString().slice(0, 10)
    return { id, done: habitTasks.filter((task) => habits[id]?.[task.id]).length }
  })
  const week = days.map((day, index) => ({
    id: day.id, long: day.isToday ? tr('اليوم', 'Today') : tr(day.date, day.dateEn), totals: weeklyTotals[index],
    plates: mealGroups.flatMap((meal) => getMealItems(meal, selections[day.id]?.[meal.id]).slice(0, 1).map((item) => item.option)),
  }))

  return (
    <div className="today-page">
      <section className="home-grid home-top">
        <div className="card-surface ink home-dial"><MealDial fruit={fruit.map(fruitPhoto)} meals={meals} totals={totals} targets={targets} onOpen={onOpenMeal} /></div>
        <div className="card-surface home-week">
          <h2 className="tg-title">{tr('خطة الأسبوع', 'Your week')}</h2>
          <WeekRings days={week} targets={targets} onOpen={onOpenDay} />
        </div>
      </section>

      <section className="home-meals" aria-label={tr('وجبات اليوم', 'Today’s meals')}>
        {meals.map((meal) => (
          <button key={meal.id} type="button" className="home-meal card-surface" onClick={() => onOpenMeal(meal.id)}>
            <MealThumbnail option={meal.option} className="home-meal-photo" />
            <span className="home-meal-copy">
              <small>{meal.title} · {meal.clock}</small>
              <b title={meal.dishes}>{meal.dishes || tr('اختر وجبة', 'Choose a meal')}</b>
              <em>{toArabicNumber(Math.round(meal.totals.calories))} {tr('سعرة', 'kcal')}</em>
            </span>
          </button>
        ))}
      </section>

      <section className="home-bottom">
        <div className="card-surface home-water"><WaterGraph value={water} onChange={onWaterChange} /></div>
        <div className="card-surface home-streak">
          <AdherenceGraph days={fortnight} total={habitTasks.length} streak={habitStreak} />
          <button type="button" onClick={onOpenHabits}><span>{tr('سجّل مهام اليوم', 'Log today’s tasks')}</span><ArrowLeft size={17} className="icon-forward" /></button>
        </div>
      </section>
    </div>
  )
}
