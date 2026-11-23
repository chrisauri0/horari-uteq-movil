/**
 * Sistema de Diseño UTEQ
 *
 * Armonía de color:
 *  - Primario: azul UTEQ (del logo).
 *  - Neutros: escala "slate" (grises con un toque azul) para que todo combine con el primario.
 *  - Acento cálido: naranja, usado con moderación (destacados, avisos, badges).
 *  - Apoyo (Psicólogos): teal, análogo al azul.
 *  - Estados: éxito / error / advertencia con su versión "soft" para fondos.
 */

import { Platform, StyleSheet } from "react-native";

export const UTEQColors = {
  // Azules (gradiente del logo)
  bluePrimary: "#1E40AF",
  blueSecondary: "#3B82F6",
  blueLight: "#60A5FA",
  blueLighter: "#BFDBFE",
  blueLightest: "#EFF6FF",

  gradientStart: "#1E3A8A",
  gradientEnd: "#3B82F6",

  accent: "#2563EB",
  accentDark: "#1E40AF",

  // Acento cálido
  highlight: "#F97316",
  highlightSoft: "#FFEDD5",
  highlightStrong: "#C2410C",

  // Apoyo (Psicólogos)
  teal: "#0D9488",
  tealStrong: "#0F766E",
  tealSoft: "#CCFBF1",
  tealLightest: "#F0FDFA",
  tealBorder: "#99F6E4",

  // Neutros (slate)
  white: "#FFFFFF",
  gray50: "#F8FAFC",
  gray100: "#F1F5F9",
  gray200: "#E2E8F0",
  gray300: "#CBD5E1",
  gray400: "#94A3B8",
  gray500: "#64748B",
  gray600: "#475569",
  gray700: "#334155",
  gray800: "#1E293B",
  gray900: "#0F172A",

  // Estados
  success: "#16A34A",
  successSoft: "#DCFCE7",
  error: "#DC2626",
  errorSoft: "#FEE2E2",
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  info: "#2563EB",
  infoSoft: "#DBEAFE",

  // Texto
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textTertiary: "#94A3B8",
  textLight: "#FFFFFF",
};

const lightTheme = {
  text: UTEQColors.textPrimary,
  textSecondary: UTEQColors.textSecondary,
  textMuted: UTEQColors.gray500,
  background: UTEQColors.gray50,
  backgroundSecondary: UTEQColors.gray100,
  surface: UTEQColors.white,
  surfaceMuted: UTEQColors.gray100,
  tint: UTEQColors.bluePrimary,
  icon: UTEQColors.gray600,
  tabIconDefault: UTEQColors.gray400,
  tabIconSelected: UTEQColors.bluePrimary,
  border: UTEQColors.gray200,
  card: UTEQColors.white,
  cardBorder: UTEQColors.gray200,
  primary: UTEQColors.bluePrimary,
  primaryLight: UTEQColors.blueLight,
  primarySoft: UTEQColors.blueLightest,
  primaryStrong: UTEQColors.bluePrimary,
  primarySoftBorder: UTEQColors.blueLighter,
  onPrimary: UTEQColors.white,
  headerBg: UTEQColors.bluePrimary,
  secondary: UTEQColors.blueSecondary,
  accent: UTEQColors.highlight,
  accentSoft: UTEQColors.highlightSoft,
  accentStrong: UTEQColors.highlightStrong,
  teal: UTEQColors.tealStrong,
  tealStrong: UTEQColors.tealStrong,
  tealSoft: UTEQColors.tealSoft,
  tealBorder: UTEQColors.tealBorder,
  success: UTEQColors.success,
  successSoft: UTEQColors.successSoft,
  error: UTEQColors.error,
  errorSoft: UTEQColors.errorSoft,
  warning: UTEQColors.warning,
  warningSoft: UTEQColors.warningSoft,
  info: UTEQColors.info,
  placeholder: UTEQColors.gray400,
  shadow: "#0F172A",
};

export type ThemeColors = typeof lightTheme;

const darkTheme: ThemeColors = {
  text: "#E8EEF9",
  textSecondary: "#A5B4CC",
  textMuted: "#7B8BA6",
  background: "#0B1220",
  backgroundSecondary: "#111B2E",
  surface: "#121C30",
  surfaceMuted: "#1A2740",
  tint: "#7DB3FF",
  icon: "#A5B4CC",
  tabIconDefault: "#6B7C99",
  tabIconSelected: "#7DB3FF",
  border: "#24344F",
  card: "#121C30",
  cardBorder: "#24344F",
  primary: "#7DB3FF",
  primaryLight: "#A9CCFF",
  primarySoft: "#16284A",
  primaryStrong: "#3B6FE0",
  primarySoftBorder: "#27427A",
  onPrimary: "#0B1220",
  headerBg: "#152A5C",
  secondary: "#5B9BFA",
  accent: "#FB923C",
  accentSoft: "#3A2312",
  accentStrong: "#FDBA74",
  teal: "#5EEAD4",
  tealStrong: "#0F8077",
  tealSoft: "#0F2E2C",
  tealBorder: "#1F5C57",
  success: "#4ADE80",
  successSoft: "#10301D",
  error: "#F87171",
  errorSoft: "#3B1717",
  warning: "#FBBF24",
  warningSoft: "#3A2D0E",
  info: "#7DB3FF",
  placeholder: "#6B7C99",
  shadow: "#000000",
};

export const Colors = {
  light: lightTheme,
  dark: darkTheme,
};

// Tipografía
export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Tamaños de fuente
export const FontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
};

// Espaciado
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
};

// Bordes
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  "2xl": 24,
  full: 9999,
};

// Sombras
export const Shadows = {
  sm: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Estilos comunes reutilizables
export const CommonStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  spaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  card: {
    backgroundColor: UTEQColors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.md,
  },
  input: {
    borderWidth: 1,
    borderColor: UTEQColors.gray300,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.base,
    backgroundColor: UTEQColors.white,
  },
  button: {
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: {
    backgroundColor: UTEQColors.bluePrimary,
  },
  buttonSecondary: {
    backgroundColor: UTEQColors.blueLight,
  },
  textButton: {
    color: UTEQColors.white,
    fontSize: FontSizes.base,
    fontWeight: "600",
  },
});
