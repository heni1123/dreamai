import { Tabs } from "expo-router";
import { useEffect } from "react";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { Feather } from "@expo/vector-icons";

function TabIcon({ name, focused }: { name: React.ComponentProps<typeof Feather>["name"]; focused: boolean }) {
  return <Feather name={name} size={22} color={focused ? "#FFFFFF" : "#B9BBD1"} />;
}

export default function TabsLayout() {
  // haptics doux au changement d’onglet
  useEffect(() => {
    const sub = Tabs.addListener?.("tabPress", () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    });
    return () => { (sub as any)?.remove?.(); };
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#0B0B12" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
        tabBarStyle: {
          backgroundColor: "#0B0B12",
          borderTopColor: "rgba(255,255,255,0.06)",
          height: Platform.OS === "android" ? 62 : 70,
          paddingBottom: Platform.OS === "android" ? 8 : 14,
          paddingTop: 8,
        },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#B9BBD1",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarLabel: "Home",
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarLabel: "History",
          tabBarIcon: ({ focused }) => <TabIcon name="clock" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarLabel: "Settings",
          tabBarIcon: ({ focused }) => <TabIcon name="settings" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarLabel: "Explore",
          tabBarIcon: ({ focused }) => <TabIcon name="compass" focused={focused} />,
        }}
      />
      </Tabs>
  );
}
