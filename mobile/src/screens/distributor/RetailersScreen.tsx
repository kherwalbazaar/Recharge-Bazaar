"use client"

import { useEffect, useState } from "react"
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { distributorService } from "../../services/distributorService"

interface Retailer {
  id: number
  name: string
  email: string
  phone: string
  status: string
  total_recharges: number
  total_volume: string
}

export default function RetailersScreen({ navigation }: any) {
  const [retailers, setRetailers] = useState<Retailer[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchRetailers = async () => {
    try {
      const data = await distributorService.getRetailers()
      setRetailers(data)
    } catch (error) {
      console.error("Failed to fetch retailers", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchRetailers()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchRetailers()
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    )
  }

  return (
    <FlatList
      data={retailers}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.container}
      keyExtractor={(item) => item.id.toString()}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="account-multiple-outline" size={48} color="#d1d5db" />
          <Text style={styles.emptyText}>No retailers yet</Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.retailerCard}
          onPress={() =>
            navigation.navigate("RetailerDetail", {
              retailerId: item.id,
              retailerName: item.name,
            })
          }
        >
          <View style={styles.cardHeader}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.retailerName}>{item.name}</Text>
              <Text style={styles.retailerEmail}>{item.email}</Text>
            </View>
            <View style={[styles.statusBadge, item.status === "active" ? styles.statusActive : styles.statusInactive]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>

          <View style={styles.cardStats}>
            <View style={styles.stat}>
              <MaterialCommunityIcons name="phone" size={16} color="#9ca3af" />
              <Text style={styles.statText}>{item.total_recharges} recharges</Text>
            </View>
            <View style={styles.stat}>
              <MaterialCommunityIcons name="currency-inr" size={16} color="#9ca3af" />
              <Text style={styles.statText}>₹{Number.parseFloat(item.total_volume || "0").toFixed(0)}</Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f9fafb",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "500",
  },
  retailerCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#d1fae5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#10b981",
  },
  cardInfo: {
    flex: 1,
  },
  retailerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  retailerEmail: {
    fontSize: 12,
    color: "#9ca3af",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusActive: {
    backgroundColor: "#d1fae5",
  },
  statusInactive: {
    backgroundColor: "#fee2e2",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10b981",
  },
  cardStats: {
    flexDirection: "row",
    gap: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statText: {
    fontSize: 12,
    color: "#6b7280",
  },
})
