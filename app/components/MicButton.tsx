// app/components/MicButton.tsx
import React, { useState } from "react";
import { Pressable, Text, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";
import { recordOnce, startRecording, stopRecording, isRecording } from "@/lib/audio";

type Props = {
  onRecorded?: (uri: string) => void;
  mode?: "tap" | "hold"; // default tap
};

export default function MicButton({ onRecorded, mode = "tap" }: Props) {
  const [loading, setLoading] = useState(false);
  const [holdRec, setHoldRec] = useState(false);

  // TAP MODE (enregistre ~10s)
  const handleTap = async () => {
    if (loading) return;
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const uri = await recordOnce();
      onRecorded?.(uri);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  // HOLD MODE (pressIn → start, pressOut → stop)
  const handlePressIn = async () => {
    if (mode !== "hold" || holdRec) return;
    setHoldRec(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try { await startRecording(); } catch (e) { setHoldRec(false); console.warn(e); }
  };

  const handlePressOut = async () => {
    if (mode !== "hold" || !holdRec) return;
    setHoldRec(false);
    try {
      const uri = await stopRecording();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onRecorded?.(uri);
    } catch (e) {
      console.warn(e);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const baseStyle = {
    backgroundColor: holdRec || loading ? "#4C46C9" : "#6E61FF",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 50,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    minWidth: 140,
  };

  return (
    <Pressable
      onPress={mode === "tap" ? handleTap : undefined}
      onPressIn={mode === "hold" ? handlePressIn : undefined}
      onPressOut={mode === "hold" ? handlePressOut : undefined}
      style={baseStyle}
    >
      {mode === "hold" ? (
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
          {holdRec ? "● Recording…" : "🎙 Hold to record"}
        </Text>
      ) : loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>🎙 Tap to record</Text>
      )}
    </Pressable>
  );
}
