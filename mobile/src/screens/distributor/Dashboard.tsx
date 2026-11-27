"use client"

import { useEffect, useState } from "react"
import { StyleSheet, View, Text, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useAuth } from "../../context/AuthContext"
import { distributorService } from "../../services/distributorService"

interface Stats {
  total_retailers: number
  total_recharges: number
  total_volume: string
  pending_commissions: string
  paid_commissions: string
}

export default function DistributorDashboard({ navigation }: any) {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      const data = await distributorService.getNetworkStats()
      setStats(data)
    } catch (error) {
      console.error("Failed to fetch stats", error)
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

  const totalCommissions = (
    Number.parseFloat(stats?.pending_commissions || "0") + Number.parseFloat(stats?.paid_commissions || "0")
  ).toFixed(2)

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Network Overview</Text>
          <Text style={styles.name}>{user?.name}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Distributor</Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate("Retailers")}>
          <MaterialCommunityIcons name="account-multiple" size={28} color="white" />
          <Text style={styles.actionLabel}>Manage Retailers</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate("Commissions")}>
          <MaterialCommunityIcons name="percent" size={28} color="white" />
          <Text style={styles.actionLabel}>Commission Reports</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="account-multiple" size={24} color="#10b981" />
          <Text style={styles.statValue}>{stats?.total_retailers || 0}</Text>
          <Text style={styles.statLabel}>Active Retailers</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialCommunityIcons name="phone" size={24} color="#3b82f6" />
          <Text style={styles.statValue}>{stats?.total_recharges || 0}</Text>
          <Text style={styles.statLabel}>Total Recharges</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialCommunityIcons name="currency-inr" size={24} color="#8b5cf6" />
          <Text style={styles.statValue}>₹{Number.parseFloat(stats?.total_volume || "0").toFixed(0)}</Text>
          <Text style={styles.statLabel}>Network Volume</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialCommunityIcons name="trending-up" size={24} color="#ec4899" />
          <Text style={styles.statValue}>₹{totalCommissions}</Text>
          <Text style={styles.statLabel}>Total Commissions</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Commission Breakdown</Text>
        </View>

        <View style={styles.commissionCard}>
          <View style={styles.commissionRow}>
            <View style={styles.commissionLeft}>
              <MaterialCommunityIcons name="clock-outline" size={20} color="#f59e0b" />
              <Text style={styles.commissionLabel}>Pending</Text>
            </View>
            <Text style={styles.commissionAmount}>
              ₹{Number.parseFloat(stats?.pending_commissions || "0").toFixed(2)}
            </Text>
          </View>

          <View style={styles.commissionDivider} />

          <View style={styles.commissionRow}>
            <View style={styles.commissionLeft}>
              <MaterialCommunityIcons name="check-circle" size={20} color="#10b981" />
              <Text style={styles.commissionLabel}>Paid</Text>
            </View>
            <Text style={styles.commissionAmount}>₹{Number.parseFloat(stats?.paid_commissions || "0").toFixed(2)}</Text>
          </View>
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
    backgroundColor: "#dbeafe",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3b82f6",
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: "#3b82f6",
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  statCard: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  commissionCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  commissionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  commissionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  commissionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginLeft: 8,
  },
  commissionAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#10b981",
  },
  commissionDivider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 12,
  },
})
