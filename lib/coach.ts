import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

// Storage keys
const STREAK_KEY = "COACH_STREAK";
const LAST_CHECK_KEY = "COACH_LAST_CHECK";
const DAILY_TARGET_KEY = "COACH_DAILY_TARGET"; // nb checks/jour (par défaut 3)
const TODAY_COUNT_KEY = "COACH_TODAY_COUNT";
const CHECK_LOG_KEY = "COACH_CHECK_LOG";       // Record<YYYY-M-D, number>
const HOURS_PRESET_KEY = "COACH_HOURS_PRESET"; // "9,14,20"

// Utils
export function ymd(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
}

async function readJSON<T>(key: string, fb: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fb;
  try { return JSON.parse(raw) as T; } catch { return fb; }
}

export async function getCoachState() {
  const [streakRaw, lastRaw, targetRaw, todayRaw, log, hours] = await Promise.all([
    AsyncStorage.getItem(STREAK_KEY),
    AsyncStorage.getItem(LAST_CHECK_KEY),
    AsyncStorage.getItem(DAILY_TARGET_KEY),
    AsyncStorage.getItem(TODAY_COUNT_KEY),
    readJSON<Record<string, number>>(CHECK_LOG_KEY, {}),
    AsyncStorage.getItem(HOURS_PRESET_KEY),
  ]);
  return {
    streak: parseInt(streakRaw ?? "0", 10) || 0,
    lastCheckYmd: lastRaw ?? "",
    dailyTarget: parseInt(targetRaw ?? "3", 10) || 3,
    todayCount: parseInt(todayRaw ?? "0", 10) || 0,
    log,
    hoursPreset: hours ?? "9,14,20",
  };
}

export async function setDailyTarget(n: number) {
  await AsyncStorage.setItem(DAILY_TARGET_KEY, String(Math.max(1, Math.min(8, n))));
}

export async function setHoursPreset(text: string) {
  await AsyncStorage.setItem(HOURS_PRESET_KEY, text);
}

export async function markRealityCheck(): Promise<{ streak: number; todayCount: number; log: Record<string, number> }> {
  const state = await getCoachState();
  const today = ymd(Date.now());

  // streak
  let streak = state.streak;
  if (!state.lastCheckYmd) {
    streak = 1;
  } else if (state.lastCheckYmd === today) {
    // même jour -> streak inchangé
  } else {
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yesterday = ymd(y.getTime());
    streak = state.lastCheckYmd === yesterday ? streak + 1 : 1;
  }

  // today count + log
  const newTodayCount = state.lastCheckYmd === today ? state.todayCount + 1 : 1;
  const log = { ...(state.log || {}) };
  log[today] = (log[today] ?? 0) + 1;

  await AsyncStorage.multiSet([
    [STREAK_KEY, String(streak)],
    [LAST_CHECK_KEY, today],
    [TODAY_COUNT_KEY, String(newTodayCount)],
    [CHECK_LOG_KEY, JSON.stringify(log)],
  ]);

  return { streak, todayCount: newTodayCount, log };
}

// ---- Notifications quotidiennes (heures locales) ----
export async function scheduleDailyReminders(hours: number[]) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const h of hours) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Reality check",
        body: "Are you dreaming right now? Look for dream signs 🤍",
      },
      trigger: { hour: h, minute: 0, repeats: true, channelId: "coach" } as any,
    });
  }
}

export async function cancelReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
