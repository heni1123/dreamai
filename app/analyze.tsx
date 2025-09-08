import React, { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { getDream, getAnalysis } from "@/lib/storage";
import AnalysisView from "./components/AnalysisView";

export default function AnalyzeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [payload, setPayload] = useState<any>(null);

  useEffect(() => {
    (async () => {
      if (!id) return;
      const dream = await getDream(id);
      const analysis = await getAnalysis(id);
      setPayload({ dream, analysis });
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <ActivityIndicator style={{ marginTop: 32 }} color="#6E61FF" />;

  if (!payload?.dream) {
    return <Text style={{ color: "#fff", padding: 16 }}>Dream not found.</Text>;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: "#fff", fontSize: 18, opacity: 0.8, marginBottom: 8 }}>
        {new Date(payload.dream.createdAt).toLocaleString()}
      </Text>
      <Text style={{ color: "#fff", fontSize: 20, fontWeight: "700", marginBottom: 12 }}>
        Dream
      </Text>
      <Text style={{ color: "#EDEDF7", lineHeight: 22 }}>{payload.dream.text}</Text>

      <AnalysisView analysis={payload.analysis} />
    </ScrollView>
  );
}
