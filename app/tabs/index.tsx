// app/(tabs)/index.tsx
import React, { useEffect, useState } from "react";
import { ScrollView, View, Text, TextInput, Pressable, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import MicButton from "@/app/components/MicButton";
import { saveDream } from "@/lib/storage";
import { analyzeDream } from "@/lib/analyze";
import { localReasoning } from "@/lib/nlp";

export default function Home() {
  const router = useRouter();
  const { preset } = useLocalSearchParams<{ preset?: string }>();

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  // Si on vient de l’onglet Explore, on pré-remplit
  useEffect(() => {
    if (typeof preset === "string" && preset.length) setText(preset);
  }, [preset]);

  const onAnalyze = async () => {
    if (!text.trim()) return Alert.alert("Empty", "Please describe your dream.");
    setLoading(true);
    try {
      // tags auto (mots-clés) avant sauvegarde
      const local = localReasoning(text.trim());
      const dream = await saveDream({
        id: String(Date.now()),
        text: text.trim(),
        createdAt: Date.now(),
        tags: local.keywords ?? [],
        lang: "auto"
      });

      await analyzeDream(dream);

      // ✅ ta navigation (inchangée)
      router.push({ pathname: "/analyze", params: { id: dream.id } });
    } catch (e: any) {
      Alert.alert("Analyze failed", String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "#fff", fontSize: 24, fontWeight: "700", marginBottom: 12 }}>
        Describe your dream
      </Text>

      <TextInput
        placeholder="Last night I saw water flowing in a dark city..."
        placeholderTextColor="#7A7A8C"
        style={{
          minHeight: 160,
          borderRadius: 12,
          padding: 12,
          color: "#fff",
          backgroundColor: "#131322",
        }}
        multiline
        value={text}
        onChangeText={setText}
      />

      <View style={{ flexDirection: "row", marginTop: 12, gap: 8, flexWrap: "wrap" }}>
        {/* 🎙 Hold-to-record */}
        <MicButton
          mode="hold"
          onRecorded={(uri) => {
            Alert.alert("Recorded", `Audio saved: ${uri}`);
            // TODO: plus tard → transcrire puis setText(transcript)
          }}
        />

        <Pressable
          disabled={loading}
          onPress={onAnalyze}
          style={{ backgroundColor: loading ? "#36364A" : "#6E61FF", padding: 12, borderRadius: 10 }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            {loading ? "Analyzing…" : "Analyze"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            const demo = "I was late to an exam and felt stressed while corridors kept looping.";
            setText(demo);
          }}
          style={{ backgroundColor: "#1C1C2A", padding: 12, borderRadius: 10 }}
        >
          <Text style={{ color: "#fff" }}>Use example</Text>
        </Pressable>
      </View>

      <Text style={{ color: "#8F90A6", marginTop: 16 }}>
        Tip: In Explore tab, tap an example to prefill this input automatically.
      </Text>
    </ScrollView>
  );
}
