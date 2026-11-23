import { BorderRadius, FontSizes } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

export type ScheduleTone = "auto" | "blue" | "teal";

export interface ScheduleCardProps {
  subject: string;
  professor: string;
  room: string;
  group?: string;
  style?: ViewStyle;
  variant?: "default" | "empty";
  /** 'auto' asigna un tono estable según la materia para escanear el horario más rápido. */
  tone?: ScheduleTone;
}

// Tonos armónicos (misma saturación/luminosidad, distinto matiz) para distinguir materias.
const TONES = [
  {
    light: { bg: "#EFF6FF", bar: "#2563EB", border: "#BFDBFE" },
    dark: { bg: "#16284A", bar: "#7DB3FF", border: "#27427A" },
  },
  {
    light: { bg: "#F0FDFA", bar: "#0D9488", border: "#99F6E4" },
    dark: { bg: "#0F2E2C", bar: "#5EEAD4", border: "#1F5C57" },
  },
  {
    light: { bg: "#EEF2FF", bar: "#4F46E5", border: "#C7D2FE" },
    dark: { bg: "#1D2147", bar: "#A5B4FC", border: "#343B7A" },
  },
  {
    light: { bg: "#F0F9FF", bar: "#0284C7", border: "#BAE6FD" },
    dark: { bg: "#0F2A40", bar: "#7DD3FC", border: "#1D4F73" },
  },
  {
    light: { bg: "#FFF7ED", bar: "#EA580C", border: "#FED7AA" },
    dark: { bg: "#3A2312", bar: "#FB923C", border: "#6B3F1F" },
  },
];

export function getScheduleTone(
  subject: string,
  tone: ScheduleTone,
  isDark: boolean,
) {
  const idx =
    tone === "teal" ? 1 : tone === "blue" ? 0 : hash(subject) % TONES.length;
  return TONES[idx][isDark ? "dark" : "light"];
}

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export const ScheduleCard: React.FC<ScheduleCardProps> = ({
  subject,
  professor,
  room,
  group,
  style,
  variant = "default",
  tone = "auto",
}) => {
  const { colors, isDark } = useTheme();

  if (variant === "empty") {
    return <View style={[styles.emptyCell, style]} />;
  }

  const idx =
    tone === "teal" ? 1 : tone === "blue" ? 0 : hash(subject) % TONES.length;
  const t = TONES[idx][isDark ? "dark" : "light"];

  return (
    <View
      accessible
      accessibilityLabel={`${subject}. ${professor}. Salón ${room}`}
      style={[
        styles.card,
        { backgroundColor: t.bg, borderColor: t.border },
        style,
      ]}
    >
      <View style={[styles.bar, { backgroundColor: t.bar }]} />
      <View style={styles.body}>
        {group ? (
          <Text style={[styles.groupText, { color: t.bar }]} numberOfLines={1}>
            {group}
          </Text>
        ) : null}
        <Text
          style={[styles.subjectText, { color: colors.text }]}
          numberOfLines={2}
        >
          {subject}
        </Text>
        <Text
          style={[styles.professorText, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {professor}
        </Text>
        <Text
          style={[styles.roomText, { color: colors.textMuted }]}
          numberOfLines={1}
        >
          {room}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 70,
    maxHeight: 90,
  },
  bar: {
    width: 4,
  },
  body: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    justifyContent: "center",
  },
  emptyCell: {
    flex: 1,
    width: "100%",
    backgroundColor: "transparent",
  },
  groupText: {
    fontSize: FontSizes.xs,
    fontWeight: "700",
  },
  subjectText: {
    fontSize: FontSizes.sm,
    fontWeight: "700",
    lineHeight: 16,
  },
  professorText: {
    fontSize: FontSizes.xs,
    marginTop: 1,
  },
  roomText: {
    fontSize: FontSizes.xs - 1,
    marginTop: 1,
    fontWeight: "600",
  },
});
