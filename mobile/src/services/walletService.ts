import axios from "axios"
import * as SecureStore from "expo-secure-store"

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api"

interface WalletBalance {
  balance: string
  updated_at: string
}

interface Transaction {
  id: number
  type: "credit" | "debit"
  amount: string
  description: string
  created_at: string
}

interface WalletSummary {
  current_balance: string
  total_credited: string
  total_debited: string
  credit_count: number
  debit_count: number
}

interface PaymentResponse {
  paymentId: number
  status: string
  amount: number
  message: string
}

const walletApi = axios.create({
  baseURL: `${API_URL}`,
})

walletApi.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const walletService = {
  async getBalance(): Promise<WalletBalance> {
    const response = await walletApi.get<WalletBalance>("/wallet/balance")
    return response.data
  },

  async getTransactions(limit = 50, offset = 0) {
    const response = await walletApi.get("/wallet/transactions", {
      params: { limit, offset },
    })
    return response.data
  },

  async getWalletSummary(): Promise<WalletSummary> {
    const response = await walletApi.get<WalletSummary>("/wallet/summary")
    return response.data
  },

  async requestTopup(amount: string, paymentMethod: string): Promise<PaymentResponse> {
    const response = await walletApi.post<PaymentResponse>("/wallet/topup", {
      amount,
      paymentMethod,
    })
    return response.data
  },

  async getPaymentStatus(paymentId: number) {
    const response = await walletApi.get(`/wallet/payments/${paymentId}`)
    return response.data
  },
}
