"use client"

import React, { useEffect, useRef, useState } from "react"
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Flame,
  History,
  Home,
  Landmark,
  LogOut,
  Mail,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Smartphone,
  Sparkles,
  Tv,
  User,
  UserCheck,
  Wallet,
  X,
  Zap,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react"
import { MoreServicesPage } from "@/components/more-services-page"
import { OnboardingScreens, ONBOARDING_STORAGE_KEY } from "@/components/onboarding-screens"
import {
  AuthOnboardingFlow,
  USER_PROFILE_STORAGE_KEY,
  type UserProfileData,
} from "@/components/auth-onboarding-flow"
import {
  RechargeFlow,
  type CompletedRecharge,
  type NetworkProvider,
  type RechargePlan,
} from "@/components/recharge-flow"
import {
  ElectricityFlow,
  type CompletedElectricityPayment,
  type ElectricityBill,
  type ElectricityProvider,
} from "@/components/electricity-flow"
import {
  DthFlow,
  type CompletedDthRecharge,
  type DthPlan,
  type DthProvider,
} from "@/components/dth-flow"
import {
  AddWalletFlow,
  type CompletedWalletTopup,
  type PaymentChannelOption,
  type PaymentMethodOption,
} from "@/components/add-wallet-flow"

type TabKey = "home" | "bills" | "wallet" | "profile"

interface Transaction {
  id: number
  name: string
  initials: string
  phone: string
  category: string
  amount: number
  type: "debit" | "credit"
  status: "success" | "pending"
  time: string
  avatarBg: string
}

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    name: "Aarav Sharma",
    initials: "AS",
    phone: "9876543210",
    category: "Jio Prepaid",
    amount: 299,
    type: "debit",
    status: "success",
    time: "Today, 11:42 AM",
    avatarBg: "bg-slate-800",
  },
  {
    id: 2,
    name: "Priya Nair",
    initials: "PN",
    phone: "9820112233",
    category: "Airtel 5G",
    amount: 666,
    type: "debit",
    status: "success",
    time: "Today, 10:15 AM",
    avatarBg: "bg-teal-700",
  },
  {
    id: 3,
    name: "Wallet Top-up",
    initials: "WT",
    phone: "UPI Auto",
    category: "UPI Add Money",
    amount: 5000,
    type: "credit",
    status: "success",
    time: "Yesterday, 6:30 PM",
    avatarBg: "bg-emerald-700",
  },
  {
    id: 4,
    name: "Rohan Verma",
    initials: "RV",
    phone: "9123456789",
    category: "Tata Play DTH",
    amount: 450,
    type: "debit",
    status: "success",
    time: "Yesterday, 3:10 PM",
    avatarBg: "bg-amber-700",
  },
  {
    id: 5,
    name: "Sneha Patel",
    initials: "SP",
    phone: "9988776655",
    category: "Electricity Bill",
    amount: 1280,
    type: "debit",
    status: "pending",
    time: "25 Nov, 4:05 PM",
    avatarBg: "bg-indigo-700",
  },
]

const BILL_SERVICES = [
  { id: "Recharge", label: "Recharge", icon: Smartphone, color: "text-[#047E8B]", bg: "bg-[#EEF7F8]" },
  { id: "Electricity", label: "Electricity", icon: Zap, color: "text-emerald-600", bg: "bg-emerald-50" },
  { id: "Gas bill", label: "Gas bill", icon: Flame, color: "text-rose-600", bg: "bg-rose-50" },
  { id: "Credit card", label: "Credit card", icon: CreditCard, color: "text-sky-600", bg: "bg-sky-50" },
  { id: "DTH", label: "DTH", icon: Tv, color: "text-[#047E8B]", bg: "bg-[#EEF7F8]" },
  { id: "More", label: "More", icon: MoreHorizontal, color: "text-[#047E8B]", bg: "bg-[#EEF7F8]" },
]

