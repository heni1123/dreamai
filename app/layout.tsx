// app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

export default function RootLayout() {
  useEffect(() => {
    // haptic au démarrage
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // local-only par défaut au premier lancement
    (async () => {
      const v = await AsyncStorage.getItem("LOCAL_ONLY");
      if (v == null) await AsyncStorage.setItem("LOCAL_ONLY", "1");
    })();

    // notifications locales: handler + permissions + canal Android
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });

    (async () => {
      // Sur simulateur iOS, pas de token push — mais les notifications locales fonctionnent.
      if (Device.isDevice) {
        const { status } = await Notifications.getPermissionsAsync();
        if (status !== "granted") {
          await Notifications.requestPermissionsAsync();
        }
      }
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("coach", {
          name: "Coach Reminders",
          importance: Notifications.AndroidImportance.DEFAULT,
          showBadge: false,
          sound: undefined,
        });
      }
    })();
  }, []);

  return (
    <>
      <StatusBar style="light" backgroundColor="#0B0B12" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0B0B12" },
          headerTintColor: "#fff",
          contentStyle: { backgroundColor: "#0F0F19" },
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        {/* Tabs = racine */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Analyze s’ouvre au-dessus */}
        <Stack.Screen name="analyze" options={{ title: "Analysis" }} />
      </Stack>
    </>
  );
}
