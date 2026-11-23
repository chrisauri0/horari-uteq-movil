import { BorderRadius, FontSizes } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ClassDetailSheet } from "./ClassDetailSheet";
import { getScheduleTone, type ScheduleTone } from "./ScheduleCard";
import {
  deriveDays,
  deriveHours,
  mergeSpans,
  normalizeClass,
  todayKey,
  type ClassSpan,
} from "./scheduleUtils";

// Formato antiguo
export interface LegacyScheduleData {
  start: string; // Ejemplo: "Lun18"
  subj: string;
  prof: string;
  room: string;
  group?: string;
}

// Formato nuevo del backend
export interface NewScheduleData {
  dia: string; // "Lunes", "Martes", etc.
  hora: string; // "17:00-18:00", "18:00-19:00"
  materia: string;
  profesor: string;
  salon: string;
  grupo?: string;
  slot: number;
}

export type ScheduleData = LegacyScheduleData | NewScheduleData;

export interface ScheduleTableProps {
  data: ScheduleData[];
  /** Si no se pasa, se calculan con los días que traiga el horario (Lun–Vie siempre). */
  days?: string[];
  /** Si no se pasa, se calcula con las horas que traiga el horario. */
  hours?: number[];
  showGroup?: boolean;
  colorVariant?: "default" | "psicologos";
  /** Sin borde ni esquinas redondeadas: ocupa todo el ancho de su contenedor. */
  flat?: boolean;
}

const HOUR_COL = 32;
const ROW_H = 76;
const HEADER_H = 40;
const GAP = 2;

export const ScheduleTable: React.FC<ScheduleTableProps> = ({
  data,
  days,
  hours,
  showGroup = false,
  colorVariant = "default",
  flat = false,
}) => {
  const { colors, isDark } = useTheme();
  const [selected, setSelected] = useState<ClassSpan | null>(null);
  const isPsicologos = colorVariant === "psicologos";
  const tone: ScheduleTone = isPsicologos ? "teal" : "auto";
  const accent = isPsicologos ? colors.tealStrong : colors.primaryStrong;
  const todayBg = isPsicologos ? colors.tealSoft : colors.primarySoft;

  const items = useMemo(
    () =>
      (data ?? [])
        .map((d) => normalizeClass(d))
        .filter((c): c is NonNullable<typeof c> => !!c),
    [data],
  );

  const dayList = days ?? deriveDays(items);
  const hourList = hours ?? deriveHours(items);
  const firstHour = hourList[0];
  const lastHour = hourList[hourList.length - 1];
  const today = todayKey();

  // Bloques por día (ya fusionando horas seguidas de la misma materia).
  const columns = useMemo(
    () =>
      dayList.map((d) => {
        const spans = mergeSpans(
          items.filter(
            (i) => i.day === d && i.hour >= firstHour && i.hour <= lastHour,
          ),
        );
        return { day: d, spans };
      }),
    [items, dayList, firstHour, lastHour],
  );

  const bodyHeight = hourList.length * ROW_H;

  return (
    <View
      style={[
        styles.container,
        !flat && {
          borderRadius: BorderRadius.xl,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          overflow: "hidden",
        },
      ]}
    >
      {/* Encabezado de días */}
      <View style={[styles.headerRow, { borderBottomColor: colors.border }]}>
        <View style={{ width: HOUR_COL }} />
        {columns.map(({ day }) => {
          const isToday = day === today;
          return (
            <View key={day} style={styles.headerCell}>
              <View
                style={[styles.dayPill, isToday && { backgroundColor: accent }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[
                    styles.dayText,
                    { color: isToday ? "#FFFFFF" : colors.textSecondary },
                  ]}
                >
                  {day}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Cuerpo */}
      <View style={[styles.body, { height: bodyHeight }]}>
        {/* Líneas de hora */}
        {hourList.map((h, i) => (
          <View
            key={`line-${h}`}
            pointerEvents="none"
            style={[
              styles.line,
              { top: i * ROW_H, backgroundColor: colors.border },
            ]}
          />
        ))}

        {/* Columna de horas */}
        <View style={{ width: HOUR_COL }}>
          {hourList.map((h) => (
            <View key={h} style={styles.hourCell}>
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.hourText, { color: colors.textMuted }]}
              >
                {h}
              </Text>
            </View>
          ))}
        </View>

        {/* Columnas de días */}
        {columns.map(({ day, spans }) => {
          const isToday = day === today;
          const nodes: React.ReactNode[] = [];
          let h = firstHour;
          while (h <= lastHour) {
            const block = spans.find((s) => s.hour === h);
            if (!block) {
              nodes.push(<View key={`e-${h}`} style={{ height: ROW_H }} />);
              h += 1;
              continue;
            }
            const t = getScheduleTone(block.subj, tone, isDark);
            nodes.push(
              <Pressable
                key={`b-${h}`}
                onPress={() => setSelected(block)}
                accessibilityRole="button"
                accessibilityLabel={`${block.subj}. ${block.room}. Toca para ver detalles`}
                style={({ pressed }) => [
                  styles.block,
                  {
                    height: block.span * ROW_H - GAP * 2,
                    backgroundColor: t.bg,
                    borderColor: t.border,
                    borderLeftColor: t.bar,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={Math.min(3 * block.span, 7)}
                  style={[styles.subj, { color: colors.text }]}
                >
                  {block.subj}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={1}
                  style={[styles.room, { color: colors.textSecondary }]}
                >
                  {block.room}
                </Text>
              </Pressable>,
            );
            h += block.span;
          }
          return (
            <View
              key={day}
              style={[styles.dayCol, isToday && { backgroundColor: todayBg }]}
            >
              {nodes}
            </View>
          );
        })}
      </View>

      <ClassDetailSheet
        item={selected}
        onClose={() => setSelected(null)}
        tone={tone}
        showGroup={showGroup}
        profLabel={isPsicologos ? "Psicólogo(a)" : "Profesor"}
        roomLabel={isPsicologos ? "Correo" : "Salón"}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  headerRow: {
    flexDirection: "row",
    height: HEADER_H,
    alignItems: "center",
    borderBottomWidth: 1,
  },
  headerCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  dayText: {
    fontSize: FontSizes.sm,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  body: {
    flexDirection: "row",
  },
  line: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  hourCell: {
    height: ROW_H,
    alignItems: "center",
    paddingTop: 6,
  },
  hourText: {
    fontSize: 11,
    fontWeight: "700",
  },
  dayCol: {
    flex: 1,
  },
  block: {
    marginHorizontal: GAP,
    marginVertical: GAP,
    borderRadius: 8,
    borderWidth: 1,
    borderLeftWidth: 3,
    paddingHorizontal: 4,
    paddingVertical: 4,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  subj: {
    fontSize: 10.5,
    lineHeight: 13,
    fontWeight: "700",
  },
  room: {
    fontSize: 10,
    fontWeight: "800",
    marginTop: 2,
  },
});
