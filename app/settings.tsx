// app/settings.tsx
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, Alert, ScrollView, Switch } from "react-native";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { seedDemoData, clearAll } from "@/lib/demo";

const LOCAL_ONLY_KEY = "LOCAL_ONLY";

export default function Settings() {
  const [apiKey, setApiKey] = useState("");
  const [localOnly, setLocalOnly] = useState(true);
  const [devOpen, setDevOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const v = await AsyncStorage.getItem(LOCAL_ONLY_KEY);
      setLocalOnly(v !== "0"); // défaut: local-only = true
    })();
  }, []);

  const saveKey = async () => {
    await SecureStore.setItemAsync("OPENAI_API_KEY", apiKey.trim());
    Alert.alert("Saved", "API key saved locally (device).");
  };

  const toggleLocal = async () => {
    const next = !localOnly;
    setLocalOnly(next);
    await AsyncStorage.setItem(LOCAL_ONLY_KEY, next ? "1" : "0");
    Alert.alert("Mode", next ? "Local-only enabled" : "Hybrid (OpenAI) enabled");
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {/* Long-press pour ouvrir le Dev Panel */}
      <Pressable onLongPress={() => setDevOpen(!devOpen)}>
        <Text style={{ color: "#fff", fontSize: 20, fontWeight: "700" }}>
          Analysis Settings
        </Text>
      </Pressable>

      {/* Local-only switch */}
      <View style={{
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        backgroundColor: "#131322", padding: 12, borderRadius: 10
      }}>
        <Text style={{ color: "#C3C3D9" }}>Local-only (no network)</Text>
        <Switch value={localOnly} onValueChange={toggleLocal} />
      </View>

      {/* API key (facultatif) */}
      <View style={{ backgroundColor: "#131322", padding: 12, borderRadius: 10 }}>
        <Text style={{ color: "#C3C3D9" }}>OpenAI API Key (optional)</Text>
        <TextInput
          secureTextEntry
          placeholder="sk-..."
          placeholderTextColor="#7A7A8C"
          value={apiKey}
          onChangeText={setApiKey}
          style={{ color: "#fff", paddingVertical: 8 }}
        />
        <Pressable
          onPress={saveKey}
          style={{ backgroundColor: "#6E61FF", padding: 10, borderRadius: 8, marginTop: 8 }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>Save key</Text>
        </Pressable>
        <Text style={{ color: "#8F90A6", marginTop: 6 }}>
          Keep Local-only ON to test without any network/API.
        </Text>
      </View>

      {/* Dev Panel (seed / clear) */}
      {devOpen && (
        <View style={{ gap: 10, marginTop: 8 }}>
          <Text style={{ color: "#C3C3D9", fontWeight: "700" }}>Developer Panel</Text>

          <Pressable
            onPress={async () => { await seedDemoData(); Alert.alert("Seeded", "Demo dreams + analyses added."); }}
            style={{ backgroundColor: "#1E1E2F", padding: 12, borderRadius: 10 }}
          >
            <Text style={{ color: "#fff" }}>➕ Seed demo dreams</Text>
          </Pressable>

          <Pressable
            onPress={async () => { await clearAll(); Alert.alert("Cleared", "Local storage cleared."); }}
            style={{ backgroundColor: "#2A2238", padding: 12, borderRadius: 10 }}
          >
            <Text style={{ color: "#fff" }}>🧹 Clear all data</Text>
          </Pressable>

          <Text style={{ color: "#8F90A6" }}>
            Astuce: long-press sur “Analysis Settings” pour afficher/masquer ce panneau.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
