import { playableVideoUrl } from '../mealVideos'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { fruits, mealGroups } from '../data'
import type { AppData, DaySelections, DietMealId, FruitMap, ImportedDietPlan, MealGroup, SelectionMap, UserAccount, UserProfile } from '../types'
import { buildWeekIds } from '../utils/nutrition'
import { isCloudConfigured, loadCloudState, saveCloudState } from './cloud'

const DATA_PREFIX = 'tawazon.mobile.data.v1.'
const PENDING_PREFIX = 'tawazon.mobile.pending.v1.'
const RETRY_DELAY_MS = 5_000

interface PendingSave {
  accountId: string
  version: number
  state: AppData
}

let lastSaveVersion = 0
let activeAccountId = ''
let queuedSave: PendingSave | null = null
let cloudDrain: Promise<void> | null = null
let localWrites: Promise<void> = Promise.resolve()
let retryTimer: ReturnType<typeof setTimeout> | undefined

function dataKey(accountId: string) { return `${DATA_PREFIX}${accountId}` }
function pendingKey(accountId: string) { return `${PENDING_PREFIX}${accountId}` }
function nextSaveVersion() {
  lastSaveVersion = Math.max(Date.now(), lastSaveVersion + 1)
  return lastSaveVersion
}

async function readPendingSave(accountId: string) {
  try {
    const stored = await AsyncStorage.getItem(pendingKey(accountId))
    if (!stored) return null
    const parsed = JSON.parse(stored) as PendingSave
    return parsed.accountId === accountId && parsed.state ? parsed : null
  } catch {
    return null
  }
}

async function clearPendingSave(job: PendingSave) {
  const stored = await readPendingSave(job.accountId)
  if (stored?.version === job.version) await AsyncStorage.removeItem(pendingKey(job.accountId))
}

function scheduleCloudRetry() {
  if (retryTimer !== undefined) return
  retryTimer = setTimeout(() => {
    retryTimer = undefined
    void drainCloudSaves()
  }, RETRY_DELAY_MS)
}

function drainCloudSaves() {
  if (cloudDrain) return cloudDrain
  cloudDrain = (async () => {
    while (queuedSave && queuedSave.accountId === activeAccountId) {
      const job = queuedSave
      queuedSave = null
      try {
        const saved = await saveCloudState({ ...job.state, dietPlan: job.state.dietPlan ?? null, planSkippedAt: job.state.planSkippedAt ?? null } as unknown as Record<string, unknown>)
        if (!saved) throw new Error('Cloud session unavailable.')
        await clearPendingSave(job)
      } catch {
        const newerQueued = queuedSave as PendingSave | null
        if (!newerQueued || newerQueued.version < job.version) queuedSave = job
        scheduleCloudRetry()
        break
      }
    }
  })().finally(() => {
    cloudDrain = null
    if (queuedSave && retryTimer === undefined) void drainCloudSaves()
  })
  return cloudDrain
}

export const defaultProfile: UserProfile = {
  name: 'User',
  targetCalories: 1900,
  targetProtein: 150,
  targetCarbs: 190,
  targetFat: 65,
  height: 178,
  weight: 82.4,
  targetWeight: 76,
  age: 30,
  gender: 'male',
  activityLevel: 'moderate',
  goal: 'lose',
  goalWeeks: 16,
}

function defaultDaySelections(groups: MealGroup[], dayIndex: number): DaySelections {
  return Object.fromEntries(groups.map((group, groupIndex) => {
    const imported = group.options.find((option) => option.isImported)
    const option = imported ?? group.options[(dayIndex + groupIndex) % group.options.length]
    return [group.id, { [option.id]: 1 }]
  })) as DaySelections
}

export function createDefaultSelections(groups: MealGroup[]): SelectionMap {
  return Object.fromEntries(buildWeekIds().map((dayId, index) => [dayId, defaultDaySelections(groups, index)]))
}

export function createDefaultFruitMap(): FruitMap {
  return Object.fromEntries(buildWeekIds().map((dayId, index) => [dayId, [fruits[(index * 2) % fruits.length].id, fruits[(index * 2 + 1) % fruits.length].id]]))
}

function importedImageKey(mealId: DietMealId, text: string) {
  const value = text.toLowerCase()
  if (/egg|بيض/.test(value)) return 'eggs'
  if (/yogurt|زبادي|لبن/.test(value)) return 'protein-yogurt'
  if (/tuna|تونا/.test(value)) return mealId === 'dinner' ? 'tuna-pasta' : 'tuna-salad'
  if (/fish|salmon|سمك|سلمون/.test(value)) return 'grilled-fish'
  if (/shrimp|قريدس|روبيان/.test(value)) return 'shrimp-rice'
  if (/chicken|دجاج/.test(value)) return mealId === 'breakfast' ? 'turkey-toast' : 'chicken-rice'
  if (/beef|meat|لحمة|لحم/.test(value)) return 'meat-rice'
  if (/pasta|معكرونة/.test(value)) return 'healthy-pasta'
  if (/potato|بطاطا/.test(value)) return 'baked-potato'
  return mealId === 'breakfast' ? 'cottage-pancake' : mealId === 'snack' ? 'protein-yogurt' : mealId === 'lunch' ? 'chicken-rice' : 'grilled-fish'
}

