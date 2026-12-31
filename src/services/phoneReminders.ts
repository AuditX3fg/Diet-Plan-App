import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import type { ReminderSettings } from '../types'
import type { NotificationSupport } from './reminders'

const CHANNEL = 'reminders'
const WATER_FROM = 8 * 60
const WATER_UNTIL = 22 * 60
// Up to ten minutes late is fine (scripts/patch-reminders.mjs). Otherwise Android sends people to a settings page to allow exact alarms, and saves nothing until then.
const relaxed = { isExactNotification: false }

export async function phonePermission(ask = false): Promise<NotificationSupport> {
  const { display } = ask ? await LocalNotifications.requestPermissions() : await LocalNotifications.checkPermissions()
  return display === 'granted' || display === 'denied' ? display : 'default'
}

export async function showNow(title: string, body: string) {
  await LocalNotifications.schedule({ notifications: [{ id: 1, title, body, channelId: CHANNEL, ...relaxed }] })
}

/** Every reminder repeats daily and is kept by the phone, so it arrives with the app closed. iPhone allows 64. */
function dailyReminders(settings: ReminderSettings, meals: string[], arabic: boolean) {
  const list: LocalNotificationSchema[] = []
  const add = (id: number, minutes: number, title: string, body: string) => list.push({ id, title, body, channelId: CHANNEL, ...relaxed, schedule: { on: { hour: Math.floor(minutes / 60), minute: minutes % 60 } } })
  if (settings.waterEnabled) {
    const every = Math.max(30, settings.waterIntervalMinutes)
    for (let at = WATER_FROM + every, index = 0; at <= WATER_UNTIL; at += every, index += 1) {
      add(100 + index, at, arabic ? 'حان وقت الماء' : 'Time to drink water', arabic ? 'خذ كوباً الآن وسجّله في توازن.' : 'Have a glass now and log it in Tawazon.')
    }
  }
  if (settings.mealEnabled) {
    settings.mealTimes.forEach((time, index) => {
      const [hours, minutes] = time.split(':').map(Number)
      if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return
      const meal = meals[index] ?? (arabic ? 'وجبتك' : 'Your meal')
      add(200 + index, hours * 60 + minutes, arabic ? `موعد ${meal}` : `${meal} reminder`, arabic ? 'افتح توازن وراجع الحصص المخططة لهذه الوجبة.' : 'Open Tawazon and review the portions planned for this meal.')
    })
  }
  return list
}

let work: Promise<void> = Promise.resolve()

/** Replaces the phone's list of reminders. Without settings it only empties it. */
export function setPhoneReminders(settings: ReminderSettings | null, meals: string[] = [], arabic = false) {
  work = work.catch(() => undefined).then(async () => {
    const { notifications } = await LocalNotifications.getPending()
    if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) })
    if (!settings?.enabled) return
    await LocalNotifications.createChannel({ id: CHANNEL, name: arabic ? 'التذكيرات' : 'Reminders', importance: 4 }).catch(() => undefined)
    const list = dailyReminders(settings, meals, arabic)
    if (list.length) await LocalNotifications.schedule({ notifications: list })
  })
  return work.catch((error) => console.error('Reminders were not saved on the phone:', error))
}
