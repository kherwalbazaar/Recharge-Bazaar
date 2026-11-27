import * as SecureStore from "expo-secure-store"
import axios from "axios"

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api"

interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: {
    id: number
    email: string
    name: string
    role: string
    phone: string
  }
}

interface Credentials {
  email: string
  password: string
}

interface RegisterData extends Credentials {
  name: string
  phone: string
  role: "retailer" | "distributor" | "master_distributor"
}

const authApi = axios.create({
  baseURL: `${API_URL}`,
})

// Add token to requests
authApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle token refresh
authApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const refreshToken = await SecureStore.getItemAsync("refreshToken")
        if (refreshToken) {
          const response = await authApi.post(
            "/auth/refresh",
            {},
            {
              headers: { Authorization: `Bearer ${refreshToken}` },
            },
          )
          await SecureStore.setItemAsync("accessToken", response.data.accessToken)
          await SecureStore.setItemAsync("refreshToken", response.data.refreshToken)
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`
          return authApi(originalRequest)
        }
      } catch (refreshError) {
        await authService.logout()
      }
    }
    return Promise.reject(error)
  },
)

export const authService = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await authApi.post<AuthResponse>("/auth/register", data)
    await this.storeTokens(response.data.accessToken, response.data.refreshToken)
    return response.data
  },

  async login(credentials: Credentials): Promise<AuthResponse> {
    const response = await authApi.post<AuthResponse>("/auth/login", credentials)
    await this.storeTokens(response.data.accessToken, response.data.refreshToken)
    return response.data
  },

  async getCurrentUser() {
    const response = await authApi.get("/auth/me")
    return response.data
  },

  async logout() {
    try {
      await authApi.post("/auth/logout")
    } catch (error) {
      console.error("Logout failed", error)
    } finally {
      await this.clearTokens()
    }
  },

  async storeTokens(accessToken: string, refreshToken: string) {
    await Promise.all([
      SecureStore.setItemAsync("accessToken", accessToken),
      SecureStore.setItemAsync("refreshToken", refreshToken),
    ])
  },

  async getAccessToken() {
    return SecureStore.getItemAsync("accessToken")
  },

  async clearTokens() {
    await Promise.all([
      SecureStore.deleteItemAsync("accessToken"),
      SecureStore.deleteItemAsync("refreshToken"),
      SecureStore.deleteItemAsync("userRole"),
    ])
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken()
    return !!token
  },
}