export function buildMealGroups(plan?: ImportedDietPlan): MealGroup[] {
  if (!plan) return mealGroups
  return mealGroups.map((group) => {
    const imported = plan.meals.find((meal) => meal.id === group.id)
    if (!imported || imported.items.length === 0) return group
    const details = imported.items.join(' · ')
    return {
      ...group,
      options: [{
        id: `imported-${group.id}`,
        name: imported.title,
        nameEn: imported.title,
        description: details,
        descriptionEn: details,
        calories: imported.calories,
        protein: imported.protein,
        carbs: imported.carbs,
        fat: imported.fat,
        color: group.options[0].color,
        glyph: group.options[0].glyph,
        imageKey: importedImageKey(group.id, details),
        isImported: true,
        videoUrl: playableVideoUrl(imported.videoUrl),
      }, ...group.options],
    }
  })
}

function safeExternalUrl(value: unknown) {
  const candidate = String(value ?? '').trim().replace(/[),.;:!?]+$/, '')
  try {
    const parsed = new URL(candidate)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : undefined
  } catch {
    return undefined
  }
}

function initialData(account: UserAccount): AppData {
  return {
    activeTab: 'today',
    profile: { ...defaultProfile, name: account.displayName },
    selections: createDefaultSelections(mealGroups),
    fruitMap: createDefaultFruitMap(),
    waterByDay: { [buildWeekIds()[0]]: 5 },
    habits: {},
    weights: [
      { date: daysAgo(28), value: 84.6 },
      { date: daysAgo(21), value: 84.0 },
      { date: daysAgo(14), value: 83.3 },
      { date: daysAgo(7), value: 82.9 },
      { date: daysAgo(0), value: 82.4 },
    ],
    sport: 'gym',
    language: 'en',
    theme: 'system',
    scanHistory: [],
  }
}

function daysAgo(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().slice(0, 10)
}

export async function loadAppData(account: UserAccount) {
  try {
    activeAccountId = account.id
    const [cloud, stored, pending] = await Promise.all([
      isCloudConfigured() ? loadCloudState() : Promise.resolve(null),
      AsyncStorage.getItem(dataKey(account.id)),
      readPendingSave(account.id),
    ])
    const remoteState = cloud?.state && Object.keys(cloud.state).length ? cloud.state as Partial<AppData> : null
    const parsed = pending?.state ?? remoteState ?? (stored ? JSON.parse(stored) as Partial<AppData> : {})
    const defaults = initialData(account)
    const currentWeekSelections = createDefaultSelections(buildMealGroups(parsed.dietPlan))
    const merged = {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...parsed.profile },
      selections: { ...currentWeekSelections, ...(parsed.selections ?? {}) },
      fruitMap: parsed.fruitMap ?? defaults.fruitMap,
      waterByDay: parsed.waterByDay ?? defaults.waterByDay,
      habits: parsed.habits ?? {},
      weights: parsed.weights ?? defaults.weights,
      scanHistory: parsed.scanHistory ?? [],
    } as AppData
    await AsyncStorage.setItem(dataKey(account.id), JSON.stringify(merged))
    if (pending) {
      queuedSave = pending
      void drainCloudSaves()
    }
    return merged
  } catch {
    return initialData(account)
  }
}

export async function saveAppData(accountId: string, data: AppData) {
  activeAccountId = accountId
  const job: PendingSave = { accountId, version: nextSaveVersion(), state: data }
  localWrites = localWrites.catch(() => undefined).then(async () => {
    const entries: [string, string][] = [[dataKey(accountId), JSON.stringify(data)]]
    if (isCloudConfigured()) entries.push([pendingKey(accountId), JSON.stringify(job)])
    await AsyncStorage.multiSet(entries)
    queuedSave = job
  })
  await localWrites
  if (isCloudConfigured()) await drainCloudSaves()
}

export async function retryAppDataSave(accountId: string) {
  activeAccountId = accountId
  const stored = await readPendingSave(accountId)
  if (stored && (!queuedSave || stored.version > queuedSave.version)) queuedSave = stored
  if (retryTimer !== undefined) {
    clearTimeout(retryTimer)
    retryTimer = undefined
  }
  await drainCloudSaves()
}

export function applyDietPlan(data: AppData, plan: ImportedDietPlan): AppData {
  const groups = buildMealGroups(plan)
  return {
    ...data,
    dietPlan: plan,
    planSkippedAt: undefined,
    profile: {
      ...data.profile,
      targetCalories: plan.dailyCalories,
      targetProtein: plan.protein,
      targetCarbs: plan.carbs,
      targetFat: plan.fat,
    },
    selections: createDefaultSelections(groups),
  }
}

export function skipDietPlan(data: AppData): AppData {
  return { ...data, planSkippedAt: new Date().toISOString() }
}
