import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router/react-navigation";
import { Stack, useRootNavigationState, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { useTheme } from "@/hooks/use-theme";
import { hasSession, onSessionExpired } from "@/services/session";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const navState = useRootNavigationState();
  const seg0 = segments[0] as string | undefined;

  // Puerta de sesión: sin token solo se puede estar en el login; con token, no.
  useEffect(() => {
    if (!navState?.key) return;
    let cancelled = false;
    (async () => {
      const ok = await hasSession();
      if (cancelled) return;
      const enLogin = seg0 === "login-register";
      if (!ok && !enLogin) router.replace("/login-register");
      else if (ok && enLogin) router.replace("/");
    })();
    return () => {
      cancelled = true;
    };
  }, [seg0, navState?.key, router]);

  // Token vencido (401 desde cualquier pantalla) → al login.
  useEffect(
    () => onSessionExpired(() => router.replace("/login-register")),
    [router],
  );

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
