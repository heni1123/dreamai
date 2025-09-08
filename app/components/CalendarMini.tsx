import React from "react";
import { View } from "react-native";

/** Mini heatmap 7x4 (28 jours), jour courant à droite, intensité par nb de checks/jour */
export default function CalendarMini({ data }: { data: Record<string, number> }) {
  const days: string[] = [];
  const today = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
    days.push(key);
  }
  const color = (n: number) => {
    if (!n) return "#23233A";
    if (n === 1) return "#383A66";
    if (n === 2) return "#4E50A1";
    return "#6E61FF";
  };
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {days.map((k, i) => (
        <View key={i} style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: color(data[k] || 0) }} />
      ))}
    </View>
  );
}
