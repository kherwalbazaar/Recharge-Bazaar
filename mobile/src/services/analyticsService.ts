import axios from "axios"
import * as SecureStore from "expo-secure-store"

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api"

interface DailyStats {
  date: string
  count: number
  successful: number
  amount: string
}

interface OperatorStats {
  name: string
  count: number
  successful: number
  volume: string
}

interface AmountDistribution {
  range: string
  count: number
  volume: string
}

interface SuccessRateTrend {
  date: string
  total: number
  successful: number
  rate: number
}

const analyticsApi = axios.create({
  baseURL: `${API_URL}`,
})

analyticsApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const analyticsService = {
  async getDailyStats(days = 30): Promise<DailyStats[]> {
    const response = await analyticsApi.get<DailyStats[]>("/analytics/recharges/daily", {
      params: { days },
    })
    return response.data
  },

  async getOperatorStats(): Promise<OperatorStats[]> {
    const response = await analyticsApi.get<OperatorStats[]>("/analytics/operators")
    return response.data
  },

  async getAmountDistribution(): Promise<AmountDistribution[]> {
    const response = await analyticsApi.get<AmountDistribution[]>("/analytics/amount-distribution")
    return response.data
  },

  async getSuccessRateTrend(days = 30): Promise<SuccessRateTrend[]> {
    const response = await analyticsApi.get<SuccessRateTrend[]>("/analytics/success-rate", {
      params: { days },
    })
    return response.data
  },

  async getCommissionReport(days = 30) {
    const response = await analyticsApi.get("/analytics/commissions", {
      params: { days },
    })
    return response.data
  },
}
