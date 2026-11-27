"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"
import { rechargeService } from "../../services/rechargeService"

interface Plan {
  id: number
  name: string
  price: number
  data_gb?: number
  voice_minutes?: number
  sms_count?: number
  validity_days: number
  operator_name: string
}

interface ProviderOption {
  id: string
  name: string
  shortName: string
  tagline: string
  color: string
  bg: string
}

const TEAL = "#047E8B"

const PROVIDERS: ProviderOption[] = [
  { id: "jio", name: "Reliance Jio", shortName: "Jio", tagline: "True 5G Prepaid", color: "#1D4ED8", bg: "#EFF6FF" },
  { id: "airtel", name: "Bharti Airtel", shortName: "Airtel", tagline: "5G Plus Network", color: "#E11D48", bg: "#FFF1F2" },
  { id: "vi", name: "Vi (Vodafone Idea)", shortName: "Vi", tagline: "Hero Unlimited", color: "#B45309", bg: "#FFFBEB" },
  { id: "bsnl", name: "BSNL Mobile", shortName: "BSNL", tagline: "Pan-India 4G", color: "#047857", bg: "#ECFDF5" },
]

const FALLBACK_PLANS: Plan[] = [
  // Reliance Jio - Combo, Data Booster, Voice-Only & 4G Feature Phone Plans
  { id: 101, operator_name: "Jio", name: "Jio Combo 189 (2GB Total)", price: 189, data_gb: 2, sms_count: 300, validity_days: 28 },
  { id: 102, operator_name: "Jio", name: "Jio 5G Express 198 (2GB/Day + 5G)", price: 198, data_gb: 28, sms_count: 100, validity_days: 14 },
  { id: 103, operator_name: "Jio", name: "Jio Value 239 (1.5GB/Day)", price: 239, data_gb: 33, sms_count: 100, validity_days: 22 },
  { id: 104, operator_name: "Jio", name: "Jio Bestseller 299 (1.5GB/Day)", price: 299, data_gb: 42, sms_count: 100, validity_days: 28 },
  { id: 105, operator_name: "Jio", name: "Jio Calendar Month 319 (1.5GB/Day)", price: 319, data_gb: 45, sms_count: 100, validity_days: 30 },
  { id: 106, operator_name: "Jio", name: "Jio Music 329 (1.5GB/Day + JioSaavn)", price: 329, data_gb: 42, sms_count: 100, validity_days: 28 },
  { id: 107, operator_name: "Jio", name: "Jio Unlimited 5G 349 (2GB/Day + 5G)", price: 349, data_gb: 56, sms_count: 100, validity_days: 28 },
  { id: 108, operator_name: "Jio", name: "Jio Unlimited 4G/5G 399", price: 399, sms_count: 100, validity_days: 28 },
  { id: 109, operator_name: "Jio", name: "Jio 5G Plus 450 (2GB/Day + 5G)", price: 450, data_gb: 72, sms_count: 100, validity_days: 36 },
  { id: 110, operator_name: "Jio", name: "Jio Extra Data 459 (2GB/Day + 5GB)", price: 459, data_gb: 61, sms_count: 100, validity_days: 28 },
  { id: 111, operator_name: "Jio", name: "Jio Long Term 719 (2GB/Day)", price: 719, data_gb: 140, sms_count: 100, validity_days: 70 },
  { id: 112, operator_name: "Jio", name: "Jio 90 Days Extra 899 (2GB/Day + 20GB)", price: 899, data_gb: 200, sms_count: 100, validity_days: 90 },
  { id: 113, operator_name: "Jio", name: "Jio Super 5G 999 (2GB/Day + 5G)", price: 999, data_gb: 196, sms_count: 100, validity_days: 98 },
  { id: 114, operator_name: "Jio", name: "Jio OTT Pack 1029 (2GB/Day + OTT)", price: 1029, data_gb: 168, sms_count: 100, validity_days: 84 },
  { id: 115, operator_name: "Jio", name: "Jio Annual 5G 3599 (2.5GB/Day + 5G)", price: 3599, data_gb: 912.5, sms_count: 100, validity_days: 365 },
  { id: 116, operator_name: "Jio", name: "Jio Data Booster 19 (1GB)", price: 19, data_gb: 1, validity_days: 1 },
  { id: 117, operator_name: "Jio", name: "Jio Night Unlimited 50", price: 50, validity_days: 28 },
  { id: 118, operator_name: "Jio", name: "Jio Data Booster 55 (3GB)", price: 55, data_gb: 3, validity_days: 3 },
  { id: 119, operator_name: "Jio", name: "Jio Data Booster 77 (3GB)", price: 77, data_gb: 3, validity_days: 5 },
  { id: 120, operator_name: "Jio", name: "Jio Data Booster 111 (5GB)", price: 111, data_gb: 5, validity_days: 28 },
  { id: 121, operator_name: "Jio", name: "Jio Data Booster 149 (10GB)", price: 149, data_gb: 10, validity_days: 30 },
  { id: 122, operator_name: "Jio", name: "Jio Data Booster 200 (30GB)", price: 200, data_gb: 30, validity_days: 28 },
  { id: 123, operator_name: "Jio", name: "Jio Voice Only 147 (No Data)", price: 147, sms_count: 300, validity_days: 22 },
  { id: 124, operator_name: "Jio", name: "Jio Voice Only 177 (No Data)", price: 177, sms_count: 300, validity_days: 28 },
  { id: 125, operator_name: "Jio", name: "JioPhone 4G Pack 123 (0.5GB/Day)", price: 123, data_gb: 14, sms_count: 300, validity_days: 28 },
  { id: 126, operator_name: "Jio", name: "JioPhone 4G Pack 234 (0.5GB/Day)", price: 234, data_gb: 28, sms_count: 300, validity_days: 56 },
  { id: 127, operator_name: "Jio", name: "JioPhone 4G Pack 369 (0.5GB/Day)", price: 369, data_gb: 42, sms_count: 300, validity_days: 84 },
  { id: 128, operator_name: "Jio", name: "JioPhone Annual 1234 (0.5GB/Day)", price: 1234, data_gb: 168, sms_count: 300, validity_days: 336 },
  { id: 129, operator_name: "Jio", name: "JioPhone Data Add-on 26 (2GB)", price: 26, data_gb: 2, validity_days: 28 },
  { id: 130, operator_name: "Jio", name: "JioPhone Data Add-on 62 (6GB)", price: 62, data_gb: 6, validity_days: 28 },
  { id: 131, operator_name: "Jio", name: "JioPhone Data Add-on 86 (0.5GB/Day)", price: 86, data_gb: 14, validity_days: 28 },
  { id: 132, operator_name: "Jio", name: "JioPhone Data Add-on 122 (1GB/Day)", price: 122, data_gb: 28, validity_days: 28 },
  { id: 133, operator_name: "Jio", name: "JioPhone Data Add-on 182 (2GB/Day)", price: 182, data_gb: 56, validity_days: 28 },

  // Bharti Airtel - Voice + Data Combo Plans & Data-Only Packs
  { id: 201, operator_name: "Airtel", name: "Airtel Combo 199 (2GB Total)", price: 199, data_gb: 2, sms_count: 100, validity_days: 28 },
  { id: 202, operator_name: "Airtel", name: "Airtel Combo 219 (3GB Total)", price: 219, data_gb: 3, sms_count: 300, validity_days: 28 },
  { id: 203, operator_name: "Airtel", name: "Airtel Everyday 299 (1GB/Day)", price: 299, data_gb: 28, sms_count: 100, validity_days: 28 },
  { id: 204, operator_name: "Airtel", name: "Airtel Combo 348 (2GB/Day)", price: 348, data_gb: 56, sms_count: 100, validity_days: 28 },
  { id: 205, operator_name: "Airtel", name: "Airtel Bestseller 349 (1.5GB/Day)", price: 349, data_gb: 42, sms_count: 100, validity_days: 28 },
  { id: 206, operator_name: "Airtel", name: "Airtel 5G Plus 379 (2GB/Day + 5G)", price: 379, data_gb: 60, sms_count: 100, validity_days: 30 },
  { id: 207, operator_name: "Airtel", name: "Airtel Unlimited 399 (Unlimited 4G/5G)", price: 399, sms_count: 100, validity_days: 28 },
  { id: 208, operator_name: "Airtel", name: "Airtel 5G Max 429 (2.5GB/Day + 5G)", price: 429, data_gb: 75, sms_count: 100, validity_days: 30 },
  { id: 209, operator_name: "Airtel", name: "Airtel Unlimited 449 (Unlimited 4G/5G)", price: 449, sms_count: 100, validity_days: 28 },
  { id: 210, operator_name: "Airtel", name: "Airtel Voice Value 469 (Unlimited Calls)", price: 469, sms_count: 900, validity_days: 84 },
  { id: 211, operator_name: "Airtel", name: "Airtel Value 489 (6GB Total)", price: 489, data_gb: 6, sms_count: 600, validity_days: 77 },
  { id: 212, operator_name: "Airtel", name: "Airtel Value 548 (7GB Total)", price: 548, data_gb: 7, sms_count: 900, validity_days: 84 },
  { id: 213, operator_name: "Airtel", name: "Airtel 84 Days 899 (1.5GB/Day)", price: 899, data_gb: 126, sms_count: 100, validity_days: 84 },
  { id: 214, operator_name: "Airtel", name: "Airtel Super 5G 979 (2GB/Day + 5G)", price: 979, data_gb: 168, sms_count: 100, validity_days: 84 },
  { id: 215, operator_name: "Airtel", name: "Airtel OTT Pack 1199 (2.5GB/Day + OTT)", price: 1199, data_gb: 210, sms_count: 100, validity_days: 84 },
  { id: 216, operator_name: "Airtel", name: "Airtel Annual Voice 1849 (3600 SMS)", price: 1849, sms_count: 3600, validity_days: 365 },
  { id: 217, operator_name: "Airtel", name: "Airtel Annual Value 2249 (30GB Total)", price: 2249, data_gb: 30, sms_count: 3600, validity_days: 365 },
  { id: 218, operator_name: "Airtel", name: "Airtel Annual 5G 3599 (2GB/Day + 5G)", price: 3599, data_gb: 730, sms_count: 100, validity_days: 365 },
  { id: 219, operator_name: "Airtel", name: "Airtel Annual Unlimited 3999 (4G/5G)", price: 3999, sms_count: 100, validity_days: 365 },
  { id: 220, operator_name: "Airtel", name: "Airtel Data Pack 22 (1GB)", price: 22, data_gb: 1, validity_days: 1 },
  { id: 221, operator_name: "Airtel", name: "Airtel Data Pack 26 (1.5GB)", price: 26, data_gb: 1.5, validity_days: 1 },
  { id: 222, operator_name: "Airtel", name: "Airtel Data Pack 33 (2GB)", price: 33, data_gb: 2, validity_days: 1 },
  { id: 223, operator_name: "Airtel", name: "Airtel Data Pack 39 (3GB/Day)", price: 39, data_gb: 9, validity_days: 3 },
  { id: 224, operator_name: "Airtel", name: "Airtel Data Pack 49 (Unlimited Data)", price: 49, validity_days: 1 },
  { id: 225, operator_name: "Airtel", name: "Airtel Data Pack 77 (5GB)", price: 77, data_gb: 5, validity_days: 7 },
  { id: 226, operator_name: "Airtel", name: "Airtel Data Pack 99 (Unlimited Data)", price: 99, validity_days: 2 },
  { id: 227, operator_name: "Airtel", name: "Airtel Data Pack 100 (6GB)", price: 100, data_gb: 6, validity_days: 30 },
  { id: 228, operator_name: "Airtel", name: "Airtel Data Pack 161 (12GB)", price: 161, data_gb: 12, validity_days: 30 },
  { id: 229, operator_name: "Airtel", name: "Airtel Data Pack 200 (30GB)", price: 200, data_gb: 30, validity_days: 28 },
  { id: 230, operator_name: "Airtel", name: "Airtel Data Pack 279 (30GB)", price: 279, data_gb: 30, validity_days: 30 },
  { id: 231, operator_name: "Airtel", name: "Airtel Data Pack 361 (50GB)", price: 361, data_gb: 50, validity_days: 30 },

  // Vi
  { id: 301, operator_name: "Vi", name: "Vi Smart Saver 199", price: 199, data_gb: 2, sms_count: 300, validity_days: 28 },
  { id: 302, operator_name: "Vi", name: "Vi Everyday 299 (1GB/Day)", price: 299, data_gb: 28, sms_count: 100, validity_days: 28 },
  { id: 303, operator_name: "Vi", name: "Vi Hero Unlimited 349", price: 349, data_gb: 42, sms_count: 100, validity_days: 28 },
  { id: 304, operator_name: "Vi", name: "Vi Super Hero 365 (2GB/Day)", price: 365, data_gb: 56, sms_count: 100, validity_days: 28 },
  { id: 305, operator_name: "Vi", name: "Vi Max 449 (3GB/Day)", price: 449, data_gb: 84, sms_count: 100, validity_days: 28 },
  { id: 306, operator_name: "Vi", name: "Vi 56 Days Hero", price: 579, data_gb: 84, sms_count: 100, validity_days: 56 },
  { id: 307, operator_name: "Vi", name: "Vi Super Hero 84", price: 859, data_gb: 126, sms_count: 100, validity_days: 84 },
  { id: 308, operator_name: "Vi", name: "Vi OTT Data Pack 151", price: 151, data_gb: 8, validity_days: 30 },
  { id: 309, operator_name: "Vi", name: "Vi Annual Value 1999", price: 1999, data_gb: 24, sms_count: 3600, validity_days: 365 },
  { id: 310, operator_name: "Vi", name: "Vi Annual Hero 3499", price: 3499, data_gb: 547, sms_count: 100, validity_days: 365 },
  { id: 311, operator_name: "Vi", name: "Vi Voice Only 179 (No Data)", price: 179, sms_count: 300, validity_days: 25 },
  { id: 312, operator_name: "Vi", name: "Vi Voice Only 185 (No Data)", price: 185, sms_count: 300, validity_days: 28 },
  { id: 313, operator_name: "Vi", name: "Vi Voice Only 203 (No Data)", price: 203, sms_count: 300, validity_days: 30 },
  { id: 314, operator_name: "Vi", name: "Vi Voice Only 206 (1 Cal Month)", price: 206, sms_count: 300, validity_days: 30 },
  { id: 315, operator_name: "Vi", name: "Vi Voice Only 470 (84 Days)", price: 470, sms_count: 900, validity_days: 84 },
  { id: 316, operator_name: "Vi", name: "Vi Voice Only Annual 1849", price: 1849, sms_count: 3600, validity_days: 365 },

  // BSNL
  { id: 401, operator_name: "BSNL", name: "BSNL PV 107", price: 107, data_gb: 3, voice_minutes: 200, validity_days: 35 },
  { id: 402, operator_name: "BSNL", name: "BSNL STV 153 (26GB)", price: 153, data_gb: 26, sms_count: 100, validity_days: 26 },
  { id: 403, operator_name: "BSNL", name: "BSNL STV 199 (2GB/Day)", price: 199, data_gb: 60, sms_count: 100, validity_days: 30 },
  { id: 404, operator_name: "BSNL", name: "BSNL Combo 247 (50GB)", price: 247, data_gb: 50, sms_count: 100, validity_days: 30 },
  { id: 405, operator_name: "BSNL", name: "BSNL Super 347 (2GB/Day)", price: 347, data_gb: 108, sms_count: 100, validity_days: 54 },
  { id: 406, operator_name: "BSNL", name: "BSNL Long Term 599 (3GB/Day)", price: 599, data_gb: 252, sms_count: 100, validity_days: 84 },
  { id: 407, operator_name: "BSNL", name: "BSNL Mega 997 (160 Days)", price: 997, data_gb: 320, sms_count: 100, validity_days: 160 },
  { id: 408, operator_name: "BSNL", name: "BSNL Data 98 (2GB/Day)", price: 98, data_gb: 44, validity_days: 22 },
  { id: 409, operator_name: "BSNL", name: "BSNL Annual 1499", price: 1499, data_gb: 24, sms_count: 100, validity_days: 336 },
  { id: 410, operator_name: "BSNL", name: "BSNL Annual 2399 (395 Days)", price: 2399, data_gb: 790, sms_count: 100, validity_days: 395 },
  { id: 411, operator_name: "BSNL", name: "BSNL Voice Only 172 (28 Days)", price: 172, sms_count: 100, validity_days: 28 },
  { id: 412, operator_name: "BSNL", name: "BSNL Voice Only 184 (30 Days)", price: 184, sms_count: 100, validity_days: 30 },
  { id: 413, operator_name: "BSNL", name: "BSNL Voice Only 190 (1 Cal Month)", price: 190, sms_count: 100, validity_days: 30 },
]

