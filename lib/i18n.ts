export const t = (key: string, locale = "en") => {
  const dict: Record<string, Record<string, string>> = {
    en: { analyze: "Analyze", history: "History", settings: "Settings" },
    fr: { analyze: "Analyser", history: "Historique", settings: "Paramètres" }
  };
  return dict[locale]?.[key] ?? key;
};

