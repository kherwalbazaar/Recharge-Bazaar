"use client"

import { useEffect, useState } from "react"
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  RefreshControl,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { walletService } from "../../services/walletService"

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

export default function WalletScreen() {
  const [balance, setBalance] = useState("0")
  const [summary, setSummary] = useState<WalletSummary | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showTopupModal, setShowTopupModal] = useState(false)
  const [topupAmount, setTopupAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer")
  const [processing, setProcessing] = useState(false)

  const fetchData = async () => {
    try {
      const [balanceRes, transRes, summaryRes] = await Promise.all([
        walletService.getBalance(),
        walletService.getTransactions(20),
        walletService.getWalletSummary(),
      ])
      setBalance(balanceRes.balance)
      setTransactions(transRes.transactions)
      setSummary(summaryRes)
    } catch (error) {
      console.error("Failed to fetch wallet data", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchData()
  }

  const handleTopup = async () => {
    if (!topupAmount.trim()) {
      Alert.alert("Error", "Please enter an amount")
      return
    }

    const amount = Number.parseFloat(topupAmount)
    if (amount < 100) {
      Alert.alert("Error", "Minimum top-up is ₹100")
      return
    }

    if (amount > 100000) {
      Alert.alert("Error", "Maximum top-up is ₹100,000")
      return
    }

    setProcessing(true)
    try {
      const response = await walletService.requestTopup(topupAmount, paymentMethod)
      Alert.alert("Success", response.message)
      setTopupAmount("")
      setShowTopupModal(false)

      // Refresh wallet after 3 seconds to show updated balance
      setTimeout(() => {
        fetchData()
      }, 3000)
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.error || "Top-up failed")
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.balanceCard}>
        <View style={styles.balanceTop}>
          <View>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>₹{Number.parseFloat(balance).toFixed(2)}</Text>
          </View>
          <TouchableOpacity style={styles.topupButton} onPress={() => setShowTopupModal(true)}>
            <MaterialCommunityIcons name="plus" size={24} color="white" />
            <Text style={styles.topupButtonText}>Add Money</Text>
          </TouchableOpacity>
        </View>
      </View>

      {summary && (
        <View style={styles.summarySection}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <MaterialCommunityIcons name="arrow-bottom-left" size={20} color="#10b981" />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryLabel}>Total Credited</Text>
                <Text style={styles.summaryValue}>₹{Number.parseFloat(summary.total_credited || "0").toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.summaryCount}>
              <Text style={styles.countText}>{summary.credit_count} times</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <MaterialCommunityIcons name="arrow-top-right" size={20} color="#ef4444" />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryLabel}>Total Debited</Text>
                <Text style={styles.summaryValue}>₹{Number.parseFloat(summary.total_debited || "0").toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.summaryCount}>
              <Text style={styles.countText}>{summary.debit_count} times</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <Text style={styles.transactionCount}>{transactions.length} recent</Text>
        </View>

        <FlatList
          data={transactions}
          scrollEnabled={false}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.transaction}>
              <View style={styles.transactionLeft}>
                <View
                  style={[styles.transactionIcon, { backgroundColor: item.type === "credit" ? "#d1fae5" : "#fee2e2" }]}
                >
                  <MaterialCommunityIcons
                    name={item.type === "credit" ? "arrow-bottom-left" : "arrow-top-right"}
                    size={20}
                    color={item.type === "credit" ? "#10b981" : "#ef4444"}
                  />
                </View>
                <View>
                  <Text style={styles.transactionDesc}>{item.description}</Text>
                  <Text style={styles.transactionDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
                </View>
              </View>
              <Text style={[styles.transactionAmount, { color: item.type === "credit" ? "#10b981" : "#ef4444" }]}>
                {item.type === "credit" ? "+" : "-"}₹{Number.parseFloat(item.amount).toFixed(2)}
              </Text>
            </View>
          )}
        />
      </View>

      <Modal visible={showTopupModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money to Wallet</Text>
              <TouchableOpacity onPress={() => setShowTopupModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>

            <View style={styles.amountSection}>
              <Text style={styles.label}>Amount (₹)</Text>
              <View style={styles.amountInputGroup}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="0.00"
                  value={topupAmount}
                  onChangeText={setTopupAmount}
                  keyboardType="decimal-pad"
                  editable={!processing}
                />
              </View>
              <Text style={styles.amountHelper}>Minimum ₹100 • Maximum ₹100,000</Text>
            </View>

            <View style={styles.methodSection}>
              <Text style={styles.label}>Payment Method</Text>
              {["bank_transfer", "upi", "card"].map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[styles.methodOption, paymentMethod === method && styles.methodOptionSelected]}
                  onPress={() => setPaymentMethod(method)}
                  disabled={processing}
                >
                  <View style={[styles.methodRadio, paymentMethod === method && styles.methodRadioSelected]} />
                  <Text style={styles.methodLabel}>
                    {method === "bank_transfer" ? "Bank Transfer" : method === "upi" ? "UPI" : "Credit/Debit Card"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, processing && styles.submitBtnDisabled]}
              onPress={handleTopup}
              disabled={processing || !topupAmount}
            >
              {processing ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialCommunityIcons name="wallet-plus" size={20} color="white" />
                  <Text style={styles.submitBtnText}>Add ₹{topupAmount || "0"}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  balanceCard: {
    backgroundColor: "white",
    margin: 16,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  balanceTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLabel: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#10b981",
  },
  topupButton: {
    backgroundColor: "#10b981",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: "center",
    gap: 4,
  },
  topupButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  summarySection: {
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  summaryCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  summaryInfo: {
    marginLeft: 12,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  summaryCount: {
    alignItems: "flex-end",
  },
  countText: {
    fontSize: 12,
    color: "#9ca3af",
  },
  section: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  transactionCount: {
    fontSize: 12,
    color: "#9ca3af",
  },
  transaction: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  transactionDesc: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111827",
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: "#9ca3af",
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  amountSection: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  amountInputGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#10b981",
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    paddingVertical: 12,
    color: "#111827",
    fontSize: 24,
    fontWeight: "600",
  },
  amountHelper: {
    fontSize: 12,
    color: "#9ca3af",
  },
  methodSection: {
    marginBottom: 24,
  },
  methodOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    marginBottom: 8,
  },
  methodOptionSelected: {
    backgroundColor: "#f0fdf4",
    borderColor: "#10b981",
  },
  methodRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#d1d5db",
    marginRight: 12,
  },
  methodRadioSelected: {
    borderColor: "#10b981",
    backgroundColor: "#10b981",
  },
  methodLabel: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  submitBtn: {
    backgroundColor: "#10b981",
    borderRadius: 8,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
})
