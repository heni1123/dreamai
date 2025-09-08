import React from "react";
import { View } from "react-native";

export default function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <View style={{ height: 10, borderRadius: 999, backgroundColor: "#2A2B41", overflow: "hidden" }}>
      <View style={{ width: `${pct * 100}%`, height: "100%", backgroundColor: "#6E61FF" }} />
    </View>
  );
}
