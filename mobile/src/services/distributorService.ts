import axios from "axios"
import * as SecureStore from "expo-secure-store"

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api"

interface Retailer {
  id: number
  name: string
  email: string
  phone: string
  status: string
  created_at: string
  total_recharges: number
  total_volume: string
}

interface Commission {
  id: number
  commission_amount: number
  commission_rate: number
  status: string
  phone_number: string
  recharge_amount: number
  plan_name: string
  operator_name: string
  created_at: string
}

interface NetworkStats {
  total_retailers: number
  total_recharges: number
  total_volume: string
  pending_commissions: string
  paid_commissions: string
}

interface RetailerPerformance {
  total_transactions: number
  successful: number
  failed: number
  total_volume: string
  average_transaction: string
  first_transaction: string
  last_transaction: string
}

const distributorApi = axios.create({
  baseURL: `${API_URL}`,
})

distributorApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const distributorService = {
  async getRetailers(): Promise<Retailer[]> {
    const response = await distributorApi.get<Retailer[]>("/distributor/retailers")
    return response.data
  },

  async getNetworkStats(): Promise<NetworkStats> {
    const response = await distributorApi.get<NetworkStats>("/distributor/network/stats")
    return response.data
  },

  async getRetailerCommissions(retailerId: number): Promise<Commission[]> {
    const response = await distributorApi.get<Commission[]>(`/distributor/retailers/${retailerId}/commissions`)
    return response.data
  },

  async getRetailerPerformance(retailerId: number): Promise<RetailerPerformance> {
    const response = await distributorApi.get<RetailerPerformance>(`/distributor/retailers/${retailerId}/performance`)
    return response.data
  },

  async getCommissionReport(startDate?: string, endDate?: string) {
    const params: any = {}
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate

    const response = await distributorApi.get("/distributor/commissions/report", { params })
    return response.data
  },
}
