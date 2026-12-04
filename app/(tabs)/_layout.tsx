import { Tabs, usePathname } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Shadows } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  // "Más" se ve activa también dentro de TDIS y Justificantes.
  const moreActive = ["/mas", "/tedis", "/justificantes", "/perfil"].includes(pathname);
  const bottom = Math.max(insets.bottom, Platform.OS === "android" ? 8 : 4);

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        tabBarActiveTintColor: colors.tabIconSelected,
        tabBarInactiveTintColor: colors.tabIconDefault,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: isDark ? 1 : 0,
          height: 58 + bottom,
          paddingBottom: bottom,
          paddingTop: 8,
          ...(isDark ? {} : Shadows.lg),
        },
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: "700",
          marginTop: 2,
        },
        tabBarItemStyle: { paddingHorizontal: 0 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Horarios",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="calendar.circle.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="BlogScreen"
        options={{
          title: "Blog",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="newspaper.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="ScheduleByProfScreen"
        options={{
          title: "Profesores",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="person.2.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="PsicologosScreen"
        options={{
          title: "Psicólogos",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="person.wave.2.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="mas"
        options={{
          title: "Más",
          tabBarInactiveTintColor: moreActive
            ? colors.tabIconSelected
            : colors.tabIconDefault,
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="ellipsis.circle.fill" color={color} />
          ),
        }}
      />
      {/* Pantallas accesibles desde "Más": no ocupan lugar en la barra. */}
      <Tabs.Screen name="tedis" options={{ href: null }} />
      <Tabs.Screen name="justificantes" options={{ href: null }} />
      <Tabs.Screen name="perfil" options={{ href: null }} />
    </Tabs>
  );
}