export default function RechargeScreen({ navigation }: any) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [selectedProvider, setSelectedProvider] = useState<ProviderOption | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loadingPlans, setLoadingPlans] = useState(true)
  const [planSearch, setPlanSearch] = useState("")
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)

  const [processing, setProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [transactionId, setTransactionId] = useState<string | null>(null)

  const isPhoneValid = /^\d{10}$/.test(phoneNumber)

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await rechargeService.getPlans()
        if (Array.isArray(data) && data.length > 0) {
          setPlans(data)
        } else {
          setPlans(FALLBACK_PLANS)
        }
      } catch (err) {
        console.error("Failed to fetch plans, using default catalog", err)
        setPlans(FALLBACK_PLANS)
      } finally {
        setLoadingPlans(false)
      }
    }
    loadPlans()
  }, [])

  const filteredPlans = useMemo(() => {
    if (!selectedProvider) return []
    const q = planSearch.trim().toLowerCase()
    const matchingProvider = plans.filter((p) => {
      const op = (p.operator_name || "").toLowerCase()
      return op.includes(selectedProvider.shortName.toLowerCase()) || op.includes(selectedProvider.id)
    })
    const source = matchingProvider.length > 0 ? matchingProvider : plans
    if (!q) return source
    return source.filter((p) =>
      [String(p.price), p.name, `${p.validity_days} days`, p.data_gb ? `${p.data_gb}gb` : "", p.operator_name]
        .join(" ")
        .toLowerCase()
        .includes(q),
    )
  }, [plans, selectedProvider, planSearch])

  const handlePhoneChange = (text: string) => {
    setPhoneNumber(text.replace(/\D/g, "").slice(0, 10))
  }

  const handleSelectProvider = (provider: ProviderOption) => {
    setSelectedProvider(provider)
    setPlanSearch("")
    setStep(2)
  }

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan)
    setErrorMessage(null)
    setStep(3)
  }

  const handleProceedRecharge = async () => {
    if (!selectedPlan || !isPhoneValid) return
    setStep(4)
    setProcessing(true)
    setErrorMessage(null)
    setTransactionId(null)

    try {
      const result = await rechargeService.initiateRecharge(selectedPlan.id, phoneNumber)
      setTransactionId(`RM${result?.id || Date.now().toString().slice(-8)}`)
    } catch (error: any) {
      setErrorMessage(error?.response?.data?.error || "Recharge failed. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setStep(1)
    setPhoneNumber("")
    setSelectedProvider(null)
    setSelectedPlan(null)
    setPlanSearch("")
    setErrorMessage(null)
    setTransactionId(null)
  }

  return (
    <View style={styles.root}>
      {step === 1 && (
        <ScrollView contentContainerStyle={styles.stepContent} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Enter Mobile Number</Text>
            <Text style={styles.cardSub}>Enter a 10-digit mobile number to view network providers</Text>

            <View style={[styles.phoneBox, isPhoneValid && styles.phoneBoxValid]}>
              <Text style={styles.countryCode}>+91</Text>
              <TextInput
                style={styles.phoneInput}
                placeholder="9876543210"
                placeholderTextColor="#CBD5E1"
                value={phoneNumber}
                onChangeText={handlePhoneChange}
                keyboardType="phone-pad"
                maxLength={10}
              />
              {phoneNumber.length > 0 && (
                <TouchableOpacity onPress={() => setPhoneNumber("")}>
                  <Ionicons name="close-circle" size={20} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <Text style={[styles.digitHint, isPhoneValid && styles.digitHintValid]}>
              {isPhoneValid ? "Valid 10-digit number" : `${phoneNumber.length}/10 digits entered`}
            </Text>
          </View>

          {isPhoneValid && (
            <View style={styles.providerSection}>
              <Text style={styles.sectionTitle}>Select Network Provider</Text>
              {PROVIDERS.map((provider) => (
                <TouchableOpacity
                  key={provider.id}
                  style={[
                    styles.providerRow,
                    selectedProvider?.id === provider.id && styles.providerRowSelected,
                  ]}
                  onPress={() => handleSelectProvider(provider)}
                >
                  <View style={styles.providerLeft}>
                    <View style={[styles.providerBadge, { backgroundColor: provider.bg }]}>
                      <Text style={[styles.providerBadgeText, { color: provider.color }]}>{provider.shortName}</Text>
                    </View>
                    <View>
                      <Text style={styles.providerName}>{provider.name}</Text>
                      <Text style={styles.providerTagline}>{provider.tagline}</Text>
                    </View>
                  </View>
                  <Text style={styles.selectPill}>Select</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {step === 2 && selectedProvider && (
        <View style={styles.flex1}>
          <View style={styles.step2Header}>
            <View style={styles.step2HeaderLeft}>
              <TouchableOpacity onPress={() => setStep(1)} style={styles.headerIconBtn}>
                <Ionicons name="arrow-back" size={22} color="#111827" />
              </TouchableOpacity>
              <View style={[styles.providerBadgeSm, { backgroundColor: selectedProvider.bg }]}>
                <Text style={[styles.providerBadgeSmText, { color: selectedProvider.color }]}>
                  {selectedProvider.shortName}
                </Text>
              </View>
              <View>
                <Text style={styles.step2Provider}>{selectedProvider.name}</Text>
                <Text style={styles.step2Phone}>+91 {phoneNumber}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editBtn} onPress={() => setStep(1)}>
              <MaterialCommunityIcons name="pencil-outline" size={14} color={TEAL} />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchWrap}>
            <Ionicons name="search-outline" size={18} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search plans by amount, validity, data..."
              placeholderTextColor="#94A3B8"
              value={planSearch}
              onChangeText={setPlanSearch}
            />
            {planSearch.length > 0 && (
              <TouchableOpacity onPress={() => setPlanSearch("")}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {loadingPlans ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={TEAL} />
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.planList}>
              {filteredPlans.length > 0 ? (
                filteredPlans.map((plan) => (
                  <TouchableOpacity key={plan.id} style={styles.planCard} onPress={() => handleSelectPlan(plan)}>
                    <View style={styles.planTop}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.planOperator}>{plan.operator_name}</Text>
                        <Text style={styles.planName}>{plan.name}</Text>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text style={styles.planPrice}>₹{plan.price}</Text>
                        <Text style={styles.planValidity}>{plan.validity_days} Days</Text>
                      </View>
                    </View>
                    <View style={styles.planMetaRow}>
                      <Text style={styles.planMeta}>
                        {plan.data_gb ? `${plan.data_gb} GB Data` : "Standard Data"}
                      </Text>
                      <Text style={styles.planMeta}>
                        {plan.voice_minutes ? `${plan.voice_minutes} Mins` : "Unlimited Calls"}
                      </Text>
                      <Text style={styles.planMeta}>{plan.sms_count ? `${plan.sms_count} SMS` : "100 SMS/Day"}</Text>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.emptyPlans}>No matching plans found.</Text>
              )}
            </ScrollView>
          )}
        </View>
      )}

      {step === 3 && selectedProvider && selectedPlan && (
        <View style={styles.flex1}>
          <ScrollView contentContainerStyle={styles.stepContent}>
            <TouchableOpacity style={styles.backLink} onPress={() => setStep(2)}>
              <Ionicons name="arrow-back" size={18} color={TEAL} />
              <Text style={styles.backLinkText}>Back to Plans</Text>
            </TouchableOpacity>

            <View style={styles.card}>
              <View style={styles.confirmRow}>
                <View style={[styles.providerBadge, { backgroundColor: selectedProvider.bg }]}>
                  <Text style={[styles.providerBadgeText, { color: selectedProvider.color }]}>
                    {selectedProvider.shortName}
                  </Text>
                </View>
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.providerTagline}>{selectedProvider.name}</Text>
                  <Text style={styles.confirmPhone}>+91 {phoneNumber}</Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.planTop}>
                <Text style={styles.confirmPlanTitle}>{selectedPlan.name}</Text>
                <Text style={styles.confirmAmount}>₹{selectedPlan.price}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Validity</Text>
                <Text style={styles.detailValue}>{selectedPlan.validity_days} Days</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Data</Text>
                <Text style={styles.detailValue}>
                  {selectedPlan.data_gb ? `${selectedPlan.data_gb} GB` : "Included"}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Calling</Text>
                <Text style={styles.detailValue}>
                  {selectedPlan.voice_minutes ? `${selectedPlan.voice_minutes} Minutes` : "Unlimited"}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>SMS</Text>
                <Text style={styles.detailValue}>
                  {selectedPlan.sms_count ? `${selectedPlan.sms_count} SMS` : "100 SMS/Day"}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footerAction}>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleProceedRecharge}>
              <Text style={styles.primaryBtnText}>Proceed with Recharge • ₹{selectedPlan.price}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {step === 4 && selectedProvider && selectedPlan && (
        <View style={styles.statusScreen}>
          {processing ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={TEAL} />
              <Text style={styles.statusTitle}>Processing Recharge...</Text>
              <Text style={styles.statusSub}>
                +91 {phoneNumber} • ₹{selectedPlan.price}
              </Text>
            </View>
          ) : errorMessage ? (
            <View style={styles.centered}>
              <Ionicons name="alert-circle" size={56} color="#DC2626" />
              <Text style={styles.statusTitle}>Recharge Failed</Text>
              <Text style={styles.errorText}>{errorMessage}</Text>
              <TouchableOpacity style={[styles.primaryBtn, { width: "100%", marginTop: 20 }]} onPress={handleProceedRecharge}>
                <Text style={styles.primaryBtnText}>Retry Recharge</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep(3)}>
                <Text style={styles.secondaryBtnText}>Back to Confirmation</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.centered}>
              <Ionicons name="checkmark-circle" size={64} color="#059669" />
              <Text style={styles.statusTitle}>Recharge Successful</Text>
              <Text style={styles.successAmount}>₹{selectedPlan.price}</Text>
              <Text style={styles.statusSub}>
                +91 {phoneNumber} • {selectedProvider.name}
              </Text>
              {transactionId && <Text style={styles.txId}>Transaction ID: {transactionId}</Text>}
              <TouchableOpacity
                style={[styles.primaryBtn, { width: "100%", marginTop: 24 }]}
                onPress={() => {
                  handleReset()
                  navigation?.navigate?.("Dashboard")
                }}
              >
                <Text style={styles.primaryBtnText}>Done</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={handleReset}>
                <Text style={styles.secondaryBtnText}>New Recharge</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F5F8F9" },
  flex1: { flex: 1 },
  stepContent: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  cardSub: { fontSize: 12, color: "#64748B", marginTop: 4 },
  phoneBox: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  phoneBoxValid: { borderColor: TEAL, backgroundColor: "#F4FAFB" },
  countryCode: {
    fontSize: 15,
    fontWeight: "700",
    color: "#475569",
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: "#E2E8F0",
  },
  phoneInput: { flex: 1, fontSize: 18, fontWeight: "700", color: "#0F172A", marginLeft: 10 },
  digitHint: { marginTop: 8, fontSize: 12, color: "#94A3B8" },
  digitHintValid: { color: TEAL, fontWeight: "600" },
  providerSection: { marginTop: 8 },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: "#1E293B", marginBottom: 10 },
  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  providerRowSelected: { borderColor: TEAL },
  providerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  providerBadge: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  providerBadgeText: { fontSize: 12, fontWeight: "800" },
  providerName: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  providerTagline: { fontSize: 12, color: "#64748B" },
  selectPill: {
    backgroundColor: "#EEF7F8",
    color: TEAL,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: "700",
  },
  step2Header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  step2HeaderLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIconBtn: { padding: 4 },
  providerBadgeSm: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  providerBadgeSmText: { fontSize: 10, fontWeight: "800" },
  step2Provider: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  step2Phone: { fontSize: 12, color: "#64748B" },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EEF7F8",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  editBtnText: { fontSize: 12, fontWeight: "700", color: TEAL },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: "#0F172A" },
  planList: { padding: 16, gap: 12 },
  planCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  planTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  planOperator: { fontSize: 11, fontWeight: "700", color: TEAL, marginBottom: 2 },
  planName: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  planPrice: { fontSize: 18, fontWeight: "800", color: TEAL },
  planValidity: { fontSize: 11, color: "#64748B" },
  planMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 8,
  },
  planMeta: { fontSize: 11, fontWeight: "600", color: "#334155" },
  emptyPlans: { textAlign: "center", color: "#64748B", marginTop: 32 },
  backLink: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  backLinkText: { fontSize: 13, fontWeight: "700", color: TEAL },
  confirmRow: { flexDirection: "row", alignItems: "center" },
  confirmPhone: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  confirmPlanTitle: { fontSize: 15, fontWeight: "700", color: "#0F172A", flex: 1 },
  confirmAmount: { fontSize: 22, fontWeight: "800", color: TEAL },
  divider: { height: 1, backgroundColor: "#F1F5F9", marginVertical: 12 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  detailLabel: { fontSize: 13, color: "#64748B" },
  detailValue: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
  footerAction: { padding: 16, backgroundColor: "#FFFFFF", borderTopWidth: 1, borderTopColor: "#E2E8F0" },
  primaryBtn: {
    backgroundColor: TEAL,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  secondaryBtn: {
    width: "100%",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryBtnText: { color: "#334155", fontSize: 14, fontWeight: "600" },
  statusScreen: { flex: 1, backgroundColor: "#FFFFFF", padding: 24, justifyContent: "center" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  statusTitle: { fontSize: 18, fontWeight: "700", color: "#0F172A", marginTop: 14 },
  statusSub: { fontSize: 13, color: "#64748B", marginTop: 6 },
  errorText: { fontSize: 13, color: "#DC2626", textAlign: "center", marginTop: 8 },
  successAmount: { fontSize: 30, fontWeight: "800", color: TEAL, marginTop: 6 },
  txId: { fontSize: 12, fontWeight: "700", color: "#334155", marginTop: 10 },
})
