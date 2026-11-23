import { BorderRadius, Shadows, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import React from "react";
import { View, ViewStyle } from "react-native";

export interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: "default" | "elevated" | "outlined";
  padding?: "none" | "small" | "medium" | "large";
}

const PADDING = {
  none: 0,
  small: Spacing.sm,
  medium: Spacing.md,
  large: Spacing.lg,
};

export const Card: React.FC<CardProps> = ({
  children,
  style,
  variant = "default",
  padding = "medium",
}) => {
  const { colors, isDark } = useTheme();

  // En modo oscuro las sombras casi no se ven: se compensa con borde sutil.
  const base: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: BorderRadius.xl,
    padding: PADDING[padding] ?? Spacing.md,
    borderWidth: 1,
    borderColor:
      variant === "outlined" || isDark ? colors.border : "transparent",
    shadowColor: colors.shadow,
  };

  const elevation =
    variant === "elevated"
      ? Shadows.md
      : variant === "outlined"
        ? undefined
        : Shadows.sm;

  return (
    <View style={[base, !isDark ? elevation : null, style]}>{children}</View>
  );
};
