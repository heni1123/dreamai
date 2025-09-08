import React from "react";
import { View, Text } from "react-native";

export default function TagPills({ tags }: { tags: string[] }) {
  if (!tags?.length) return null;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {tags.map((t, i) => (
        <View key={i} style={{ backgroundColor: "#292A44", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 }}>
          <Text style={{ color: "#C9CAFF" }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}
