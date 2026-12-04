import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Button, Card } from "@/components/ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { FontSizes, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  clearCache,
  clearSession,
  getStoredUser,
} from "@/services/session";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PerfilScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getStoredUser().then(setUser);
    }, []),
  );

  const nombre = user?.full_name || user?.fullName || user?.name || "Usuario";
  const correo = user?.email || "";

  const limpiarCache = () => {
    Alert.alert(
      "Borrar caché",
      "Se borran los horarios, profesores y psicólogos guardados. Tu sesión sigue abierta y se vuelven a descargar.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Borrar",
          onPress: async () => {
            await clearCache();
            Alert.alert("Listo", "Caché borrada. Se actualizará al volver a Horarios.");
          },
        },
      ],
    );
  };

  const cerrarSesion = () => {
    Alert.alert("Cerrar sesión", "¿Seguro que quieres salir?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        style: "destructive",
        onPress: async () => {
          setBusy(true);
          await clearSession();
          router.replace("/login-register");
        },
      },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.headerBg,
            paddingTop: insets.top + Spacing.md,
          },
        ]}
      >
        <ThemedText style={styles.headerTitle}>Perfil</ThemedText>
        <ThemedText style={styles.headerSub}>Tu cuenta y la app</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card variant="default" style={styles.userCard}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <IconSymbol
              size={36}
              name="person.crop.circle.fill"
              color={colors.primary}
            />
          </View>
          <View style={styles.userTexts}>
            <ThemedText style={styles.name} numberOfLines={2}>
              {nombre}
            </ThemedText>
            {!!correo && (
              <ThemedText
                style={[styles.email, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {correo}
              </ThemedText>
            )}
          </View>
        </Card>

        <Button
          title="Borrar caché"
          onPress={limpiarCache}
          variant="outline"
          size="large"
          fullWidth
        />
        <Button
          title="Cerrar sesión"
          onPress={cerrarSesion}
          variant="danger"
          size="large"
          fullWidth
          loading={busy}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTitle: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  headerSub: {
    fontSize: FontSizes.sm,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  content: { padding: Spacing.lg, gap: Spacing.md },
  userCard: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  userTexts: { flex: 1 },
  name: { fontSize: FontSizes.lg, fontWeight: "800", lineHeight: 24 },
  email: { fontSize: FontSizes.sm, marginTop: 2 },
});
