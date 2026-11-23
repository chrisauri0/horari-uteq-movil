import { BorderRadius, FontSizes, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getScheduleTone, type ScheduleTone } from "./ScheduleCard";
import { DAY_NAMES, hourRange, type ClassSpan } from "./scheduleUtils";

export interface ClassDetailSheetProps {
  item: ClassSpan | null;
  onClose: () => void;
  tone?: ScheduleTone;
  profLabel?: string;
  roomLabel?: string;
  showGroup?: boolean;
}

const Row = ({ label, value }: { label: string; value: string }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderTopColor: colors.border }]}>
      <Text style={[styles.rowLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.rowValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
};

/** Hoja inferior con el detalle de una clase (materia, profesor, salón, horario). */
export const ClassDetailSheet: React.FC<ClassDetailSheetProps> = ({
  item,
  onClose,
  tone = "auto",
  profLabel = "Profesor",
  roomLabel = "Salón",
  showGroup = false,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const t = getScheduleTone(item?.subj ?? "", tone, isDark);

  return (
    <Modal
      visible={!!item}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityLabel="Cerrar detalle"
      />
      {item ? (
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: Math.max(insets.bottom, 12) + Spacing.md,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.titleRow}>
            <View style={[styles.bar, { backgroundColor: t.bar }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                {item.subj}
              </Text>
              <View style={styles.chips}>
                <View
                  style={[
                    styles.chip,
                    { backgroundColor: t.bg, borderColor: t.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: colors.text }]}>
                    {DAY_NAMES[item.day] ?? item.day}
                  </Text>
                </View>
                <View
                  style={[
                    styles.chip,
                    { backgroundColor: t.bg, borderColor: t.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: colors.text }]}>
                    {hourRange(item)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.rows}>
            <Row label={profLabel} value={item.prof} />
            <Row label={roomLabel} value={item.room} />
            {showGroup && item.group ? (
              <Row label="Grupo" value={item.group} />
            ) : null}
          </View>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.closeBtn,
              {
                backgroundColor: colors.surfaceMuted,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={[styles.closeText, { color: colors.text }]}>
              Cerrar
            </Text>
          </Pressable>
        </View>
      ) : null}
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(2, 6, 23, 0.5)",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: Spacing.md,
  },
  titleRow: { flexDirection: "row", gap: Spacing.md, alignItems: "stretch" },
  bar: { width: 5, borderRadius: 3 },
  title: { fontSize: FontSizes.xl, fontWeight: "800", lineHeight: 26 },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  chipText: { fontSize: FontSizes.xs, fontWeight: "700" },
  rows: { marginTop: Spacing.lg },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { fontSize: FontSizes.sm, fontWeight: "600" },
  rowValue: {
    flex: 1,
    textAlign: "right",
    fontSize: FontSizes.base,
    fontWeight: "700",
  },
  closeBtn: {
    marginTop: Spacing.sm,
    minHeight: 48,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { fontSize: FontSizes.base, fontWeight: "700" },
});
