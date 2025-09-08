import AsyncStorage from "@react-native-async-storage/async-storage";
import { Dream, Analysis } from "./types";

const DREAMS_KEY = "dreams";
const ANALYSIS_KEY = "analysis";

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}
async function writeJSON<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function saveDream(d: Dream): Promise<Dream> {
  const list = await readJSON<Dream[]>(DREAMS_KEY, []);
  list.unshift(d);
  await writeJSON(DREAMS_KEY, list);
  return d;
}

export async function getDream(id: string): Promise<Dream | undefined> {
  const list = await readJSON<Dream[]>(DREAMS_KEY, []);
  return list.find(x => x.id === id);
}

export async function listDreams(): Promise<Dream[]> {
  return readJSON<Dream[]>(DREAMS_KEY, []);
}

export async function saveAnalysis(a: Analysis) {
  const map = await readJSON<Record<string, Analysis>>(ANALYSIS_KEY, {});
  map[a.dreamId] = a;
  await writeJSON(ANALYSIS_KEY, map);
}

export async function getAnalysis(dreamId: string) {
  const map = await readJSON<Record<string, Analysis>>(ANALYSIS_KEY, {});
  return map[dreamId];
}
