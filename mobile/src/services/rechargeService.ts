import axios from "axios"
import * as SecureStore from "expo-secure-store"

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api"

interface Plan {
  id: number
  name: string
  price: number
  data_gb?: number
  voice_minutes?: number
  sms_count?: number
  validity_days: number
  operator_name: string
}

interface Recharge {
  id: number
  phone_number: string
  amount: number
  status: "pending" | "success" | "failed"
  created_at: string
  plan: Plan
}

const rechargeApi = axios.create({
  baseURL: `${API_URL}`,
})

rechargeApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const rechargeService = {
  async getPlans(): Promise<Plan[]> {
    const response = await rechargeApi.get<Plan[]>("/recharge/plans")
    return response.data
  },

  async getPlansByOperator(operatorId: number): Promise<Plan[]> {
    const response = await rechargeApi.get<Plan[]>(`/recharge/plans?operator=${operatorId}`)
    return response.data
  },

  async initiateRecharge(planId: number, phoneNumber: string): Promise<Recharge> {
    const response = await rechargeApi.post<Recharge>("/recharge/initiate", {
      planId,
      phoneNumber,
    })
    return response.data
  },

  async getRechargeHistory(limit = 50): Promise<Recharge[]> {
    const response = await rechargeApi.get<Recharge[]>(`/recharge/history?limit=${limit}`)
    return response.data
  },

  async getRechargeStats() {
    const response = await rechargeApi.get("/recharge/stats")
    return response.data
  },
}