export function RechargeHomeApp() {
  const [activeTab, setActiveTab] = useState<TabKey>("home")
  const [balance, setBalance] = useState<number>(12450)
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS)

  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false)
  const [isRefreshingLedger, setIsRefreshingLedger] = useState(false)
  const [showMorePage, setShowMorePage] = useState(false)
  const [showPromoModal, setShowPromoModal] = useState(false)
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)

  // Dedicated 4-step Recharge Flow state
  const [showRechargeFlow, setShowRechargeFlow] = useState(false)
  const [rechargeInitialPhone, setRechargeInitialPhone] = useState("")

  // Dedicated 4-step Electricity Flow state
  const [showElectricityFlow, setShowElectricityFlow] = useState(false)
  const [electricityInitialConsumer, setElectricityInitialConsumer] = useState("")

  // Dedicated 4-step DTH Flow state
  const [showDthFlow, setShowDthFlow] = useState(false)
  const [dthInitialSubscriber, setDthInitialSubscriber] = useState("")

  // Other Bill Pay Modal state
  const [rechargeServiceLabel, setRechargeServiceLabel] = useState<string | null>(null)
  const [phoneInput, setPhoneInput] = useState("")
  const [customAmount, setCustomAmount] = useState("")

  // Dedicated Onboarding, Login/Profile Setup & Navbar visibility state
  const [showAddMoney, setShowAddMoney] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [showAuthFlow, setShowAuthFlow] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editName, setEditName] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [editAddress, setEditAddress] = useState("")
  const [showNavbar, setShowNavbar] = useState(true)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const hasLoadedLocalData = useRef(false)

  const handleMainScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop
    setShowNavbar((prev) => {
      if (prev && scrollTop > 36) return false
      if (!prev && scrollTop <= 20) return true
      return prev
    })
  }

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab)
    setShowNavbar(true)
    scrollContainerRef.current?.scrollTo({ top: 0 })
  }

  useEffect(() => {
    try {
      const savedBalance = window.localStorage.getItem("recharge_bazaar_wallet_balance")
      if (savedBalance !== null && !Number.isNaN(Number(savedBalance))) {
        setBalance(Number(savedBalance))
      }

      const savedTransactions = window.localStorage.getItem("recharge_bazaar_transactions")
      if (savedTransactions) {
        const parsedTx = JSON.parse(savedTransactions)
        if (Array.isArray(parsedTx)) {
          setTransactions(parsedTx)
        }
      }

      const savedProfileRaw = window.localStorage.getItem(USER_PROFILE_STORAGE_KEY)
      let parsedProfile: UserProfileData | null = null
      if (savedProfileRaw) {
        parsedProfile = JSON.parse(savedProfileRaw) as UserProfileData
        setUserProfile(parsedProfile)
      }

      const completed = window.localStorage.getItem(ONBOARDING_STORAGE_KEY)
      if (completed !== "true") {
        setShowOnboarding(true)
      } else if (!parsedProfile) {
        setShowAuthFlow(true)
      }
    } catch {
      // Ignore storage read error
    } finally {
      hasLoadedLocalData.current = true
    }
  }, [])

  useEffect(() => {
    if (!hasLoadedLocalData.current) return
    try {
      window.localStorage.setItem("recharge_bazaar_wallet_balance", String(balance))
      window.localStorage.setItem("recharge_bazaar_transactions", JSON.stringify(transactions))
    } catch {
      // Ignore storage write error
    }
  }, [balance, transactions])

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
    if (!userProfile) {
      setShowAuthFlow(true)
    }
  }

  const handleAuthComplete = (profile: UserProfileData) => {
    try {
      window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile))
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true")
    } catch {
      // Ignore storage write error
    }
    setUserProfile(profile)
    setShowAuthFlow(false)
    switchTab("home")
    showToast(`Welcome, ${profile.name}!`)
  }

  const handleOpenEditProfile = () => {
    setEditName(userProfile?.name || "")
    setEditEmail(userProfile?.email || "")
    setEditAddress(userProfile?.address || "")
    setIsEditingProfile(true)
  }

  const handleSaveEditedProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editName.trim() || !editEmail.trim() || !editAddress.trim()) {
      showToast("Please fill name, Gmail and address")
      return
    }
    const updated: UserProfileData = {
      phone: userProfile?.phone || "9876543210",
      name: editName.trim(),
      email: editEmail.trim(),
      address: editAddress.trim(),
    }
    try {
      window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // Ignore storage write error
    }
    setUserProfile(updated)
    setIsEditingProfile(false)
    showToast("Profile updated!")
  }

  const handleLogoutReset = () => {
    try {
      window.localStorage.removeItem(USER_PROFILE_STORAGE_KEY)
      window.localStorage.removeItem(ONBOARDING_STORAGE_KEY)
    } catch {
      // Ignore storage clear error
    }
    setUserProfile(null)
    setShowAuthFlow(false)
    setShowOnboarding(true)
  }

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 2600)
  }

  const handleRefreshBalance = () => {
    if (isRefreshingBalance) return
    setIsRefreshingBalance(true)
    setTimeout(() => {
      setIsRefreshingBalance(false)
      showToast(`Wallet balance synced: ₹${balance.toLocaleString("en-IN")}`)
    }, 650)
  }

  const handleRefreshTransactions = () => {
    if (isRefreshingLedger) return
    setIsRefreshingLedger(true)
    setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("recharge_bazaar_transactions")
        if (saved) {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed)) setTransactions(parsed)
        }
      } catch {
        // Ignore storage read error
      }
      setIsRefreshingLedger(false)
      showToast("Transaction ledger refreshed")
    }, 650)
  }

  const openDedicatedRecharge = (prefillPhone = "") => {
    setShowElectricityFlow(false)
    setShowDthFlow(false)
    setRechargeInitialPhone(prefillPhone)
    setShowRechargeFlow(true)
  }

  const openDedicatedElectricity = (prefillConsumer = "") => {
    setShowRechargeFlow(false)
    setShowDthFlow(false)
    setElectricityInitialConsumer(prefillConsumer)
    setShowElectricityFlow(true)
  }

  const openDedicatedDth = (prefillSubscriber = "") => {
    setShowRechargeFlow(false)
    setShowElectricityFlow(false)
    setDthInitialSubscriber(prefillSubscriber)
    setShowDthFlow(true)
  }

  const handleOpenService = (label: string) => {
    if (label === "More") {
      setShowMorePage(true)
      return
    }
    if (label === "Recharge") {
      openDedicatedRecharge("")
      return
    }
    if (label === "Electricity") {
      openDedicatedElectricity("")
      return
    }
    if (label === "DTH") {
      openDedicatedDth("")
      return
    }
    setRechargeServiceLabel(label)
    setPhoneInput("")
    setCustomAmount("")
  }

  const handleProcessDthRecharge = async ({
    subscriberId,
    provider,
    plan,
  }: {
    subscriberId: string
    provider: DthProvider
    plan: DthPlan
  }): Promise<CompletedDthRecharge> => {
    await new Promise((resolve) => setTimeout(resolve, 900))

    if (plan.price > balance) {
      throw new Error(`Insufficient wallet balance (₹${balance.toLocaleString("en-IN")} available).`)
    }

    const txId = `DT${Date.now().toString().slice(-8)}`
    const nowLabel = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })

    const newTx: Transaction = {
      id: Date.now(),
      name: `${provider.shortName} • ${subscriberId.slice(-4)}`,
      initials: provider.shortName.slice(0, 2).toUpperCase(),
      phone: subscriberId,
      category: `DTH • ${plan.name}`,
      amount: plan.price,
      type: "debit",
      status: "success",
      time: `Today, ${nowLabel}`,
      avatarBg: "bg-[#047E8B]",
    }

    setBalance((prev) => prev - plan.price)
    setTransactions((prev) => [newTx, ...prev])

    return {
      transactionId: txId,
      subscriberId,
      provider,
      plan,
      timestamp: `Today, ${nowLabel}`,
    }
  }

  const handleProcessElectricityPayment = async ({
    consumerNumber,
    provider,
    bill,
  }: {
    consumerNumber: string
    provider: ElectricityProvider
    bill: ElectricityBill
  }): Promise<CompletedElectricityPayment> => {
    await new Promise((resolve) => setTimeout(resolve, 900))

    if (bill.amount > balance) {
      throw new Error(`Insufficient wallet balance (₹${balance.toLocaleString("en-IN")} available).`)
    }

    const txId = `EL${Date.now().toString().slice(-8)}`
    const nowLabel = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })

    const newTx: Transaction = {
      id: Date.now(),
      name: `${provider.shortName} • ${consumerNumber.slice(-4)}`,
      initials: provider.shortName.slice(0, 2).toUpperCase(),
      phone: consumerNumber,
      category: `Electricity • ${provider.shortName}`,
      amount: bill.amount,
      type: "debit",
      status: "success",
      time: `Today, ${nowLabel}`,
      avatarBg: "bg-amber-700",
    }

    setBalance((prev) => prev - bill.amount)
    setTransactions((prev) => [newTx, ...prev])

    return {
      transactionId: txId,
      consumerNumber,
      provider,
      bill,
      timestamp: `Today, ${nowLabel}`,
    }
  }

  const handleProcessDedicatedRecharge = async ({
    phoneNumber,
    provider,
    plan,
  }: {
    phoneNumber: string
    provider: NetworkProvider
    plan: RechargePlan
  }): Promise<CompletedRecharge> => {
    await new Promise((resolve) => setTimeout(resolve, 900))

    if (plan.price > balance) {
      throw new Error(`Insufficient wallet balance (₹${balance.toLocaleString("en-IN")} available).`)
    }

    const txId = `RM${Date.now().toString().slice(-8)}`
    const nowLabel = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })

    const newTx: Transaction = {
      id: Date.now(),
      name: `${provider.shortName} • ${phoneNumber.slice(-4)}`,
      initials: provider.shortName.slice(0, 2).toUpperCase(),
      phone: phoneNumber,
      category: `${provider.shortName} ${plan.name}`,
      amount: plan.price,
      type: "debit",
      status: "success",
      time: `Today, ${nowLabel}`,
      avatarBg: "bg-[#047E8B]",
    }

    setBalance((prev) => prev - plan.price)
    setTransactions((prev) => [newTx, ...prev])

    return {
      transactionId: txId,
      phoneNumber,
      provider,
      plan,
      timestamp: `Today, ${nowLabel}`,
    }
  }

  const handleSubmitRecharge = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(customAmount || 499)
    if (!phoneInput.trim()) {
      showToast("Please enter a consumer or account number")
      return
    }
    if (amount <= 0 || Number.isNaN(amount)) {
      showToast("Enter a valid amount")
      return
    }
    if (amount > balance) {
      showToast("Insufficient wallet balance. Please add money.")
      return
    }

    const newTx: Transaction = {
      id: Date.now(),
      name: `${rechargeServiceLabel} • ${phoneInput.slice(-4)}`,
      initials: (rechargeServiceLabel || "RM").slice(0, 2).toUpperCase(),
      phone: phoneInput,
      category: rechargeServiceLabel || "Bill Payment",
      amount,
      type: "debit",
      status: "success",
      time: "Just now",
      avatarBg: "bg-[#047E8B]",
    }

    setBalance((prev) => prev - amount)
    setTransactions((prev) => [newTx, ...prev])
    setRechargeServiceLabel(null)
    showToast(`${rechargeServiceLabel} of ₹${amount.toLocaleString("en-IN")} successful!`)
  }

  const handleProcessWalletTopup = async ({
    amount,
    method,
    channel,
  }: {
    amount: number
    method: PaymentMethodOption
    channel: PaymentChannelOption
  }): Promise<CompletedWalletTopup> => {
    await new Promise((resolve) => setTimeout(resolve, 900))

    if (!amount || amount < 100) {
      throw new Error("Minimum wallet top-up is ₹100")
    }

    const txId = `WL${Date.now().toString().slice(-8)}`
    const nowLabel = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })
    const updatedBalance = balance + amount

    const newTx: Transaction = {
      id: Date.now(),
      name: "Wallet Top-up",
      initials: method.shortName.slice(0, 2).toUpperCase(),
      phone: channel.name,
      category: `Wallet • ${channel.name}`,
      amount,
      type: "credit",
      status: "success",
      time: `Today, ${nowLabel}`,
      avatarBg: "bg-emerald-700",
    }

    setBalance(updatedBalance)
    setTransactions((prev) => [newTx, ...prev])

    return {
      transactionId: txId,
      amount,
      method,
      channel,
      newBalance: updatedBalance,
      timestamp: `Today, ${nowLabel}`,
    }
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#E5EFF1] md:flex md:items-center md:justify-center md:py-6 md:px-4">
      {/* Android APK-like App Shell: edge-to-edge full screen on mobile, sleek centered app frame on desktop */}
      <div className="relative flex flex-col w-full h-[100dvh] bg-[#F5F8F9] md:h-[min(860px,92dvh)] md:max-w-[430px] md:rounded-[32px] md:shadow-2xl md:border md:border-white/70 overflow-hidden">
        {/* Toast notification */}
        {toastMessage && (
          <div className="absolute top-16 left-4 right-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900/95 px-4 py-3 text-sm font-medium text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="truncate">{toastMessage}</span>
          </div>
        )}

        {/* Dedicated Onboarding / Mobile OTP Login / Add Wallet / Recharge / Electricity / DTH / More OR Main Tab Content */}
        {showOnboarding ? (
          <div className="flex-1 overflow-hidden">
            <OnboardingScreens onComplete={handleOnboardingComplete} />
          </div>
        ) : showAuthFlow ? (
          <div className="flex-1 overflow-hidden">
            <AuthOnboardingFlow
              onBackToOnboarding={() => {
                setShowAuthFlow(false)
                setShowOnboarding(true)
              }}
              onComplete={handleAuthComplete}
            />
          </div>
        ) : showAddMoney ? (
          <div className="flex-1 overflow-hidden">
            <AddWalletFlow
              walletBalance={balance}
              onClose={() => setShowAddMoney(false)}
              onProcessTopup={handleProcessWalletTopup}
            />
          </div>
        ) : showRechargeFlow ? (
          <div className="flex-1 overflow-hidden">
            <RechargeFlow
              walletBalance={balance}
              initialPhoneNumber={rechargeInitialPhone}
              onClose={() => setShowRechargeFlow(false)}
              onProcessRecharge={handleProcessDedicatedRecharge}
              onOpenAddMoney={() => setShowAddMoney(true)}
            />
          </div>
        ) : showElectricityFlow ? (
          <div className="flex-1 overflow-hidden">
            <ElectricityFlow
              walletBalance={balance}
              initialConsumerNumber={electricityInitialConsumer}
              onClose={() => setShowElectricityFlow(false)}
              onProcessPayment={handleProcessElectricityPayment}
              onOpenAddMoney={() => setShowAddMoney(true)}
            />
          </div>
        ) : showDthFlow ? (
          <div className="flex-1 overflow-hidden">
            <DthFlow
              walletBalance={balance}
              initialSubscriberId={dthInitialSubscriber}
              onClose={() => setShowDthFlow(false)}
              onProcessDthRecharge={handleProcessDthRecharge}
              onOpenAddMoney={() => setShowAddMoney(true)}
            />
          </div>
        ) : showMorePage ? (
          <div className="flex-1 overflow-hidden">
            <MoreServicesPage
              walletBalance={balance}
              onBack={() => setShowMorePage(false)}
              onOpenWallet={() => setShowAddMoney(true)}
              onSelectService={(label) => {
                setShowMorePage(false)
                handleOpenService(label)
              }}
            />
          </div>
        ) : (
        <>
        {/* Scrollable Content Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleMainScroll}
          className="flex-1 overflow-y-auto pb-24"
        >
          {activeTab === "home" && (
            <>
              {/* Top Teal Header */}
              <header className="bg-gradient-to-br from-[#027380] via-[#04818F] to-[#08919F] px-4 pt-4 pb-4 text-white">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className="flex items-center gap-3 text-left active:opacity-80"
                  >
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-white/80 bg-white shadow-sm">
                      <img
                        src="/icons/icon-192x192.png"
                        alt="Recharge Bazaar"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white/85">Welcome</p>
                      <h1 className="text-base font-bold leading-tight tracking-tight text-white">
                        {userProfile?.name || "Recharge Bazaar"}
                      </h1>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowAddMoney(true)}
                      aria-label="Wallet balance"
                      className="flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/25 active:scale-95 transition"
                    >
                      <Wallet className="h-3.5 w-3.5 shrink-0" />
                      <span>₹{balance.toLocaleString("en-IN")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRefreshBalance}
                      aria-label="Refresh wallet balance"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25 active:scale-95 transition"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshingBalance ? "animate-spin" : ""}`} />
                    </button>
                  </div>
                </div>
              </header>

              {/* 3 Quick Action Pastel Cards */}
              <div className="grid grid-cols-3 gap-2.5 px-4 pt-4 pb-3">
                <button
                  type="button"
                  onClick={() => handleOpenService("Recharge")}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FFDAD2] px-2 py-3 text-left text-[#B44737] shadow-xs active:scale-95 transition"
                >
                  <Smartphone className="h-5 w-5 shrink-0" />
                  <span className="text-[12px] font-semibold leading-tight">
                    Pay
                    <br />
                    contact
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddMoney(true)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#BCE3E7] px-2 py-3 text-left text-[#055E68] shadow-xs active:scale-95 transition"
                >
                  <Landmark className="h-5 w-5 shrink-0" />
                  <span className="text-[12px] font-semibold leading-tight">
                    Add
                    <br />
                    wallet
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenService("Self Transfer")}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FFDAD2] px-2 py-3 text-left text-[#B44737] shadow-xs active:scale-95 transition"
                >
                  <UserCheck className="h-5 w-5 shrink-0" />
                  <span className="text-[12px] font-semibold leading-tight">
                    Self
                    <br />
                    transfer
                  </span>
                </button>
              </div>

              {/* Promo Cashback Banner Carousel */}
              <div className="flex gap-3 overflow-x-auto px-4 py-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {/* Primary Teal Banner */}
                <div className="snap-start shrink-0 w-[85%] rounded-2xl bg-gradient-to-r from-[#057884] via-[#21909C] to-[#5EB5BF] p-4 text-white shadow-sm flex items-center justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-[15px] font-bold leading-snug">
                      Up to 20 %
                      <br />
                      cashback on bill
                      <br />
                      payment every....
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowPromoModal(true)}
                      className="mt-3 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-[#057884] shadow-sm active:scale-95 transition"
                    >
                      Know more
                    </button>
                  </div>

                  {/* Crisp Coin Stack Illustration */}
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                    <div className="absolute h-20 w-20 rounded-full bg-white/15" />
                    <div className="relative flex items-end gap-1.5">
                      <div className="flex flex-col items-center">
                        <div className="h-2.5 w-6 rounded-full bg-[#B2EBF2] border-b-2 border-[#086773]" />
                        <div className="-mt-1 h-2.5 w-6 rounded-full bg-[#97E0E8] border-b-2 border-[#086773]" />
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="mb-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#A7E6ED] bg-[#096470] text-sm font-extrabold text-[#B2EBF2] shadow">
                          ₹
                        </div>
                        <div className="h-2.5 w-9 rounded-full bg-[#9FE3EB] border-b-2 border-[#086773]" />
                        <div className="-mt-1 h-2.5 w-9 rounded-full bg-[#8AD9E2] border-b-2 border-[#086773]" />
                        <div className="-mt-1 h-2.5 w-9 rounded-full bg-[#77CFD9] border-b-2 border-[#086773]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secondary Coral Banner peeking on right */}
                <div className="snap-start shrink-0 w-[82%] rounded-2xl bg-gradient-to-r from-[#A9444B] via-[#C9646B] to-[#E28F94] p-4 text-white shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-[15px] font-bold leading-snug">
                      Instant wallet
                      <br />
                      top-up with 0%
                      <br />
                      UPI charges
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAddMoney(true)}
                      className="mt-3 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-[#A9444B] shadow-sm active:scale-95 transition"
                    >
                      Add money
                    </button>
                  </div>
                  <Wallet className="h-14 w-14 text-white/85 shrink-0" />
                </div>
              </div>

              {/* Recharge and Pay Bill Section */}
              <section className="px-4 pt-4">
                <h2 className="mb-3 text-[17px] font-bold text-slate-900">Recharge and pay bill</h2>
                <div className="grid grid-cols-3 gap-3">
                  {BILL_SERVICES.map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleOpenService(item.label)}
                        className="flex flex-col items-center justify-center rounded-xl bg-white py-4 px-2 shadow-[0_3px_12px_rgba(15,23,42,0.06)] border border-slate-100 active:scale-95 transition"
                      >
                        <div className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl ${item.bg}`}>
                          <Icon className={`h-6 w-6 ${item.color}`} />
                        </div>
                        <span className="text-xs font-semibold text-slate-800">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Recent Transaction Section */}
              <section className="px-4 pt-5 pb-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[17px] font-bold text-slate-900">Recent transaction</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("bills")}
                    className="flex items-center text-xs font-semibold text-[#047E8B]"
                  >
                    See all <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex gap-3.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {transactions.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setSelectedTx(tx)}
                      className="flex w-16 shrink-0 flex-col items-center active:scale-95 transition"
                    >
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-full ${tx.avatarBg} text-sm font-bold text-white shadow-md ring-2 ring-white`}
                      >
                        {tx.initials}
                      </div>
                      <span className="mt-1.5 w-full truncate text-center text-[11px] font-semibold text-slate-800">
                        {tx.name.split(" ")[0]}
                      </span>
                      <span className="text-[10px] font-semibold text-[#047E8B]">
                        ₹{tx.amount.toLocaleString("en-IN")}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === "bills" && (
            <>
              <header className="flex items-center justify-between bg-gradient-to-br from-[#027380] via-[#04818F] to-[#08919F] px-4 pt-4 pb-4 text-white shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15">
                    <History className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white/85">Transaction Ledger</p>
                    <h2 className="text-base font-bold leading-tight tracking-tight text-white">
                      Bills & Recharges
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshTransactions}
                  aria-label="Refresh transaction ledger"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25 active:scale-95 transition"
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshingLedger ? "animate-spin" : ""}`} />
                </button>
              </header>

              <div className="px-3 py-2.5 space-y-1">
                {transactions.map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setSelectedTx(tx)}
                    className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2.5 text-left shadow-2xs border border-slate-100 active:scale-[0.99] transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${
                          tx.type === "credit" ? "bg-emerald-100 text-emerald-700" : "bg-[#E6F4F5] text-[#047E8B]"
                        }`}
                      >
                        {tx.type === "credit" ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{tx.category}</p>
                        <p className="text-xs text-slate-500">
                          {tx.phone} • {tx.time}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-bold ${
                          tx.type === "credit" ? "text-emerald-600" : "text-slate-900"
                        }`}
                      >
                        {tx.type === "credit" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                      </p>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          tx.status === "success"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeTab === "wallet" && (
            <div className="p-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#027582] to-[#08919F] p-5 text-white shadow-md">
                <p className="text-xs font-medium text-white/80">Available Wallet Balance</p>
                <p className="mt-1 text-3xl font-extrabold">₹{balance.toLocaleString("en-IN")}</p>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddMoney(true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-bold text-[#027582] active:scale-95 transition"
                  >
                    <Plus className="h-4 w-4" /> Add Money
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenService("Recharge")}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/15 py-2.5 text-xs font-bold text-white border border-white/25 active:scale-95 transition"
                  >
                    <Smartphone className="h-4 w-4" /> Quick Recharge
                  </button>
                </div>
              </div>

              <h3 className="mt-4 mb-2 text-sm font-bold text-slate-900">Recent Wallet Activity</h3>
              <div className="space-y-1">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 border border-slate-100"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{tx.category}</p>
                      <p className="text-xs text-slate-400">{tx.time}</p>
                    </div>
                    <p
                      className={`text-sm font-bold ${
                        tx.type === "credit" ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {tx.type === "credit" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <>
              <header className="relative flex flex-col items-center rounded-b-[36px] bg-[#047E8B] px-4 pt-5 pb-7 text-center text-white shadow-sm">
                <button
                  type="button"
                  onClick={handleOpenEditProfile}
                  aria-label="Edit Profile"
                  className="absolute right-4 top-4 flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25 active:scale-95 transition"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-white/80 bg-white shadow-md">
                  <img
                    src="/icons/icon-192x192.png"
                    alt="Recharge Bazaar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h2 className="mt-3 text-lg font-bold text-white">
                  {userProfile?.name || "Recharge Bazaar"}
                </h2>
                <p className="text-xs text-white/85">
                  {userProfile?.email || "retailer@rechargebazaar.in"}
                </p>
                <span className="mt-2.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-[#047E8B] shadow-2xs">
                  RETAILER ACCOUNT
                </span>
              </header>

              <div className="p-4 space-y-4">
                {/* Saved Personal Details Card */}
                <div className="rounded-2xl border border-slate-100 bg-white p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Personal Details
                </h3>
                <div className="flex items-center gap-3 text-sm">
                  <User className="h-4 w-4 shrink-0 text-[#047E8B]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-400">Full Name</p>
                    <p className="truncate font-semibold text-slate-900">
                      {userProfile?.name || "Not set"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm border-t border-slate-100 pt-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#047E8B]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-400">Mobile Number</p>
                    <p className="font-semibold text-slate-900">
                      {userProfile?.phone ? `+91 ${userProfile.phone}` : "Not verified"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm border-t border-slate-100 pt-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#047E8B]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-400">Gmail / Email</p>
                    <p className="truncate font-semibold text-slate-900">
                      {userProfile?.email || "Not set"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-sm border-t border-slate-100 pt-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#047E8B]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-400">Address</p>
                    <p className="font-semibold text-slate-900 leading-snug">
                      {userProfile?.address || "Not set"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { label: "Wallet Balance", value: `₹${balance.toLocaleString("en-IN")}` },
                  { label: "Total Transactions", value: `${transactions.length}` },
                  { label: "Commission Tier", value: "Up to 5% Cashback" },
                  { label: "App Version", value: "v1.0.0 Android Web" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 border border-slate-100"
                  >
                    <span className="text-sm font-medium text-slate-600">{row.label}</span>
                    <span className="text-sm font-bold text-slate-900">{row.value}</span>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setShowOnboarding(true)}
                  className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3.5 border border-slate-100 text-left hover:border-[#047E8B]/40 active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#047E8B]">
                    <Sparkles className="h-4 w-4" />
                    Replay Welcome Intro
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={handleLogoutReset}
                  className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3.5 border border-rose-100 text-left hover:bg-rose-50/40 active:scale-[0.99] transition"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-rose-600">
                    <LogOut className="h-4 w-4" />
                    Logout & Reset Local Profile
                  </span>
                  <ChevronRight className="h-4 w-4 text-rose-400" />
                </button>
              </div>
              </div>
            </>
          )}
        </div>

        {/* Fixed Android-Style Bottom Navigation Bar (shows at top, slowly glides on scroll) */}
        <nav
          aria-hidden={!showNavbar}
          style={{
            transform: showNavbar ? "translate3d(0, 0, 0)" : "translate3d(0, 140%, 0)",
            opacity: showNavbar ? 1 : 0,
            transition:
              "transform 750ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={`absolute bottom-0 left-0 right-0 z-30 flex h-16 items-center justify-around border-t border-slate-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] will-change-transform ${
            showNavbar ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={() => switchTab("home")}
            aria-label="Home"
            className={`flex flex-1 flex-col items-center justify-center py-1 ${
              activeTab === "home" ? "text-[#047E8B]" : "text-slate-500"
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-semibold">Home</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab("bills")}
            aria-label="History"
            className={`flex flex-1 flex-col items-center justify-center py-1 ${
              activeTab === "bills" ? "text-[#047E8B]" : "text-slate-500"
            }`}
          >
            <History className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-semibold">History</span>
          </button>

          {/* Center Floating Circular QR / Quick Recharge Button */}
          <div className="relative -top-5 flex flex-1 justify-center">
            <button
              type="button"
              onClick={() => handleOpenService("Recharge")}
              aria-label="Quick Scan and Recharge"
              className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#047E8B] text-white shadow-[0_6px_16px_rgba(4,126,139,0.4)] active:scale-95 transition"
            >
              <QrCode className="h-6 w-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => switchTab("wallet")}
            aria-label="Wallet"
            className={`flex flex-1 flex-col items-center justify-center py-1 ${
              activeTab === "wallet" ? "text-[#047E8B]" : "text-slate-500"
            }`}
          >
            <Wallet className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-semibold">Wallet</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab("profile")}
            aria-label="Profile"
            className={`flex flex-1 flex-col items-center justify-center py-1 ${
              activeTab === "profile" ? "text-[#047E8B]" : "text-slate-500"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-semibold">Profile</span>
          </button>
        </nav>
        </>
        )}

        {/* Bill Pay Bottom Sheet */}
        {rechargeServiceLabel && (
          <div className="absolute inset-0 z-40 flex items-end bg-black/45">
            <form
              onSubmit={handleSubmitRecharge}
              className="w-full rounded-t-3xl bg-white p-5 pb-7 shadow-2xl animate-in slide-in-from-bottom-6 duration-200"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">{rechargeServiceLabel}</h3>
                <button type="button" onClick={() => setRechargeServiceLabel(null)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Consumer / Account Number
              </label>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Enter ID or number"
                className="mb-4 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#047E8B]"
              />

              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="499"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#047E8B]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#047E8B] py-3 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
              >
                Pay ₹{Number(customAmount || 499).toLocaleString("en-IN")} Now
              </button>
            </form>
          </div>
        )}

        {/* Promo Modal */}
        {showPromoModal && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 px-5">
            <div className="w-full rounded-2xl bg-white p-5 shadow-xl">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#047E8B]">Cashback & Commission Offer</h3>
                <button type="button" onClick={() => setShowPromoModal(false)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Get instant cashback and retailer commission on Mobile Recharge, Electricity, Gas, DTH, and Credit Card
                bill payments directly from your Recharge Bazaar wallet.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowPromoModal(false)
                  handleOpenService("Recharge")
                }}
                className="mt-4 w-full rounded-xl bg-[#047E8B] py-2.5 text-sm font-bold text-white"
              >
                Recharge Now
              </button>
            </div>
          </div>
        )}

        {/* Transaction Details Modal */}
        {selectedTx && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/45 px-5">
            <div className="w-full rounded-2xl bg-white p-5 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Transaction Receipt</h3>
                <button type="button" onClick={() => setSelectedTx(null)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <p className="text-2xl font-extrabold text-[#047E8B]">₹{selectedTx.amount.toLocaleString("en-IN")}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{selectedTx.category}</p>
              <p className="text-xs text-slate-500 mt-1">
                {selectedTx.name} • {selectedTx.phone}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedTx.time} • Status: {selectedTx.status.toUpperCase()}
              </p>
              <button
                type="button"
                onClick={() => {
                  const cat = selectedTx.category
                  const num = selectedTx.phone
                  setSelectedTx(null)
                  if (cat.toLowerCase().includes("electricity")) {
                    openDedicatedElectricity(num)
                  } else if (cat.toLowerCase().includes("dth")) {
                    openDedicatedDth(num)
                  } else if (/^\d{10}$/.test(num)) {
                    openDedicatedRecharge(num)
                  } else {
                    setRechargeServiceLabel(cat)
                    setPhoneInput(num)
                  }
                }}
                className="mt-4 w-full rounded-xl bg-[#047E8B] py-2.5 text-sm font-bold text-white"
              >
                Repeat Transaction
              </button>
            </div>
          </div>
        )}

        {/* Edit Profile Modal */}
        {isEditingProfile && (
          <div className="absolute inset-0 z-40 flex items-end bg-black/45">
            <form onSubmit={handleSaveEditedProfile} className="w-full rounded-t-3xl bg-white p-5 pb-7 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Edit Profile</h3>
                <button type="button" onClick={() => setIsEditingProfile(false)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#047E8B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Gmail / Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#047E8B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                  <textarea
                    rows={2}
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#047E8B]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-4 w-full rounded-xl bg-[#047E8B] py-3 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
              >
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
