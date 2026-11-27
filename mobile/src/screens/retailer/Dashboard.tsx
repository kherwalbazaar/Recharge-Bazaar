"use client"

import { useCallback, useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useAuth } from "../../context/AuthContext"
import { rechargeService } from "../../services/rechargeService"
import { walletService } from "../../services/walletService"

interface RecentRecharge {
  id: number
  phone_number: string
  amount: number
  status: string
  plan_name?: string
  operator_name?: string
  plan?: {
    name?: string
    operator_name?: string
  }
  created_at: string
}

interface BillCategory {
  id: string
  label: string
  icon: keyof typeof MaterialCommunityIcons.glyphMap
  iconColor: string
  route?: "Recharge" | "Wallet" | "Analytics"
}

const { width: SCREEN_WIDTH } = Dimensions.get("window")
const BANNER_WIDTH = SCREEN_WIDTH - 68

const BILL_CATEGORIES: BillCategory[] = [
  { id: "recharge", label: "Recharge", icon: "cellphone", iconColor: "#047E8B", route: "Recharge" },
  { id: "electricity", label: "Electricity", icon: "file-document-outline", iconColor: "#16A34A", route: "Recharge" },
  { id: "gas", label: "Gas bill", icon: "gas-cylinder", iconColor: "#DC2626", route: "Recharge" },
  { id: "credit_card", label: "Credit card", icon: "credit-card-outline", iconColor: "#0284C7", route: "Wallet" },
  { id: "dth", label: "DTH", icon: "television", iconColor: "#047E8B", route: "Recharge" },
  { id: "more", label: "More", icon: "dots-horizontal", iconColor: "#047E8B" },
]

const MORE_SERVICES: Array<{
  id: string
  label: string
  icon: keyof typeof MaterialCommunityIcons.glyphMap
  color: string
}> = [
  { id: "broadband", label: "Broadband", icon: "wifi", color: "#047E8B" },
  { id: "water", label: "Water Bill", icon: "water-outline", color: "#0284C7" },
  { id: "fastag", label: "FASTag", icon: "car-outline", color: "#EA580C" },
  { id: "postpaid", label: "Postpaid", icon: "cellphone-sound", color: "#7C3AED" },
  { id: "landline", label: "Landline", icon: "phone-classic", color: "#059669" },
  { id: "insurance", label: "Insurance", icon: "shield-check-outline", color: "#DC2626" },
]

const AVATAR_PALETTE = [
  { bg: "#1E293B", text: "#FFFFFF" },
  { bg: "#0F766E", text: "#FFFFFF" },
  { bg: "#334155", text: "#FFFFFF" },
  { bg: "#B45309", text: "#FFFFFF" },
  { bg: "#4F46E5", text: "#FFFFFF" },
]

