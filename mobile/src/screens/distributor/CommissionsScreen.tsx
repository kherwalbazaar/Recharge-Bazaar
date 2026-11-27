"use client"

import { useEffect, useState } from "react"
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { distributorService } from "../../services/distributorService"

interface CommissionReport {
  date: string
  commission_count: number
  total_amount: string
  average_amount: string
}

export default function CommissionsScreen() {
  const [report, setReport] = useState<CommissionReport[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState("7days")

  const fetchReport = async () => {
    try {
      const endDate = new Date()
      const startDate = new Date()

      if (selectedPeriod === "7days") {
        startDate.setDate(startDate.getDate() - 7)
      } else if (selectedPeriod === "30days") {
        startDate.setDate(startDate.getDate() - 30)
      } else if (selectedPeriod === "90days") {
        startDate.setDate(startDate.getDate() - 90)
      }

      const data = await distributorService.getCommissionReport(
        startDate.toISOString().split("T")[0],
        endDate.toISOString().split("T")[0],
      )
      setReport(data)
    } catch (error) {
      console.error("Failed to fetch commission report", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchReport()
  }, [selectedPeriod])

  const onRefresh = () => {
    setRefreshing(true)
    fetchReport()
  }

  const totalCommissions = report.reduce((sum, item) => sum + Number.parseFloat(item.total_amount || "0"), 0)
  const averageDaily = report.length > 0 ? totalCommissions / report.length : 0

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
      <View style={styles.periodSelector}>
        {["7days", "30days", "90days"].map((period) => (
          <TouchableOpacity
            key={period}
            style={[styles.periodBtn, selectedPeriod === period && styles.periodBtnActive]}
            onPress={() => setSelectedPeriod(period)}
          >
            <Text style={[styles.periodText, selectedPeriod === period && styles.periodTextActive]}>
              {period === "7days" ? "7 Days" : period === "30days" ? "30 Days" : "90 Days"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total Commissions</Text>
          <Text style={styles.summaryValue}>₹{totalCommissions.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Average Daily</Text>
          <Text style={styles.summaryValue}>₹{averageDaily.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Days Tracked</Text>
          <Text style={styles.summaryValue}>{report.length}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Breakdown</Text>
        {report.length > 0 ? (
          report.map((item, index) => (
            <View key={index} style={styles.reportItem}>
              <View style={styles.reportLeft}>
                <Text style={styles.reportDate}>{new Date(item.date).toLocaleDateString("en-IN")}</Text>
                <Text style={styles.reportCount}>{item.commission_count} transactions</Text>
              </View>
              <View style={styles.reportRight}>
                <Text style={styles.reportAmount}>₹{Number.parseFloat(item.total_amount || "0").toFixed(2)}</Text>
                <Text style={styles.reportAverage}>
                  Avg: ₹{Number.parseFloat(item.average_amount || "0").toFixed(2)}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="chart-line" size={48} color="#d1d5db" />
            <Text style={styles.emptyText}>No commission data</Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  periodSelector: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
  },
  periodBtnActive: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  periodText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#6b7280",
  },
  periodTextActive: {
    color: "white",
  },
  summaryCard: {
    backgroundColor: "white",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#10b981",
  },
  summaryDivider: {
    width: 1,
    backgroundColor: "#e5e7eb",
  },
  section: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 12,
  },
  reportItem: {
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
  reportLeft: {
    flex: 1,
  },
  reportDate: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  reportCount: {
    fontSize: 12,
    color: "#9ca3af",
  },
  reportRight: {
    alignItems: "flex-end",
  },
  reportAmount: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#10b981",
    marginBottom: 2,
  },
  reportAverage: {
    fontSize: 11,
    color: "#9ca3af",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: "#9ca3af",
  },
})
