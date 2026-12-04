import AsyncStorage from "@react-native-async-storage/async-storage";

/** Datos que dependen de la sesión o que se vuelven a pedir al backend. */
const CACHE_KEYS = ["horarios", "profesores", "psicologos"];
const SESSION_KEYS = ["access_token", "user", "googleAccessToken"];

type Listener = () => void;
const listeners = new Set<Listener>();

/** El layout se suscribe aquí para mandar al login cuando el token expira (401). */
export function onSessionExpired(cb: Listener) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function emitSessionExpired() {
  listeners.forEach((cb) => cb());
}

export async function hasSession(): Promise<boolean> {
  try {
    return !!(await AsyncStorage.getItem("access_token"));
  } catch {
    return false;
  }
}

export async function getStoredUser(): Promise<any | null> {
  try {
    const raw = await AsyncStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Borra horarios/profesores/psicólogos guardados; la sesión se conserva. */
export async function clearCache() {
  await AsyncStorage.multiRemove(CACHE_KEYS);
}

/** Cierra sesión: borra token, usuario, caché y recordatorios programados. */
export async function clearSession() {
  await AsyncStorage.multiRemove([...SESSION_KEYS, ...CACHE_KEYS]);
  try {
    const Notifications = require("expo-notifications");
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // expo-notifications no disponible (p. ej. Expo Go): no es crítico.
  }
}
