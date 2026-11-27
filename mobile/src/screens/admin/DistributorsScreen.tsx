"use client"

import { useEffect, useState } from "react"
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { adminService } from "../../services/adminService"

interface Distributor {
  id: number
  name: string
  email: string
  phone: string
  status: string
  total_retailers: number
  total_recharges: number
  total_volume: string
}

export default function DistributorsScreen() {
  const [distributors, setDistributors] = useState<Distributor[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "" })
  const [submitting, setSubmitting] = useState(false)

  const fetchDistributors = async () => {
    try {
      const data = await adminService.getDistributors()
      setDistributors(data)
    } catch (error) {
      console.error("Failed to fetch distributors", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDistributors()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchDistributors()
  }

  const handleAddDistributor = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      Alert.alert("Error", "All fields are required")
      return
    }

    setSubmitting(true)
    try {
      await adminService.createDistributor(formData)
      Alert.alert("Success", "Distributor created successfully")
      setFormData({ name: "", email: "", phone: "", password: "" })
      setShowAddModal(false)
      fetchDistributors()
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.error || "Failed to create distributor")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#8b5cf6" />
      </View>
    )
  }

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Distributors</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
          <MaterialCommunityIcons name="plus" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={distributors}
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.distributorCard}>
            <View style={styles.cardHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.distributorName}>{item.name}</Text>
                <Text style={styles.distributorEmail}>{item.email}</Text>
              </View>
              <View
                style={[styles.statusBadge, item.status === "active" ? styles.statusActive : styles.statusInactive]}
              >
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>

            <View style={styles.cardStats}>
              <View style={styles.stat}>
                <MaterialCommunityIcons name="account-tie" size={16} color="#9ca3af" />
                <Text style={styles.statText}>{item.total_retailers} retailers</Text>
              </View>
              <View style={styles.stat}>
                <MaterialCommunityIcons name="phone" size={16} color="#9ca3af" />
                <Text style={styles.statText}>{item.total_recharges} recharges</Text>
              </View>
              <View style={styles.stat}>
                <MaterialCommunityIcons name="currency-inr" size={16} color="#9ca3af" />
                <Text style={styles.statText}>₹{Number.parseFloat(item.total_volume || "0").toFixed(0)}</Text>
              </View>
            </View>
          </View>
        )}
      />

      <Modal visible={showAddModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Distributor</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Name"
              value={formData.name}
              onChangeText={(value) => setFormData({ ...formData, name: value })}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="Email"
              value={formData.email}
              onChangeText={(value) => setFormData({ ...formData, email: value })}
              keyboardType="email-address"
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="Phone"
              value={formData.phone}
              onChangeText={(value) => setFormData({ ...formData, phone: value })}
              keyboardType="phone-pad"
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              value={formData.password}
              onChangeText={(value) => setFormData({ ...formData, password: value })}
              secureTextEntry
              editable={!submitting}
            />

            <TouchableOpacity
              style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
              onPress={handleAddDistributor}
              disabled={submitting}
            >
              <Text style={styles.submitBtnText}>{submitting ? "Creating..." : "Create"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  addBtn: {
    backgroundColor: "#8b5cf6",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flexGrow: 1,
    backgroundColor: "#f9fafb",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  distributorCard: {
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
    backgroundColor: "#ede9fe",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8b5cf6",
  },
  cardInfo: {
    flex: 1,
  },
  distributorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  distributorEmail: {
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
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    backgroundColor: "white",
    color: "#111827",
    fontSize: 14,
  },
  submitBtn: {
    backgroundColor: "#8b5cf6",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
})
