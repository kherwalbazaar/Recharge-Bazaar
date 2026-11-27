"use client"

import { useState } from "react"
import { StyleSheet, View, Text, TouchableOpacity, Alert, ActivityIndicator } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useAuth } from "../context/AuthContext"

export default function ProfileScreen() {
  const { user, logout } = useAuth()
  const [loading, setLoading] = useState(false)

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          setLoading(true)
          try {
            await logout()
          } catch (error) {
            Alert.alert("Error", "Logout failed")
          } finally {
            setLoading(false)
          }
        },
      },
    ])
  }

  return (
    <View style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="account" size={48} color="#10b981" />
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>{user?.role?.toUpperCase()}</Text>
      </View>

      <TouchableOpacity style={styles.menuItem}>
        <MaterialCommunityIcons name="account-edit" size={24} color="#666" />
        <Text style={styles.menuText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem}>
        <MaterialCommunityIcons name="lock" size={24} color="#666" />
        <Text style={styles.menuText}>Change Password</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem}>
        <MaterialCommunityIcons name="help-circle" size={24} color="#666" />
        <Text style={styles.menuText}>Help & Support</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.menuItem, styles.logoutButton]} onPress={handleLogout} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#ef4444" />
        ) : (
          <>
            <MaterialCommunityIcons name="logout" size={24} color="#ef4444" />
            <Text style={[styles.menuText, styles.logoutText]}>Logout</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 24,
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 8,
  },
  role: {
    fontSize: 12,
    color: "#10b981",
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#d1fae5",
    borderRadius: 4,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: "white",
    borderRadius: 8,
    marginBottom: 8,
  },
  menuText: {
    fontSize: 16,
    color: "#111827",
    marginLeft: 12,
    flex: 1,
  },
  logoutButton: {
    marginTop: 16,
  },
  logoutText: {
    color: "#ef4444",
  },
})
