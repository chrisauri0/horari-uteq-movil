import { BorderRadius, FontSizes, Shadows, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const { colors, isDark } = useTheme();
  const inactive = disabled || loading;

  const palette = (() => {
    switch (variant) {
      case "secondary":
        return {
          bg: colors.primarySoft,
          fg: colors.primary,
          border: colors.primarySoftBorder,
          shadow: false,
        };
      case "outline":
        return {
          bg: "transparent",
          fg: colors.primary,
          border: colors.primary,
          shadow: false,
        };
      case "ghost":
        return {
          bg: "transparent",
          fg: colors.primary,
          border: "transparent",
          shadow: false,
        };
      case "danger":
        return {
          bg: colors.error,
          fg: isDark ? "#0B1220" : "#FFFFFF",
          border: colors.error,
          shadow: true,
        };
      default:
        return {
          bg: colors.primary,
          fg: colors.onPrimary,
          border: colors.primary,
          shadow: true,
        };
    }
  })();

  const height = size === "small" ? 38 : size === "large" ? 54 : 46;
  const fontSize =
    size === "small"
      ? FontSizes.sm
      : size === "large"
        ? FontSizes.lg
        : FontSizes.base;

  const handlePress = () => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={handlePress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: height,
          paddingHorizontal: size === "small" ? Spacing.md : Spacing.lg,
          backgroundColor: inactive ? colors.surfaceMuted : palette.bg,
          borderColor: inactive ? colors.border : palette.border,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        palette.shadow && !inactive ? Shadows.sm : null,
        fullWidth ? { width: "100%" } : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.fg} />
      ) : (
        <Text
          style={[
            styles.text,
            { fontSize, color: inactive ? colors.textMuted : palette.fg },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
