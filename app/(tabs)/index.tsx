import type { ThemeColors } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { DEV_CONFIG } from "@/constants/devConfig";
import { scheduleClassNotifications } from "@/utils/scheduleNotifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  Card,
  ScheduleTable,
  SegmentedControl,
  TodayList,
} from "@/components/ui";
import { toTitleCase } from "@/components/ui/scheduleUtils";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import api from "@/services/api";

import {
  BorderRadius,
  Colors,
  FontSizes,
  Spacing,
  UTEQColors,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useRouter } from "expo-router";

// Carga condicional de expo-notifications (no disponible en Expo Go SDK 53+)
let Notifications: any = null;
let BackgroundFetch: any = null;
let NOTIFY_CLASSES_TASK: string | null = null;

// if (!DEV_CONFIG.SKIP_BACKGROUND_NOTIFICATIONS) {
//   try {
//     Notifications = require("expo-notifications");
//     BackgroundFetch = require("expo-background-fetch");
//     NOTIFY_CLASSES_TASK =
//       require("@/background/notify-task").NOTIFY_CLASSES_TASK;
//   } catch (e) {
//     console.log(
//       "[DEV] Background features not available in Expo Go - that's OK!",
//     );
//   }
// } else {
//   console.log("[DEV] ✓ Background notifications disabled by DEV_CONFIG");
// }

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [horarios, setHorarios] = useState<any[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [mode, setMode] = useState<"hoy" | "semana">("hoy");
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const pickerTextColor = colors.text;
  const pickerBackgroundColor = colors.surface;

  useEffect(() => {
    const registerBgTask = async () => {
      // Las notificaciones solo se registran si están disponibles
      if (!Notifications || !BackgroundFetch || !NOTIFY_CLASSES_TASK) {
        if (DEV_CONFIG.SKIP_BACKGROUND_NOTIFICATIONS) {
          console.log(
            "[DEV] ✓ Background notifications disabled by DEV_CONFIG.SKIP_BACKGROUND_NOTIFICATIONS",
          );
        } else {
          console.log(
            "[DEV] Background notifications not available - normal in Expo Go, but will work in production!",
          );
        }
        return;
      }

      try {
        await Notifications.requestPermissionsAsync();

        try {
          await BackgroundFetch.registerTaskAsync(NOTIFY_CLASSES_TASK, {
            minimumInterval: 60 * 5, // cada 5 minutos revisa
            stopOnTerminate: false,
            startOnBoot: true,
          });
          console.log("✅ Background task registered successfully");
        } catch (err) {
          console.log("Error registering background task:", err);
        }
      } catch (err) {
        console.log("[DEV] Background setup skipped:", err);
      }
    };

    registerBgTask();
  }, []);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const storedUser = await AsyncStorage.getItem("user");
      const storedProfesores = await AsyncStorage.getItem("profesores");

      if (storedUser) setUser(JSON.parse(storedUser));

      // Muestra primero lo guardado para que la app no se sienta vacía sin conexión.
      const cached = await AsyncStorage.getItem("horarios");
      if (cached) setHorarios(JSON.parse(cached));

      const schedulesRes = await api.get("/scheduler");
      // El backend devuelve un arreglo de filas { id, nombregrupo, data }.
      const raw = schedulesRes.data;
      const parsed = Array.isArray(raw) ? raw : (raw?.schedules ?? []);
      await AsyncStorage.setItem("horarios", JSON.stringify(parsed));
      setHorarios(parsed);

      await scheduleClassNotifications(parsed);

      if (!storedProfesores) {
        const profesoresRes = await api.get("/profesores/movil");
        await AsyncStorage.setItem(
          "profesores",
          JSON.stringify(profesoresRes.data),
        );
      }
    } catch (err) {
      console.log("Error cargando horarios:", err);
      setError("No pudimos actualizar tus horarios. Revisa tu conexión.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Recuerda el último grupo elegido para no seleccionarlo cada vez.
    AsyncStorage.getItem("selectedGroup").then((g) => {
      if (g) setSelectedGroup(g);
    });
    AsyncStorage.getItem("scheduleMode").then((m) => {
      if (m === "hoy" || m === "semana") setMode(m);
    });
  }, [loadData]);

  const handleMode = (m: "hoy" | "semana") => {
    setMode(m);
    AsyncStorage.setItem("scheduleMode", m).catch(() => {});
  };

  const handleSelectGroup = (id: string) => {
    setSelectedGroup(id);
    AsyncStorage.setItem("selectedGroup", id).catch(() => {});
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText style={styles.loadingText}>Cargando...</ThemedText>
      </ThemedView>
    );
  }

  const selectedHorario = horarios.find((h) => h.id === selectedGroup);
  const rawName =
    user?.full_name || user?.fullName || user?.email || "Estudiante";
  const displayName = rawName.includes("@") ? rawName : toTitleCase(rawName);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <ThemedText style={styles.welcomeLabel}>Bienvenido,</ThemedText>
        <ThemedText style={styles.userName} numberOfLines={2}>
          {displayName}
        </ThemedText>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {error ? (
          <Pressable
            onPress={onRefresh}
            accessibilityRole="button"
            accessibilityLabel="Reintentar"
            style={[styles.errorBanner, styles.padded]}
          >
            <ThemedText style={styles.errorText}>{error}</ThemedText>
            <ThemedText style={styles.errorAction}>Reintentar</ThemedText>
          </Pressable>
        ) : null}

        {/* Selección de grupo */}
        <View style={[styles.padded, styles.section]}>
          <ThemedText style={styles.label}>Tu grupo</ThemedText>
          <Card variant="outlined" padding="none" style={styles.pickerCard}>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedGroup}
                onValueChange={(itemValue: string) =>
                  handleSelectGroup(itemValue)
                }
                style={[
                  styles.picker,
                  {
                    color: pickerTextColor,
                    backgroundColor: pickerBackgroundColor,
                  },
                ]}
                itemStyle={{
                  color: pickerTextColor,
                  fontSize: FontSizes.base,
                }}
                dropdownIconColor={colors.primary}
                mode="dropdown"
              >
                <Picker.Item
                  label="Selecciona un grupo..."
                  value=""
                  color={colors.textSecondary}
                />
                {horarios.map((horario) => (
                  <Picker.Item
                    key={horario.id}
                    label={horario.nombregrupo}
                    value={horario.id}
                    color={colors.text}
                  />
                ))}
              </Picker>
            </View>
          </Card>
        </View>

        {selectedGroup && selectedHorario ? (
          <>
            <View style={[styles.padded, styles.section]}>
              <SegmentedControl
                options={[
                  { key: "hoy", label: "Hoy" },
                  { key: "semana", label: "Semana" },
                ]}
                value={mode}
                onChange={handleMode}
              />
            </View>

            {mode === "hoy" ? (
              <View style={styles.padded}>
                <TodayList data={selectedHorario.data || []} />
              </View>
            ) : (
              // Semana: ocupa todo el ancho de la pantalla, sin card.
              <ScheduleTable data={selectedHorario.data || []} flat />
            )}
          </>
        ) : (
          <View style={[styles.padded, styles.section]}>
            <View style={styles.emptyCard}>
              <ThemedText style={styles.emptyText}>
                Elige tu grupo para ver tus clases de hoy y de la semana.
              </ThemedText>
            </View>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const makeStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    loadingText: {
      marginTop: Spacing.md,
      fontSize: FontSizes.base,
      color: colors.textSecondary,
    },
    header: {
      backgroundColor: colors.headerBg,
      paddingBottom: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    welcomeLabel: {
      fontSize: FontSizes.xs,
      color: "rgba(255, 255, 255, 0.8)",
      marginBottom: 2,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 1.2,
    },
    userName: {
      fontSize: 24,
      lineHeight: 30,
      color: "#FFFFFF",
      fontWeight: "800",
      letterSpacing: -0.3,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingTop: Spacing.lg,
      paddingBottom: Spacing.xl,
    },
    padded: {
      paddingHorizontal: Spacing.lg,
    },
    section: {
      marginBottom: Spacing.md,
    },
    label: {
      fontSize: FontSizes.sm,
      fontWeight: "700",
      color: colors.textSecondary,
      marginBottom: Spacing.xs + 2,
      marginLeft: 2,
    },
    pickerCard: {
      borderRadius: BorderRadius.lg,
      overflow: Platform.OS === "ios" ? "visible" : "hidden",
    },
    pickerWrapper: {
      paddingHorizontal: Spacing.xs,
      minHeight: Platform.OS === "ios" ? 160 : 52,
      justifyContent: "center",
    },
    picker: {
      height: Platform.OS === "ios" ? 160 : 52,
    },
    errorBanner: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: Spacing.sm,
      backgroundColor: colors.warningSoft,
      borderColor: colors.warning,
      borderWidth: 1,
      borderRadius: BorderRadius.lg,
      paddingVertical: Spacing.sm + 2,
      marginHorizontal: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    errorText: {
      flex: 1,
      fontSize: FontSizes.sm,
      color: colors.text,
    },
    errorAction: {
      fontSize: FontSizes.sm,
      fontWeight: "700",
      color: colors.primary,
    },
    emptyCard: {
      padding: Spacing.xl,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.border,
      borderStyle: "dashed",
      borderRadius: BorderRadius.xl,
    },
    emptyText: {
      fontSize: FontSizes.base,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 24,
    },
  });
