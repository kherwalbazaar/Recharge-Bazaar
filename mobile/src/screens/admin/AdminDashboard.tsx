"use client"

import { useEffect, useState } from "react"
import { StyleSheet, View, Text, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useAuth } from "../../context/AuthContext"
import { adminService } from "../../services/adminService"

interface Analytics {
  total_distributors: number
  total_retailers: number
  total_recharges: number
  total_volume: string
}

export default function AdminDashboard({ navigation }: any) {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      const data = await adminService.getAnalytics()
      setAnalytics(data)
    } catch (error) {
      console.error("Failed to fetch analytics", error)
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
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>System Overview</Text>
          <Text style={styles.name}>{user?.name}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Master Admin</Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate("Distributors")}>
          <MaterialCommunityIcons name="account-multiple" size={28} color="white" />
          <Text style={styles.actionLabel}>Manage Distributors</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate("Analytics")}>
          <MaterialCommunityIcons name="chart-line" size={28} color="white" />
          <Text style={styles.actionLabel}>View Analytics</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.analyticsGrid}>
        <View style={styles.analyticsCard}>
          <MaterialCommunityIcons name="account-multiple" size={28} color="#10b981" />
          <Text style={styles.analyticsValue}>{analytics?.total_distributors || 0}</Text>
          <Text style={styles.analyticsLabel}>Distributors</Text>
        </View>

        <View style={styles.analyticsCard}>
          <MaterialCommunityIcons name="account-tie" size={28} color="#3b82f6" />
          <Text style={styles.analyticsValue}>{analytics?.total_retailers || 0}</Text>
          <Text style={styles.analyticsLabel}>Retailers</Text>
        </View>

        <View style={styles.analyticsCard}>
          <MaterialCommunityIcons name="phone" size={28} color="#8b5cf6" />
          <Text style={styles.analyticsValue}>{analytics?.total_recharges || 0}</Text>
          <Text style={styles.analyticsLabel}>Total Recharges</Text>
        </View>

        <View style={styles.analyticsCard}>
          <MaterialCommunityIcons name="trending-up" size={28} color="#ec4899" />
          <Text style={styles.analyticsValue}>₹{Number.parseFloat(analytics?.total_volume || "0").toFixed(0)}</Text>
          <Text style={styles.analyticsLabel}>Network Volume</Text>
        </View>
      </View>

      <View style={styles.systemHealth}>
        <Text style={styles.sectionTitle}>System Health</Text>
        <View style={styles.healthItem}>
          <View style={styles.healthIndicator} />
          <View style={styles.healthInfo}>
            <Text style={styles.healthLabel}>Network Status</Text>
            <Text style={styles.healthValue}>All Systems Operational</Text>
          </View>
          <MaterialCommunityIcons name="check-circle" size={24} color="#10b981" />
        </View>

        <View style={styles.healthItem}>
          <View style={[styles.healthIndicator, { backgroundColor: "#10b981" }]} />
          <View style={styles.healthInfo}>
            <Text style={styles.healthLabel}>Data Sync</Text>
            <Text style={styles.healthValue}>Last updated: now</Text>
          </View>
          <MaterialCommunityIcons name="check-circle" size={24} color="#10b981" />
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
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  greeting: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  badge: {
    backgroundColor: "#ede9fe",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8b5cf6",
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: "#8b5cf6",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
  },
  analyticsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  analyticsCard: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  analyticsValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 8,
  },
  analyticsLabel: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
    textAlign: "center",
  },
  systemHealth: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 12,
  },
  healthItem: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  healthIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10b981",
    marginRight: 12,
  },
  healthInfo: {
    flex: 1,
  },
  healthLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  healthValue: {
    fontSize: 12,
    color: "#9ca3af",
  },
})
