import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui";
import { useTheme } from "@/hooks/use-theme";
import api, { api2 } from "@/services/api";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Google from "expo-auth-session/providers/google";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  StyleSheet,
  View,
} from "react-native";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { colors } = useTheme();
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: Platform.select({
      native:
        Platform.OS === "ios"
          ? "431935309556-d49s155tlbt0hkjdln3jgdva3aqdfm60.apps.googleusercontent.com"
          : "431935309556-6034554jmim4opcamkr4gpqsu0tvkjhh.apps.googleusercontent.com",
      web: "431935309556-nphlheucqg6qejceusr6obu7uch8v8bv.apps.googleusercontent.com",
    }),
    scopes: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/drive.file", // 👈 agregar esto
    ],
    extraParams: { hd: "uteq.edu.mx" }, // 🔐 SOLO UTEQ
  });

  useEffect(() => {
    const handleLogin = async () => {
      if (response?.type === "success") {
        const authentication = response.authentication;

        if (!authentication?.accessToken) {
          console.warn(
            "No authentication/accessToken returned from Google auth response.",
          );
          Alert.alert("Error", "No se recibió un token de acceso válido.");
          return;
        }

        // Guarda el accessToken para llamar Google Calendar API después
        await AsyncStorage.setItem(
          "googleAccessToken",
          authentication.accessToken,
        );

        // 👇 PERO al backend le mandas el idToken, no el accessToken
        if (!authentication.idToken) {
          console.log(
            "AUTH RESPONSE:",
            JSON.stringify(authentication, null, 2),
          );
          console.warn("No idToken returned from Google auth response.");
          Alert.alert("Error", "No se recibió el token de identidad.");
          return;
        }

        console.log("AUTH RESPONSE:", JSON.stringify(authentication, null, 2));

        fetchUserInfo(authentication.idToken);
      }
    };

    handleLogin();
  }, [response]);

  const fetchUserInfo = async (idToken: string) => {
    try {
      const res = await api.post("/users/auth/google", { idToken });

      if (!res.data.success) {
        Alert.alert("Error", res.data.error || "No se pudo iniciar sesión");
        return;
      }

      // Guarda TU JWT, no el accessToken de Google
      await AsyncStorage.setItem("access_token", res.data.token);
      await AsyncStorage.setItem("user", JSON.stringify(res.data.user));

      // 👇 Prefetch de horarios: separado en su propio try/catch.
      // Si falla, no debe bloquear el login ni mostrar un mensaje de error falso.
      try {
        const schedulesRes = await api.get("/scheduler"); // 👈 ruta corregida
        await AsyncStorage.setItem(
          "horarios",
          JSON.stringify(
            schedulesRes.data.schedules ?? schedulesRes.data ?? [],
          ),
        );
      } catch (prefetchErr) {
        console.log("No se pudo precargar horarios (no crítico):", prefetchErr);
        // No mostramos alert aquí — el login ya fue exitoso.
        // HomeScreen se encarga de reintentar la carga cuando monte.
      }

      Alert.alert("Bienvenido", res.data.user.full_name);
      router.push("/");
    } catch (err) {
      console.log("Error en login:", err);
      Alert.alert("Error", "No se pudo iniciar sesión.");
    }
  };

  const bypass = async () => {
    // Usuario de prueba local para entrar sin Google
    const localUser = {
      id: "bypass-local",
      email: "local@uteq.edu.mx",
      full_name: "Usuario Bypass",
      fullName: "Usuario Bypass",
      name: "Usuario Bypass",
    };

    console.log("[BYPASS] Iniciando bypass local...");
    await AsyncStorage.setItem("user", JSON.stringify(localUser));

    // Navega primero para no depender de red local
    router.replace("/");

    // Precarga en background sin bloquear navegación
    try {
      const schedulesRes = await api.get("/scheduler");
      const rawSchedules = schedulesRes.data;
      await AsyncStorage.setItem(
        "horarios",
        JSON.stringify(
          Array.isArray(rawSchedules) ? rawSchedules : (rawSchedules?.schedules ?? []),
        ),
      );
      console.log("[BYPASS] Horarios precargados");
    } catch (err) {
      console.log("[BYPASS] Error fetching schedules:", err);
    }

    try {
      const psicologosRes = await api2.get("/psicologos");
      const psicologosData = Array.isArray(psicologosRes.data)
        ? psicologosRes.data
        : (psicologosRes.data?.psicologos ?? []);
      await AsyncStorage.setItem("psicologos", JSON.stringify(psicologosData));
      console.log("[BYPASS] Psicologos precargados");
    } catch (err) {
      console.log("[BYPASS] Error fetching psicologos:", err);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoRing}>
          <Image
            source={require("@/assets/images/logo-horari-uteq.jpg")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <ThemedText type="title" style={styles.title}>
          Horari UTEQ
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          Consulta horarios, profesores y trámites de la universidad en un solo
          lugar.
        </ThemedText>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Continuar con Google"
          onPress={() => promptAsync()}
          variant="primary"
          size="large"
          fullWidth
          loading={!request}
          style={styles.googleButton}
        />
        <ThemedText style={[styles.hint, { color: colors.textMuted }]}>
          Usa tu cuenta institucional @uteq.edu.mx
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "space-between",
    paddingTop: 96,
    paddingBottom: 48,
  },
  hero: {
    alignItems: "center",
  },
  logoRing: {
    padding: 6,
    borderRadius: 44,
    backgroundColor: "rgba(59,130,246,0.12)",
    marginBottom: 28,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 38,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 320,
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
  },
  googleButton: {
    marginBottom: 12,
  },
  hint: {
    fontSize: 13,
    textAlign: "center",
  },
});
