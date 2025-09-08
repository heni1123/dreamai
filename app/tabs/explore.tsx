import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";

const EXAMPLES = [
  "I was flying over a dark city beside the ocean. I felt both fear and freedom.",
  "I was late to an exam, running through endless corridors. People ignored me.",
  "I fell from a tall building but landed on calm water that turned into a river.",
  "Something chased me in a forest at night. I hid in an old wooden house.",
  "I missed flights and buses at an airport. Every direction felt wrong."
];

export default function Explore() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>Try an example</Text>
      <Text style={{ color: "#C3C3D9", marginBottom: 8 }}>
        Tap to prefill Home with an example dream.
      </Text>

      {EXAMPLES.map((ex, i) => (
        <Pressable
          key={i}
          onPress={() => router.push({ pathname: "/(tabs)/index", params: { preset: ex } })}
          style={{ backgroundColor: "#151528", borderRadius: 12, padding: 12 }}
        >
          <Text style={{ color: "#EDEDF7", lineHeight: 22 }}>{ex}</Text>
          <Text style={{ color: "#9CA0FF", marginTop: 6 }}>Use this</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
