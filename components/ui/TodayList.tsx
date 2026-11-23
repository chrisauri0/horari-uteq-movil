import { BorderRadius, FontSizes, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ClassDetailSheet } from "./ClassDetailSheet";
import { getScheduleTone } from "./ScheduleCard";
import type { ScheduleData } from "./ScheduleTable";
import {
  DAY_KEYS,
  DAY_NAMES,
  MONTH_NAMES,
  mergeSpans,
  normalizeClass,
  todayKey,
  type ClassSpan,
} from "./scheduleUtils";

export interface TodayListProps {
  data: ScheduleData[];
}

export const TodayList: React.FC<TodayListProps> = ({ data }) => {
  const { colors, isDark } = useTheme();
  const [selected, setSelected] = useState<ClassSpan | null>(null);
  const [now, setNow] = useState(new Date());

  // Actualiza cada minuto para marcar "Ahora" y atenuar las clases pasadas.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const items = useMemo(
    () =>
      (data ?? [])
        .map((d) => normalizeClass(d))
        .filter((c): c is NonNullable<typeof c> => !!c),
    [data],
  );

  const today = todayKey(now);
  const hour = now.getHours();
  const spans = useMemo(
    () => mergeSpans(items.filter((i) => i.day === today)),
    [items, today],
  );

  // Próxima clase (cuando hoy ya no hay o no hay clases).
  const next = useMemo(() => {
    const todayIdx = DAY_KEYS.indexOf(today as (typeof DAY_KEYS)[number]);
    const upcomingToday = spans.find((s) => s.hour >= hour);
    if (upcomingToday) return null;
    for (let step = 1; step <= 7; step++) {
      const key = DAY_KEYS[(todayIdx + step) % 7];
      const s = mergeSpans(items.filter((i) => i.day === key))[0];
      if (s) return s;
    }
    return null;
  }, [items, spans, today, hour]);

  const dateLabel = `${DAY_NAMES[today]}, ${now.getDate()} de ${MONTH_NAMES[now.getMonth()]}`;

  return (
    <View>
      <Text style={[styles.date, { color: colors.textSecondary }]}>
        {dateLabel}
      </Text>

      {spans.length === 0 ? (
        <View
          style={[
            styles.empty,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Hoy no tienes clases
          </Text>
          {next ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Tu próxima clase es el {DAY_NAMES[next.day].toLowerCase()} a las{" "}
              {next.hour}:00 · {next.subj}
            </Text>
          ) : null}
        </View>
      ) : (
        spans.map((s) => {
          const t = getScheduleTone(s.subj, "auto", isDark);
          const isNow = hour >= s.hour && hour < s.hour + s.span;
          const isPast = hour >= s.hour + s.span;
          return (
            <Pressable
              key={`${s.hour}-${s.subj}`}
              onPress={() => setSelected(s)}
              accessibilityRole="button"
              accessibilityLabel={`${s.subj}, ${s.hour}:00. ${s.room}`}
              style={({ pressed }) => [
                styles.row,
                { opacity: pressed ? 0.8 : isPast ? 0.55 : 1 },
              ]}
            >
              <View style={styles.time}>
                <Text style={[styles.timeStart, { color: colors.text }]}>
                  {s.hour}:00
                </Text>
                <Text style={[styles.timeEnd, { color: colors.textMuted }]}>
                  {s.hour + s.span}:00
                </Text>
              </View>
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: t.bg,
                    borderColor: isNow ? t.bar : t.border,
                    borderLeftColor: t.bar,
                    borderWidth: isNow ? 2 : 1,
                    borderLeftWidth: 5,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <Text
                    style={[styles.subj, { color: colors.text }]}
                    numberOfLines={2}
                  >
                    {s.subj}
                  </Text>
                  {isNow ? (
                    <View style={[styles.badge, { backgroundColor: t.bar }]}>
                      <Text
                        style={[
                          styles.badgeText,
                          { color: isDark ? "#0B1220" : "#FFFFFF" },
                        ]}
                      >
                        Ahora
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  style={[styles.meta, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {s.room} · {s.prof}
                </Text>
              </View>
            </Pressable>
          );
        })
      )}

      <ClassDetailSheet item={selected} onClose={() => setSelected(null)} />
    </View>
  );
};

const styles = StyleSheet.create({
  date: {
    fontSize: FontSizes.sm,
    fontWeight: "600",
    marginBottom: Spacing.md,
    textTransform: "capitalize",
  },
  row: { flexDirection: "row", gap: Spacing.md, marginBottom: Spacing.md },
  time: { width: 48, alignItems: "flex-end", paddingTop: 10 },
  timeStart: { fontSize: FontSizes.sm, fontWeight: "800" },
  timeEnd: { fontSize: FontSizes.xs, fontWeight: "600", marginTop: 2 },
  card: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  subj: {
    flex: 1,
    fontSize: FontSizes.base,
    fontWeight: "800",
    lineHeight: 21,
  },
  meta: { fontSize: FontSizes.sm, marginTop: 4 },
  badge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 11, fontWeight: "800" },
  empty: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: FontSizes.lg,
    fontWeight: "800",
    marginBottom: Spacing.xs,
  },
  emptyText: { fontSize: FontSizes.sm, textAlign: "center", lineHeight: 20 },
});
