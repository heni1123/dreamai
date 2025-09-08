import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, TextInput, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import ProgressBar from "@/app/components/ProgressBar";
import CalendarMini from "@/app/components/CalendarMini";
import {
  getCoachState, markRealityCheck, scheduleDailyReminders,
  cancelReminders, setDailyTarget, setHoursPreset
} from "@/lib/coach";

const PRESETS = [
  { label: "3×/day (9,14,20)", hours: [9, 14, 20] },
  { label: "Light 2× (10,18)", hours: [10, 18] },
  { label: "Focus 4× (8,12,16,20)", hours: [8, 12, 16, 20] },
];

export default function Coach() {
  const [streak, setStreak] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [dailyTarget, setTargetState] = useState(3);
  const [log, setLog] = useState<Record<string, number>>({});
  const [hoursInput, setHoursInput] = useState("9,14,20");

  const refresh = async () => {
    const s = await getCoachState();
    setStreak(s.streak);
    setTodayCount(s.todayCount);
    setTargetState(s.dailyTarget);
    setLog(s.log || {});
    setHoursInput(s.hoursPreset);
  };

  useEffect(() => { refresh(); }, []);

  const onCheck = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const res = await markRealityCheck();
    setStreak(res.streak);
    setTodayCount(res.todayCount);
    setLog(res.log);
  };

  const onSchedulePreset = async (hours: number[]) => {
    await scheduleDailyReminders(hours);
    await setDailyTarget(hours.length);
    await setHoursPreset(hours.join(","));
    await refresh();
    Alert.alert("Scheduled", `Daily reminders set at ${hours.join(",")}h`);
  };

  const parseHours = (txt: string) => {
    const nums = txt.split(",").map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n>=0 && n<=23);
    return Array.from(new Set(nums)).sort((a,b)=>a-b);
  };

  const onScheduleCustom = async () => {
    const hours = parseHours(hoursInput);
    if (!hours.length) return Alert.alert("Invalid", "Enter hours like: 9,14,20");
    await scheduleDailyReminders(hours);
    await setDailyTarget(hours.length);
    await setHoursPreset(hours.join(","));
    await refresh();
    Alert.alert("Scheduled", `Custom reminders at ${hours.join(",")}h`);
  };

  const onCancel = async () => {
    await cancelReminders();
    Alert.alert("Canceled", "All reminders canceled.");
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      {/* Bloc streak + progress */}
      <View style={{ backgroundColor: "#151528", borderRadius: 12, padding: 16, gap: 8 }}>
        <Text style={{ color: "#C3C3D9" }}>Lucid Dream Coach</Text>
        <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800" }}>
          Streak: {streak} day{streak === 1 ? "" : "s"}
        </Text>
        <Text style={{ color: "#9EA0C6" }}>
          Today: {todayCount}/{dailyTarget} reality checks
        </Text>
        <ProgressBar value={todayCount} max={dailyTarget} />
        <Pressable
          onPress={onCheck}
          style={{ backgroundColor: "#6E61FF", paddingVertical: 14, borderRadius: 10, marginTop: 8, alignItems: "center" }}
        >
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>✓ Reality check done</Text>
        </Pressable>
      </View>

      {/* Calendrier 28 jours */}
      <View style={{ backgroundColor: "#151528", borderRadius: 12, padding: 16, gap: 10 }}>
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>Last 28 days</Text>
        <CalendarMini data={log} />
        <Text style={{ color: "#8F90A6" }}>
          Dark = no checks, light→bright = more checks that day.
        </Text>
      </View>

      {/* Rappels (presets + custom) */}
      <View style={{ backgroundColor: "#151528", borderRadius: 12, padding: 16, gap: 10 }}>
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>Schedule reminders</Text>
        {PRESETS.map((p, i) => (
          <Pressable
            key={i}
            onPress={() => onSchedulePreset(p.hours)}
            style={{ backgroundColor: "#1E1E2F", padding: 12, borderRadius: 10 }}
          >
            <Text style={{ color: "#EDEDF7" }}>{p.label}</Text>
          </Pressable>
        ))}

        <View style={{ gap: 8, marginTop: 6 }}>
          <Text style={{ color: "#C3C3D9" }}>Custom hours (comma separated):</Text>
          <TextInput
            value={hoursInput}
            onChangeText={setHoursInput}
            placeholder="e.g. 9,14,20"
            placeholderTextColor="#7A7A8C"
            style={{ backgroundColor: "#1E1E2F", borderRadius: 10, color: "#fff", padding: 10 }}
          />
          <Pressable
            onPress={onScheduleCustom}
            style={{ backgroundColor: "#35345A", padding: 10, borderRadius: 10, alignItems: "center" }}
          >
            <Text style={{ color: "#fff", fontWeight: "700" }}>Set custom schedule</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onCancel}
          style={{ backgroundColor: "#2A2238", padding: 12, borderRadius: 10, marginTop: 6 }}
        >
          <Text style={{ color: "#fff" }}>🛑 Cancel all reminders</Text>
        </Pressable>

        <Text style={{ color: "#8F90A6", marginTop: 6 }}>
          Tip: When a reminder fires, do a quick reality check: count fingers, read a sentence twice, look at a clock.
        </Text>
      </View>
    </ScrollView>
  );
}
