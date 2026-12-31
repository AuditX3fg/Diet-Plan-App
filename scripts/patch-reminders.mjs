// Android may hold a plain alarm back by up to an hour. Ask it for ten minutes at most, the tightest it allows without a special permission.
// Runs before every app build (npm run app), because installing packages brings the original files back.
import { readFileSync, writeFileSync } from 'node:fs'

const folder = new URL('../node_modules/@capacitor/local-notifications/android/src/main/kotlin/com/capacitorjs/plugins/localnotifications/', import.meta.url)
const before = 'alarmManager.set(AlarmManager.RTC_WAKEUP, trigger, pendingIntent)'
const after = 'alarmManager.setWindow(AlarmManager.RTC_WAKEUP, trigger, 600_000L, pendingIntent)'

for (const name of ['LocalNotificationManager.kt', 'TimedNotificationPublisher.kt']) {
  const file = new URL(name, folder)
  const code = readFileSync(file, 'utf8')
  if (code.includes(after)) continue
  if (!code.includes(before)) throw new Error(`${name} has changed: check how it sets alarms, then update scripts/patch-reminders.mjs`)
  writeFileSync(file, code.replace(before, after))
}
