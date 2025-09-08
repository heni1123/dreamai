// lib/analyze.ts
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Dream, Analysis } from "./types";
import { saveAnalysis } from "./storage";
import { localReasoning } from "./nlp";

const LOCAL_ONLY_KEY = "LOCAL_ONLY";

type Raw = { summary:string; themes:string[]; emotions:string[]; advice?:string; keywords?:string[] };

// ...

export async function analyzeDream(dream: Dream): Promise<Analysis> {
  // 🔒 lire le mode local depuis AsyncStorage (prioritaire)
  const localOnlyRaw = await AsyncStorage.getItem(LOCAL_ONLY_KEY);
  const localOnly = localOnlyRaw === "1";

  // fallback sur app.json.extra.DEMO_MODE si rien en storage
  const extra = Constants.expoConfig?.extra as any;
  const preferLocalOnly = localOnly || !!extra?.DEMO_MODE;

  // 1) baseline locale
  const local = localReasoning(dream.text);

  // 2) si local-only → on reste offline
  let result: Raw = local;
  if (!preferLocalOnly) {
    const apiKey =
      (await SecureStore.getItemAsync("OPENAI_API_KEY")) ||
      extra?.OPENAI_API_KEY || "";

    if (apiKey) {
      try {
        const body = {
          model: "gpt-5-mini",
          input: [
            { role: "system", content: "You are a concise dream analyst. Extract: summary, themes[], emotions[], advice, keywords[]. Return strict JSON. No chain-of-thought." },
            { role: "user", content: dream.text }
          ],
          max_output_tokens: 500,
          response_format: { type: "json_object" }
        };
        const res = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
          body: JSON.stringify(body)
        });
        if (res.ok) {
          const data = await res.json();
          const text =
            data?.output?.[0]?.content?.[0]?.text ??
            data?.choices?.[0]?.message?.content ?? "{}";
          const parsed = typeof text === "string" ? JSON.parse(text) : text;
          result = merge(local, {
            summary: parsed.summary ?? "",
            themes: parsed.themes ?? [],
            emotions: parsed.emotions ?? [],
            advice: parsed.advice ?? "",
            keywords: parsed.keywords ?? []
          });
        }
      } catch {}
    }
  }

  const final: Analysis = {
  dreamId: dream.id,
  summary: result.summary,
  themes: result.themes,
  emotions: result.emotions,
  advice: result.advice,
  keywords: result.keywords,   // ✅ NEW
  model: preferLocalOnly ? "local-nlp" : "hybrid",
  createdAt: Date.now()
};

  await saveAnalysis(final);
  return final;
}
