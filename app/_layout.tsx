import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { useTheme } from "@/hooks/use-theme";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const { colors, isDark } = useTheme();

  // El tema de navegación usa la misma paleta que la app (fondo, tarjetas, bordes, acento).
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack
        screenOptions={{ contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen
          name="login-register"
          options={{ headerShown: false, title: "Login or Register" }}
        />
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, title: "Tabs" }}
        />
      </Stack>
      <StatusBar style={isDark ? "light" : "auto"} />
    </ThemeProvider>
  );
}
