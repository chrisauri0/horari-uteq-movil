import AsyncStorage from "@react-native-async-storage/async-storage";
import { emitSessionExpired } from "./session";
import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

// En Expo solo las variables EXPO_PUBLIC_* llegan al bundle (process.env.API_BASE_URL siempre era undefined).
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  "https://horarios-backend-58w8.onrender.com";

// Crear instancia de axios
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para agregar el token a las peticiones
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error getting token from storage:", error);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado, limpiar storage y redirigir al login
      try {
        await AsyncStorage.removeItem("access_token");
        await AsyncStorage.removeItem("user");
        await AsyncStorage.removeItem("psicologos");
      } catch (storageError) {
        console.error("Error clearing storage:", storageError);
      }
      // El layout raíz escucha esto y manda al login.
      emitSessionExpired();
    }
    return Promise.reject(error);
  },
);

// Alias por compatibilidad: antes api2 no mandaba el token y /psicologos (protegido) fallaba con 401.
const api2 = api;

export default api;
export { api2, API_BASE_URL };
