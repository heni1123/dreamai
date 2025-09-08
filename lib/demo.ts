// lib/demo.ts
import { saveDream } from "./storage";
import { localReasoning } from "./nlp";
import { saveAnalysis } from "./storage";

const samples = [
  `I was flying over a dark city near the sea. I felt both scared and free.`,
  `I was late to an exam, running through endless corridors. Stress everywhere.`,
  `I fell from a tall building but landed on water that turned into a calm river.`,
  `A strange figure chased me in a forest. I hid in an old house.`,
  `I was at the airport, missed my train (?) then my bus—everything mixed.`
];

export async function seedDemoData() {
  for (const text of samples) {
    const id = String(Date.now() + Math.floor(Math.random() * 10000));
    const dream = await saveDream({
      id,
      text,
      createdAt: Date.now(),
      tags: [],
      lang: "auto"
    });
    const local = localReasoning(text);
    await saveAnalysis({
      dreamId: id,
      summary: local.summary,
      themes: local.themes,
      emotions: local.emotions,
      advice: local.advice,
      model: "local-nlp",
      createdAt: Date.now()
    });
  }
}

export async function clearAll() {
  // simple reset en réécrivant les clés
  // (option rapide : expose une méthode dans storage)
  await Promise.all([
    (async () => {
      const AsyncStorage = (await import("@react-native-async-storage/async-storage")).default;
      await AsyncStorage.setItem("dreams", JSON.stringify([]));
    })(),
    (async () => {
      const AsyncStorage = (await import("@react-native-async-storage/async-storage")).default;
      await AsyncStorage.setItem("analysis", JSON.stringify({}));
    })(),
  ]);
}
