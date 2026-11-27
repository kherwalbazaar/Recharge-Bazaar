"use client"

import { useEffect, useState } from "react"
import { StyleSheet, View, Text, ScrollView, ActivityIndicator } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { distributorService } from "../../services/distributorService"

interface Performance {
  total_transactions: number
  successful: number
  failed: number
  total_volume: string
  average_transaction: string
  last_transaction: string
}

export default function RetailerDetailScreen({ route }: any) {
  const { retailerId, retailerName } = route.params
  const [performance, setPerformance] = useState<Performance | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const data = await distributorService.getRetailerPerformance(retailerId)
        setPerformance(data)
      } catch (error) {
        console.error("Failed to fetch performance", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPerformance()
  }, [retailerId])

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    )
  }

  const successRate = performance ? ((performance.successful / performance.total_transactions) * 100).toFixed(1) : 0

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{retailerName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.retailerName}>{retailerName}</Text>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricCard}>
          <MaterialCommunityIcons name="phone" size={24} color="#10b981" />
          <Text style={styles.metricValue}>{performance?.total_transactions || 0}</Text>
          <Text style={styles.metricLabel}>Total Transactions</Text>
        </View>

        <View style={styles.metricCard}>
          <MaterialCommunityIcons name="check-circle" size={24} color="#3b82f6" />
          <Text style={styles.metricValue}>{performance?.successful || 0}</Text>
          <Text style={styles.metricLabel}>Successful</Text>
        </View>

        <View style={styles.metricCard}>
          <MaterialCommunityIcons name="close-circle" size={24} color="#ef4444" />
          <Text style={styles.metricValue}>{performance?.failed || 0}</Text>
          <Text style={styles.metricLabel}>Failed</Text>
        </View>

        <View style={styles.metricCard}>
          <MaterialCommunityIcons name="percent" size={24} color="#8b5cf6" />
          <Text style={styles.metricValue}>{successRate}%</Text>
          <Text style={styles.metricLabel}>Success Rate</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Financial Summary</Text>
        <View style={styles.summaryItem}>
          <View style={styles.summaryLeft}>
            <MaterialCommunityIcons name="currency-inr" size={20} color="#10b981" />
            <Text style={styles.summaryLabel}>Total Volume</Text>
          </View>
          <Text style={styles.summaryValue}>₹{Number.parseFloat(performance?.total_volume || "0").toFixed(2)}</Text>
        </View>

        <View style={styles.summaryItem}>
          <View style={styles.summaryLeft}>
            <MaterialCommunityIcons name="calculator" size={20} color="#3b82f6" />
            <Text style={styles.summaryLabel}>Average Transaction</Text>
          </View>
          <Text style={styles.summaryValue}>
            ₹{Number.parseFloat(performance?.average_transaction || "0").toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity</Text>
        <View style={styles.activityItem}>
          <MaterialCommunityIcons name="clock" size={20} color="#9ca3af" />
          <Text style={styles.activityText}>
            Last transaction: {new Date(performance?.last_transaction || "").toLocaleDateString()}
          </Text>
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
  header: {
    alignItems: "center",
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#d1fae5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#10b981",
  },
  retailerName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
    textAlign: "center",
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
  summaryItem: {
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
  summaryLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111827",
    marginLeft: 8,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#10b981",
  },
  activityItem: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  activityText: {
    fontSize: 14,
    color: "#6b7280",
    marginLeft: 12,
  },
})
