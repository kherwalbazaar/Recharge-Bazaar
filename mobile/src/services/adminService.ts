import axios from "axios"
import * as SecureStore from "expo-secure-store"

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api"

interface Distributor {
  id: number
  name: string
  email: string
  phone: string
  status: string
  total_retailers: number
  total_recharges: number
  total_volume: string
}

interface Analytics {
  total_distributors: number
  total_retailers: number
  total_recharges: number
  total_volume: string
}

interface OperatorStats {
  name: string
  count: number
  volume: string
}

const adminApi = axios.create({
  baseURL: `${API_URL}`,
})

adminApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const adminService = {
  async getDistributors(): Promise<Distributor[]> {
    const response = await adminApi.get<Distributor[]>("/admin/distributors")
    return response.data
  },

  async createDistributor(data: { name: string; email: string; phone: string; password: string }) {
    const response = await adminApi.post("/admin/distributors", data)
    return response.data
  },

  async updateUserStatus(userId: number, status: string) {
    const response = await adminApi.patch(`/admin/users/${userId}/status`, { status })
    return response.data
  },

  async getAnalytics(): Promise<Analytics> {
    const response = await adminApi.get<Analytics>("/admin/analytics")
    return response.data
  },

  async getOperatorAnalytics(): Promise<OperatorStats[]> {
    const response = await adminApi.get<OperatorStats[]>("/admin/analytics/operators")
    return response.data
  },
}
