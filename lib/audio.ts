// lib/audio.ts
import { Audio } from "expo-av";

let recording: Audio.Recording | null = null;

export async function startRecording() {
  const perm = await Audio.requestPermissionsAsync();
  if (!perm.granted) throw new Error("Mic permission denied");

  // Eviter chevauchements
  if (recording) { try { await recording.stopAndUnloadAsync(); } catch {} recording = null; }

  const rec = new Audio.Recording();
  await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
  await rec.startAsync();
  recording = rec;
}

export async function stopRecording(): Promise<string> {
  if (!recording) throw new Error("No active recording");
  await recording.stopAndUnloadAsync();
  const uri = recording.getURI();
  recording = null;
  if (!uri) throw new Error("No audio URI");
  return uri;
}

// Backward-compat simple "record once" (10s)
export async function recordOnce(): Promise<string> {
  await startRecording();
  await new Promise(r => setTimeout(r, 10000));
  return stopRecording();
}

export function isRecording(): boolean {
  return !!recording;
}
