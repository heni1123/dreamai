import React, { useEffect, useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable } from "react-native";
import { listDreams } from "@/lib/storage";
import DreamCard from "./components/DreamCard";

export default function History() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    (async () => setItems(await listDreams()))();
  }, []);

  const filtered = items.filter(d =>
    d.text.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <TextInput
        placeholder="Search in your dreams…"
        placeholderTextColor="#7A7A8C"
        value={q}
        onChangeText={setQ}
        style={{ backgroundColor: "#131322", borderRadius: 10, color: "#fff", padding: 12 }}
      />
      {filtered.map((d) => (
        <DreamCard key={d.id} dream={d} />
      ))}
      {filtered.length === 0 && (
        <Text style={{ color: "#8F90A6", textAlign: "center", marginTop: 32 }}>
          No results.
        </Text>
      )}
    </ScrollView>
  );
}
