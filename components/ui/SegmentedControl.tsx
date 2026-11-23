import { BorderRadius, FontSizes } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

export interface SegmentedControlProps<T extends string> {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.wrap, { backgroundColor: colors.surfaceMuted }]}
    >
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (active) return;
              if (Platform.OS !== "web")
                Haptics.selectionAsync().catch(() => {});
              onChange(o.key);
            }}
            style={[
              styles.item,
              active && {
                backgroundColor: colors.surface,
                shadowColor: colors.shadow,
                shadowOpacity: 0.12,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 1 },
                elevation: 2,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? colors.primary : colors.textMuted },
              ]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    padding: 4,
    borderRadius: BorderRadius.lg,
  },
  item: {
    flex: 1,
    minHeight: 38,
    borderRadius: BorderRadius.md + 2,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: FontSizes.sm, fontWeight: "800" },
});