function getInitials(name?: string | null): string {
  if (!name) return "RB"
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function formatCurrency(value: string | number): string {
  const numeric = typeof value === "number" ? value : Number.parseFloat(value || "0")
  if (Number.isNaN(numeric)) return "0"
  return Number.isInteger(numeric) ? numeric.toLocaleString("en-IN") : numeric.toFixed(2)
}

export default function RetailerDashboard({ navigation }: any) {
  const { user } = useAuth()
  const insets = useSafeAreaInsets()

  const [walletBalance, setWalletBalance] = useState<string>("0")
  const [recentRecharges, setRecentRecharges] = useState<RecentRecharge[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [showMoreModal, setShowMoreModal] = useState(false)
  const [selectedTx, setSelectedTx] = useState<RecentRecharge | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const [balanceResult, historyResult] = await Promise.allSettled([
        walletService.getBalance(),
        rechargeService.getRechargeHistory(8),
      ])

      if (balanceResult.status === "fulfilled" && balanceResult.value?.balance != null) {
        setWalletBalance(String(balanceResult.value.balance))
      }
      if (historyResult.status === "fulfilled" && Array.isArray(historyResult.value)) {
        setRecentRecharges(historyResult.value)
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data", error)
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const onRefresh = () => {
    setRefreshing(true)
    fetchData()
  }

  const handleCategoryPress = (category: BillCategory) => {
    if (category.id === "more") {
      setShowMoreModal(true)
      return
    }
    if (category.route) {
      navigation.navigate(category.route, { category: category.label })
      return
    }
    Alert.alert(category.label, `${category.label} payments are available via Recharge.`)
  }

  if (showMoreModal) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor="#027A87" />
        <LinearGradient
          colors={["#027582", "#068896"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.morePageHeader, { paddingTop: Math.max(insets.top, 16) + 12 }]}
        >
          <TouchableOpacity onPress={() => setShowMoreModal(false)} style={styles.headerIconBtn}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.userName}>All Services</Text>
            <Text style={styles.welcomeLabel}>Recharge, utility bills & payments</Text>
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.morePageGrid}>
          {[...BILL_CATEGORIES.filter((c) => c.id !== "more"), ...MORE_SERVICES].map((svc) => (
            <TouchableOpacity
              key={svc.id}
              style={styles.billCard}
              activeOpacity={0.85}
              onPress={() => {
                setShowMoreModal(false)
                navigation.navigate("Recharge", { category: svc.label })
              }}
            >
              <View style={styles.billIconWrap}>
                <MaterialCommunityIcons
                  name={svc.icon}
                  size={26}
                  color={"iconColor" in svc ? svc.iconColor : svc.color}
                />
              </View>
              <Text style={styles.billLabel}>{svc.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#027A87" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#047E8B" colors={["#047E8B"]} />
        }
      >
        {/* Top Teal Header */}
        <LinearGradient
          colors={["#027582", "#068896"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerGradient, { paddingTop: Math.max(insets.top, 16) + 12 }]}
        >
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              style={styles.profileRow}
              activeOpacity={0.85}
              onPress={() => navigation.navigate("Profile")}
            >
              <View style={styles.avatarRing}>
                <Text style={styles.avatarInitials}>{getInitials(user?.name)}</Text>
              </View>
              <View style={styles.welcomeTextWrap}>
                <Text style={styles.welcomeLabel}>Welcome</Text>
                <Text style={styles.userName} numberOfLines={1}>
                  {user?.name || "Retailer"}
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerWalletPill}
                activeOpacity={0.85}
                onPress={() => navigation.navigate("Wallet")}
                accessibilityLabel="Wallet balance"
              >
                <Ionicons name="wallet-outline" size={15} color="#FFFFFF" />
                <Text style={styles.headerWalletText}>₹{formatCurrency(walletBalance)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={onRefresh}
                disabled={refreshing}
                accessibilityLabel="Refresh wallet balance"
              >
                {refreshing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="refresh" size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions Row */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={[styles.quickActionCard, styles.quickActionPeach]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("Recharge")}
          >
            <MaterialCommunityIcons name="cellphone" size={22} color="#C85342" />
            <Text style={[styles.quickActionText, styles.quickActionPeachText]}>{"Pay\ncontact"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionCard, styles.quickActionMint]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("Wallet")}
          >
            <MaterialCommunityIcons name="bank-outline" size={22} color="#056A75" />
            <Text style={[styles.quickActionText, styles.quickActionMintText]}>{"Add\nwallet"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionCard, styles.quickActionPeach]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("Analytics")}
          >
            <MaterialCommunityIcons name="account-arrow-right-outline" size={22} color="#C85342" />
            <Text style={[styles.quickActionText, styles.quickActionPeachText]}>{"Self\ntransfer"}</Text>
          </TouchableOpacity>
        </View>

        {/* Promo Banner Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bannerScrollContent}
          decelerationRate="fast"
          snapToInterval={BANNER_WIDTH + 12}
        >
          <LinearGradient
            colors={["#067985", "#24929E", "#5DB3BE"]}
            start={{ x: 0, y: 0.2 }}
            end={{ x: 1, y: 0.8 }}
            style={[styles.promoCard, { width: BANNER_WIDTH }]}
          >
            <View style={styles.promoLeft}>
              <Text style={styles.promoTitle}>{"Up to 5% commission\non bill & recharge\nevery day...."}</Text>
              <TouchableOpacity
                style={styles.promoBtn}
                activeOpacity={0.9}
                onPress={() => navigation.navigate("Recharge")}
              >
                <Text style={styles.promoBtnText}>Know more</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.promoArtWrap}>
              <View style={styles.coinGlowCircle} />
              <View style={styles.coinStackRight}>
                <View style={styles.coinChipTop}>
                  <Text style={styles.coinSymbol}>₹</Text>
                </View>
                <View style={styles.coinDisc} />
                <View style={styles.coinDisc} />
                <View style={styles.coinDisc} />
              </View>
              <View style={styles.coinStackSmall}>
                <View style={styles.coinDiscSmall} />
                <View style={styles.coinDiscSmall} />
              </View>
              <View style={[styles.sparkleDot, { top: 8, left: 10 }]} />
              <View style={[styles.sparkleDot, { top: 20, right: 6 }]} />
              <View style={[styles.sparkleDot, { bottom: 14, left: 4 }]} />
            </View>
          </LinearGradient>

          <LinearGradient
            colors={["#A8434A", "#CA656B", "#E28E93"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.promoCard, { width: BANNER_WIDTH }]}
          >
            <View style={styles.promoLeft}>
              <Text style={styles.promoTitle}>{"Instant wallet top-up\nwith zero extra fee\non UPI...."}</Text>
              <TouchableOpacity
                style={styles.promoBtn}
                activeOpacity={0.9}
                onPress={() => navigation.navigate("Wallet")}
              >
                <Text style={[styles.promoBtnText, { color: "#A8434A" }]}>Add money</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.promoArtWrap}>
              <MaterialCommunityIcons name="wallet-giftcard" size={62} color="rgba(255,255,255,0.9)" />
            </View>
          </LinearGradient>
        </ScrollView>

        {/* Recharge and pay bill Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recharge and pay bill</Text>

          <View style={styles.billGrid}>
            {BILL_CATEGORIES.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.billCard}
                activeOpacity={0.85}
                onPress={() => handleCategoryPress(item)}
              >
                <View style={styles.billIconWrap}>
                  <MaterialCommunityIcons name={item.icon} size={28} color={item.iconColor} />
                </View>
                <Text style={styles.billLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Transaction Row */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Recent transaction</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Analytics")}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recentScroll}>
            {recentRecharges.length > 0 ? (
              recentRecharges.map((tx, index) => {
                const palette = AVATAR_PALETTE[index % AVATAR_PALETTE.length]
                const shortPhone = tx.phone_number ? `••${tx.phone_number.slice(-4)}` : `#${tx.id}`
                return (
                  <TouchableOpacity
                    key={tx.id}
                    style={styles.recentItem}
                    activeOpacity={0.85}
                    onPress={() => setSelectedTx(tx)}
                  >
                    <View style={[styles.recentAvatar, { backgroundColor: palette.bg }]}>
                      <Text style={[styles.recentAvatarText, { color: palette.text }]}>
                        {getInitials(tx.operator_name || tx.plan?.operator_name || tx.plan_name || tx.plan?.name || "RM")}
                      </Text>
                    </View>
                    <Text style={styles.recentName} numberOfLines={1}>
                      {shortPhone}
                    </Text>
                    <Text style={styles.recentAmount}>₹{formatCurrency(tx.amount)}</Text>
                  </TouchableOpacity>
                )
              })
            ) : (
              <TouchableOpacity
                style={styles.emptyRecentCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate("Recharge")}
              >
                <View style={styles.emptyRecentIcon}>
                  <Ionicons name="add" size={24} color="#047E8B" />
                </View>
                <View style={styles.emptyRecentCopy}>
                  <Text style={styles.emptyRecentTitle}>No recent transactions yet</Text>
                  <Text style={styles.emptyRecentSubtitle}>Tap here to start your first mobile recharge</Text>
                </View>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Transaction Detail Modal */}
      <Modal
        visible={!!selectedTx}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTx(null)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.txModalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Transaction Details</Text>
              <TouchableOpacity onPress={() => setSelectedTx(null)}>
                <Ionicons name="close" size={22} color="#111827" />
              </TouchableOpacity>
            </View>
            {selectedTx && (
              <>
                <Text style={styles.txModalAmount}>₹{formatCurrency(selectedTx.amount)}</Text>
                <Text style={styles.txModalPlan}>{selectedTx.plan_name || selectedTx.plan?.name || "Mobile Recharge"}</Text>
                <Text style={styles.txModalMeta}>Number: {selectedTx.phone_number}</Text>
                <Text style={styles.txModalMeta}>Status: {selectedTx.status.toUpperCase()}</Text>
                <TouchableOpacity
                  style={styles.repeatBtn}
                  onPress={() => {
                    setSelectedTx(null)
                    navigation.navigate("Recharge")
                  }}
                >
                  <Text style={styles.repeatBtnText}>Repeat Recharge</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F8F9",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerGradient: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  morePageHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  morePageGrid: {
    padding: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  avatarRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.65)",
  },
  avatarInitials: {
    fontSize: 15,
    fontWeight: "700",
    color: "#027582",
  },
  welcomeTextWrap: {
    marginLeft: 12,
    flex: 1,
  },
  welcomeLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.88)",
    fontWeight: "500",
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerWalletPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.32)",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 18,
  },
  headerWalletText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    marginTop: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    paddingVertical: 0,
  },
  quickActionsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 6,
  },
  quickActionPeach: {
    backgroundColor: "#FFDAD2",
  },
  quickActionMint: {
    backgroundColor: "#BCE3E7",
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 15,
  },
  quickActionPeachText: {
    color: "#B44737",
  },
  quickActionMintText: {
    color: "#055E68",
  },
  bannerScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 12,
  },
  promoCard: {
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 138,
    overflow: "hidden",
  },
  promoLeft: {
    flex: 1,
    paddingRight: 10,
  },
  promoTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 21,
    marginBottom: 14,
  },
  promoBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  promoBtnText: {
    color: "#067985",
    fontSize: 13,
    fontWeight: "700",
  },
  promoArtWrap: {
    width: 92,
    height: 98,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  coinGlowCircle: {
    position: "absolute",
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  coinStackRight: {
    alignItems: "center",
    marginLeft: 12,
  },
  coinChipTop: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#0C6370",
    borderWidth: 2,
    borderColor: "#A6E4EA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  coinSymbol: {
    color: "#A6E4EA",
    fontWeight: "800",
    fontSize: 15,
  },
  coinDisc: {
    width: 34,
    height: 9,
    borderRadius: 6,
    backgroundColor: "#9AE0E7",
    borderBottomWidth: 2,
    borderBottomColor: "#0C6370",
    marginTop: -2,
  },
  coinStackSmall: {
    position: "absolute",
    bottom: 8,
    left: 6,
    alignItems: "center",
  },
  coinDiscSmall: {
    width: 26,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#B7EBF0",
    borderBottomWidth: 2,
    borderBottomColor: "#0C6370",
    marginTop: -2,
  },
  sparkleDot: {
    position: "absolute",
    width: 7,
    height: 4,
    borderRadius: 3,
    backgroundColor: "#E0F7FA",
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 18,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#047E8B",
    marginBottom: 12,
  },
  billGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  billCard: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#0F172A",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  billIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#F3F8F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  billLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1F2937",
    textAlign: "center",
  },
  recentScroll: {
    gap: 14,
    paddingRight: 16,
  },
  recentItem: {
    alignItems: "center",
    width: 68,
  },
  recentAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  recentAvatarText: {
    fontSize: 16,
    fontWeight: "700",
  },
  recentName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1F2937",
  },
  recentAmount: {
    fontSize: 11,
    color: "#047E8B",
    fontWeight: "600",
  },
  emptyRecentCard: {
    width: SCREEN_WIDTH - 32,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyRecentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E0F2F4",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyRecentCopy: {
    flex: 1,
  },
  emptyRecentTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  emptyRecentSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  moreGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  moreCard: {
    width: "31%",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  moreLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1F2937",
  },
  txModalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
  },
  txModalAmount: {
    fontSize: 28,
    fontWeight: "800",
    color: "#047E8B",
    marginBottom: 4,
  },
  txModalPlan: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  txModalMeta: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 4,
  },
  repeatBtn: {
    marginTop: 14,
    backgroundColor: "#047E8B",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  repeatBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
})
