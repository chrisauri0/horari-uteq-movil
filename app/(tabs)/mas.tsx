import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Card } from "@/components/ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, FontSizes, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Item = {
  title: string;
  subtitle: string;
  icon: "star.circle.fill" | "doc.text.fill" | "person.crop.circle.fill";
  href: Href;
};

const ITEMS: Item[] = [
  {
    title: "TDIS",
    subtitle:
      "Actividades de Desarrollo Integral: catálogo, inscripción y solicitudes.",
    icon: "star.circle.fill",
    href: "/tedis" as Href,
  },
  {
    title: "Justificantes",
    subtitle: "Sube tus justificantes y consulta su estado.",
    icon: "doc.text.fill",
    href: "/justificantes" as Href,
  },
  {
    title: "Perfil",
    subtitle: "Tu cuenta, caché y cerrar sesión.",
    icon: "person.crop.circle.fill",
    href: "/perfil" as Href,
  },
];

export default function MoreScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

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
        <ThemedText style={styles.headerTitle}>Más</ThemedText>
        <ThemedText style={styles.headerSub}>Trámites y actividades</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {ITEMS.map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            onPress={() => router.push(item.href)}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <Card variant="default" style={styles.row}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <IconSymbol size={26} name={item.icon} color={colors.primary} />
              </View>
              <View style={styles.texts}>
                <ThemedText style={styles.title}>{item.title}</ThemedText>
                <ThemedText
                  style={[styles.subtitle, { color: colors.textSecondary }]}
                >
                  {item.subtitle}
                </ThemedText>
              </View>
              <IconSymbol
                size={22}
                name="chevron.right"
                color={colors.textMuted}
              />
            </Card>
          </Pressable>
        ))}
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
  row: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { flex: 1 },
  title: { fontSize: FontSizes.lg, fontWeight: "800", lineHeight: 24 },
  subtitle: { fontSize: FontSizes.sm, lineHeight: 19, marginTop: 2 },
});
