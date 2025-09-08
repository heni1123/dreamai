import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Alert, ScrollView } from "react-native";
import { saveDream } from "@/lib/storage";
import { analyzeDream } from "@/lib/analyze";
import MicButton from "@/app/components/MicButton";
import { localReasoning } from "@/lib/nlp";

export default function Home() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onAnalyze = async () => {
    if (!text.trim()) return Alert.alert("Empty", "Please describe your dream.");
    setLoading(true);
    try {
      // tags auto (local) avant sauvegarde
      const local = localReasoning(text.trim());
      const dream = await saveDream({
        id: String(Date.now()),
        text: text.trim(),
        createdAt: Date.now(),
        tags: local.keywords ?? [],
        lang: "auto"
      });
      await analyzeDream(dream);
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
          minHeight: 160, borderRadius: 12, padding: 12, color: "#fff", backgroundColor: "#131322",
        }}
        multiline
        value={text}
        onChangeText={setText}
      />

      <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
        {/* 🎙 Hold-to-record */}
        <MicButton
          mode="hold"
          onRecorded={(uri) => {
            Alert.alert("Recorded", `Audio saved: ${uri}`);
            // TODO: transcription (backend whisper) puis setText(transcript)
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
      </View>

      <View style={{ flexDirection: "row", gap: 16, marginTop: 24 }}>
        <Link href="/history"><Text style={{ color: "#C3C3D9" }}>History</Text></Link>
        <Link href="/settings"><Text style={{ color: "#C3C3D9" }}>Settings</Text></Link>
      </View>
    </ScrollView>
  );
}
