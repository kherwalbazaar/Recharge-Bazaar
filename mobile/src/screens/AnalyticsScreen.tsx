"use client"

import { useEffect, useState } from "react"
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { analyticsService } from "../services/analyticsService"

interface OperatorStat {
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

const screenWidth = Dimensions.get("window").width

export default function AnalyticsScreen() {
  const [operatorStats, setOperatorStats] = useState<OperatorStat[]>([])
  const [amountDist, setAmountDist] = useState<AmountDistribution[]>([])
  const [successRate, setSuccessRate] = useState<SuccessRateTrend[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedDays, setSelectedDays] = useState(30)

  const fetchData = async () => {
    try {
      const [operatorRes, amountRes, successRes] = await Promise.all([
        analyticsService.getOperatorStats(),
        analyticsService.getAmountDistribution(),
        analyticsService.getSuccessRateTrend(selectedDays),
      ])

      setOperatorStats(operatorRes)
      setAmountDist(amountRes)
      setSuccessRate(successRes)
    } catch (error) {
      console.error("Failed to fetch analytics", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [selectedDays])

  const onRefresh = () => {
    setRefreshing(true)
    fetchData()
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    )
  }

  const totalVolume = operatorStats.reduce((sum, op) => sum + Number.parseFloat(op.volume || "0"), 0)
  const totalRecharges = operatorStats.reduce((sum, op) => sum + op.count, 0)
  const avgSuccessRate =
    successRate.length > 0 ? (successRate.reduce((sum, item) => sum + item.rate, 0) / successRate.length).toFixed(1) : 0

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.periodSelector}>
        {[7, 30, 90].map((days) => (
          <TouchableOpacity
            key={days}
            style={[styles.periodBtn, selectedDays === days && styles.periodBtnActive]}
            onPress={() => setSelectedDays(days)}
          >
            <Text style={[styles.periodText, selectedDays === days && styles.periodTextActive]}>
              {days === 7 ? "7D" : days === 30 ? "30D" : "90D"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <MaterialCommunityIcons name="phone" size={24} color="#10b981" />
          <Text style={styles.summaryValue}>{totalRecharges}</Text>
          <Text style={styles.summaryLabel}>Recharges</Text>
        </View>

        <View style={styles.summaryCard}>
          <MaterialCommunityIcons name="currency-inr" size={24} color="#3b82f6" />
          <Text style={styles.summaryValue}>₹{totalVolume.toFixed(0)}</Text>
          <Text style={styles.summaryLabel}>Volume</Text>
        </View>

        <View style={styles.summaryCard}>
          <MaterialCommunityIcons name="percent" size={24} color="#8b5cf6" />
          <Text style={styles.summaryValue}>{avgSuccessRate}%</Text>
          <Text style={styles.summaryLabel}>Success Rate</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Operator Performance</Text>

        {operatorStats.length > 0 ? (
          operatorStats.map((operator, index) => {
            const percentage = (Number.parseFloat(operator.volume || "0") / totalVolume) * 100
            return (
              <View key={index} style={styles.operatorCard}>
                <View style={styles.operatorHeader}>
                  <View>
                    <Text style={styles.operatorName}>{operator.name}</Text>
                    <Text style={styles.operatorCount}>{operator.count} recharges</Text>
                  </View>
                  <Text style={styles.operatorVolume}>₹{Number.parseFloat(operator.volume || "0").toFixed(0)}</Text>
                </View>

                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max(percentage, 5)}%`,
                        backgroundColor:
                          index === 0 ? "#10b981" : index === 1 ? "#3b82f6" : index === 2 ? "#8b5cf6" : "#ec4899",
                      },
                    ]}
                  />
                </View>

                <View style={styles.operatorStats}>
                  <Text style={styles.statLabel}>Success: {operator.successful}</Text>
                  <Text style={styles.statLabel}>{percentage.toFixed(1)}% of volume</Text>
                </View>
              </View>
            )
          })
        ) : (
          <Text style={styles.emptyText}>No data available</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Amount Range Distribution</Text>

        {amountDist.length > 0 ? (
          <View style={styles.distributionGrid}>
            {amountDist.map((range, index) => {
              const maxVolume = Math.max(...amountDist.map((r) => Number.parseFloat(r.volume || "0")))
              const barHeight = (Number.parseFloat(range.volume || "0") / maxVolume) * 150

              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barChart}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          backgroundColor:
                            index === 0 ? "#10b981" : index === 1 ? "#3b82f6" : index === 2 ? "#8b5cf6" : "#ec4899",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{range.range}</Text>
                  <Text style={styles.barValue}>{range.count}</Text>
                </View>
              )
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>No data available</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Success Rate Trend</Text>

        <View style={styles.trendContainer}>
          {successRate.slice(0, 10).map((item, index) => (
            <View key={index} style={styles.trendItem}>
              <View style={styles.trendBar}>
                <View
                  style={[
                    styles.trendFill,
                    {
                      height: `${item.rate}%`,
                      backgroundColor: item.rate >= 95 ? "#10b981" : item.rate >= 80 ? "#f59e0b" : "#ef4444",
                    },
                  ]}
                />
              </View>
              <Text style={styles.trendLabel}>{new Date(item.date).getDate()}</Text>
              <Text style={styles.trendRate}>{item.rate.toFixed(0)}%</Text>
            </View>
          ))}
        </View>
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
    fontWeight: "600",
    color: "#6b7280",
  },
  periodTextActive: {
    color: "white",
  },
  summaryGrid: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 6,
  },
  summaryLabel: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 12,
  },
  operatorCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  operatorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  operatorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  operatorCount: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 2,
  },
  operatorVolume: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#10b981",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e5e7eb",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  operatorStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statLabel: {
    fontSize: 12,
    color: "#6b7280",
  },
  distributionGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 20,
    minHeight: 220,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  barContainer: {
    alignItems: "center",
    width: "22%",
  },
  barChart: {
    width: "100%",
    height: 150,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: "80%",
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 8,
    textAlign: "center",
  },
  barValue: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 4,
  },
  trendContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 16,
    justifyContent: "space-around",
    minHeight: 140,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  trendItem: {
    alignItems: "center",
    width: "9%",
  },
  trendBar: {
    width: "100%",
    height: 100,
    backgroundColor: "#f3f4f6",
    borderRadius: 4,
    justifyContent: "flex-end",
    alignItems: "center",
    overflow: "hidden",
  },
  trendFill: {
    width: "100%",
    borderRadius: 4,
  },
  trendLabel: {
    fontSize: 10,
    color: "#9ca3af",
    marginTop: 6,
  },
  trendRate: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 2,
  },
  emptyText: {
    textAlign: "center",
    color: "#9ca3af",
    paddingVertical: 40,
  },
})
