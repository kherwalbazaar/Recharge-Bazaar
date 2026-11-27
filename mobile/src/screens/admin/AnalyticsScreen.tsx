"use client"

import { useEffect, useState } from "react"
import { StyleSheet, View, Text, ScrollView, ActivityIndicator, RefreshControl } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { adminService } from "../../services/adminService"

interface OperatorStat {
  name: string
  count: number
  volume: string
}

export default function AnalyticsScreen() {
  const [operatorStats, setOperatorStats] = useState<OperatorStat[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchAnalytics = async () => {
    try {
      const data = await adminService.getOperatorAnalytics()
      setOperatorStats(data)
    } catch (error) {
      console.error("Failed to fetch analytics", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchAnalytics()
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#8b5cf6" />
      </View>
    )
  }

  const totalVolume = operatorStats.reduce((sum, stat) => sum + Number.parseFloat(stat.volume || "0"), 0)
  const totalRecharges = operatorStats.reduce((sum, stat) => sum + stat.count, 0)

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.summarySection}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <MaterialCommunityIcons name="phone" size={24} color="#8b5cf6" />
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Total Recharges</Text>
              <Text style={styles.summaryValue}>{totalRecharges}</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <MaterialCommunityIcons name="trending-up" size={24} color="#8b5cf6" />
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Network Volume</Text>
              <Text style={styles.summaryValue}>₹{totalVolume.toFixed(0)}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Volume by Operator</Text>

        {operatorStats.length > 0 ? (
          operatorStats.map((operator, index) => {
            const percentage = (Number.parseFloat(operator.volume || "0") / totalVolume) * 100
            return (
              <View key={index} style={styles.operatorCard}>
                <View style={styles.operatorHeader}>
                  <Text style={styles.operatorName}>{operator.name}</Text>
                  <Text style={styles.operatorVolume}>₹{Number.parseFloat(operator.volume || "0").toFixed(0)}</Text>
                </View>

                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${percentage}%`,
                        backgroundColor: percentage > 50 ? "#10b981" : percentage > 25 ? "#3b82f6" : "#8b5cf6",
                      },
                    ]}
                  />
                </View>

                <View style={styles.operatorStats}>
                  <Text style={styles.operatorCount}>{operator.count} recharges</Text>
                  <Text style={styles.operatorPercent}>{percentage.toFixed(1)}% of volume</Text>
                </View>
              </View>
            )
          })
        ) : (
          <Text style={styles.emptyText}>No operator data available</Text>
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
  summarySection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  summaryCard: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  summaryLeft: {
    flexDirection: "row",
    alignItems: "center",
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
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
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
    alignItems: "center",
    marginBottom: 12,
  },
  operatorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  operatorVolume: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#8b5cf6",
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e5e7eb",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  operatorStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  operatorCount: {
    fontSize: 12,
    color: "#6b7280",
  },
  operatorPercent: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },
  emptyText: {
    textAlign: "center",
    color: "#9ca3af",
    paddingVertical: 40,
  },
})
