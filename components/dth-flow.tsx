"use client"

import React, { useMemo, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Tv,
  Wallet,
  X,
} from "lucide-react"

export interface DthProvider {
  id: string
  name: string
  shortName: string
  tagline: string
  color: string
  bg: string
  ring: string
}

export interface DthPlan {
  id: number
  providerId: string
  name: string
  category: "Popular" | "HD" | "Sports" | "Regional" | "Annual"
  price: number
  validity: string
  channels: string
  quality: string
  benefits: string[]
}

export interface CompletedDthRecharge {
  transactionId: string
  subscriberId: string
  provider: DthProvider
  plan: DthPlan
  timestamp: string
}

export const DTH_PROVIDERS: DthProvider[] = [
  {
    id: "tata_play",
    name: "Tata Play",
    shortName: "TATA",
    tagline: "HD & Binge Packs",
    color: "text-pink-700",
    bg: "bg-pink-50",
    ring: "border-pink-200",
  },
  {
    id: "airtel_dth",
    name: "Airtel Digital TV",
    shortName: "AIRT",
    tagline: "Xstream & HD Packs",
    color: "text-rose-600",
    bg: "bg-rose-50",
    ring: "border-rose-200",
  },
  {
    id: "dish_tv",
    name: "Dish TV",
    shortName: "DISH",
    tagline: "Super Family Packs",
    color: "text-orange-700",
    bg: "bg-orange-50",
    ring: "border-orange-200",
  },
  {
    id: "sun_direct",
    name: "Sun Direct",
    shortName: "SUN",
    tagline: "South & Value Packs",
    color: "text-amber-700",
    bg: "bg-amber-50",
    ring: "border-amber-200",
  },
  {
    id: "d2h",
    name: "d2h (Videocon)",
    shortName: "d2h",
    tagline: "Gold & Platinum HD",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    ring: "border-indigo-200",
  },
]

export const DTH_PLANS: DthPlan[] = [
  // Tata Play
  {
    id: 501,
    providerId: "tata_play",
    name: "Tata Play Hindi Lite",
    category: "Popular",
    price: 229,
    validity: "1 Month",
    channels: "160+ Channels",
    quality: "SD Pack",
    benefits: ["Hindi Entertainment", "News & Movies"],
  },
  {
    id: 502,
    providerId: "tata_play",
    name: "Tata Play Dhamaal Mix HD",
    category: "HD",
    price: 349,
    validity: "1 Month",
    channels: "225+ Channels (40 HD)",
    quality: "Full HD",
    benefits: ["Star Plus HD", "Colors HD", "Zee Cinema HD"],
  },
  {
    id: 503,
    providerId: "tata_play",
    name: "Tata Play Sports Cricket HD",
    category: "Sports",
    price: 425,
    validity: "1 Month",
    channels: "240+ Channels (55 HD)",
    quality: "HD Sports",
    benefits: ["Star Sports 1 HD", "Sony Ten HD", "Hindi Entertainment"],
  },
  {
    id: 504,
    providerId: "tata_play",
    name: "Tata Play Bengali/Regional",
    category: "Regional",
    price: 265,
    validity: "1 Month",
    channels: "180+ Channels",
    quality: "SD Pack",
    benefits: ["Regional Entertainment", "Movies & Music"],
  },
  {
    id: 505,
    providerId: "tata_play",
    name: "Tata Play Annual Dhamaal HD",
    category: "Annual",
    price: 3899,
    validity: "12 Months",
    channels: "240+ Channels (45 HD)",
    quality: "Full HD",
    benefits: ["1 Month Extra Free", "All Hindi & Sports HD"],
  },

  // Airtel Digital TV
  {
    id: 601,
    providerId: "airtel_dth",
    name: "Airtel Hindi Value",
    category: "Popular",
    price: 249,
    validity: "1 Month",
    channels: "175+ Channels",
    quality: "SD Pack",
    benefits: ["Sony, Zee & Star SD", "Kids & News"],
  },
  {
    id: 602,
    providerId: "airtel_dth",
    name: "Airtel Entertainment HD",
    category: "HD",
    price: 369,
    validity: "1 Month",
    channels: "230+ Channels (48 HD)",
    quality: "Full HD",
    benefits: ["Star, Sony & Colors HD", "Movie Channels"],
  },
  {
    id: 603,
    providerId: "airtel_dth",
    name: "Airtel Sports Dhamaka HD",
    category: "Sports",
    price: 459,
    validity: "1 Month",
    channels: "255+ Channels (60 HD)",
    quality: "HD Sports",
    benefits: ["Star Sports HD", "Sports 18 HD", "Sony Ten HD"],
  },
  {
    id: 604,
    providerId: "airtel_dth",
    name: "Airtel South Regional Lite",
    category: "Regional",
    price: 259,
    validity: "1 Month",
    channels: "190+ Channels",
    quality: "SD Pack",
    benefits: ["Tamil, Telugu, Kannada & Malayalam"],
  },
  {
    id: 605,
    providerId: "airtel_dth",
    name: "Airtel Annual Mega HD",
    category: "Annual",
    price: 3999,
    validity: "12 Months",
    channels: "250+ Channels (55 HD)",
    quality: "Full HD",
    benefits: ["12 Months Uninterrupted HD", "Free Xstream App"],
  },

  // Dish TV
  {
    id: 701,
    providerId: "dish_tv",
    name: "Dish Super Family",
    category: "Popular",
    price: 215,
    validity: "1 Month",
    channels: "165+ Channels",
    quality: "SD Pack",
    benefits: ["Hindi GEC", "Movies & News"],
  },
  {
    id: 702,
    providerId: "dish_tv",
    name: "Dish Royale HD",
    category: "HD",
    price: 339,
    validity: "1 Month",
    channels: "220+ Channels (42 HD)",
    quality: "Full HD",
    benefits: ["Zee HD", "Sony HD", "Discovery HD"],
  },
  {
    id: 703,
    providerId: "dish_tv",
    name: "Dish Sports Combo HD",
    category: "Sports",
    price: 419,
    validity: "1 Month",
    channels: "235+ Channels (50 HD)",
    quality: "HD Sports",
    benefits: ["All Cricket & Football HD", "Entertainment"],
  },
  {
    id: 704,
    providerId: "dish_tv",
    name: "Dish Annual Family HD",
    category: "Annual",
    price: 3699,
    validity: "12 Months",
    channels: "225+ Channels (45 HD)",
    quality: "Full HD",
    benefits: ["1 Month Bonus Validity", "Full Family Pack"],
  },

  // Sun Direct
  {
    id: 801,
    providerId: "sun_direct",
    name: "Sun Economy Pack",
    category: "Popular",
    price: 185,
    validity: "1 Month",
    channels: "150+ Channels",
    quality: "SD Pack",
    benefits: ["Sun Network Channels", "News & Kids"],
  },
  {
    id: 802,
    providerId: "sun_direct",
    name: "Sun Tamil/Telugu HD",
    category: "Regional",
    price: 279,
    validity: "1 Month",
    channels: "195+ Channels (35 HD)",
    quality: "Full HD",
    benefits: ["Sun TV HD", "KTV HD", "Gemini HD"],
  },
  {
    id: 803,
    providerId: "sun_direct",
    name: "Sun Sports Value HD",
    category: "Sports",
    price: 365,
    validity: "1 Month",
    channels: "210+ Channels (40 HD)",
    quality: "HD Sports",
    benefits: ["Star Sports HD", "Sun Sports & Movies"],
  },
  {
    id: 804,
    providerId: "sun_direct",
    name: "Sun Annual Super HD",
    category: "Annual",
    price: 3199,
    validity: "12 Months",
    channels: "200+ Channels (38 HD)",
    quality: "Full HD",
    benefits: ["12 Months Validity", "Regional + Sports HD"],
  },

  // d2h
  {
    id: 901,
    providerId: "d2h",
    name: "d2h Silver Hindi",
    category: "Popular",
    price: 225,
    validity: "1 Month",
    channels: "170+ Channels",
    quality: "SD Pack",
    benefits: ["Hindi Entertainment", "Kids & Music"],
  },
  {
    id: 902,
    providerId: "d2h",
    name: "d2h Gold HD",
    category: "HD",
    price: 349,
    validity: "1 Month",
    channels: "225+ Channels (44 HD)",
    quality: "Full HD",
    benefits: ["Colors HD", "Star Gold HD", "Sony SAB HD"],
  },
  {
    id: 903,
    providerId: "d2h",
    name: "d2h Platinum Sports HD",
    category: "Sports",
    price: 449,
    validity: "1 Month",
    channels: "250+ Channels (58 HD)",
    quality: "HD Sports",
    benefits: ["Star Sports HD", "Sony Ten HD", "English Movies"],
  },
  {
    id: 904,
    providerId: "d2h",
    name: "d2h Annual Gold HD",
    category: "Annual",
    price: 3799,
    validity: "12 Months",
    channels: "230+ Channels (45 HD)",
    quality: "Full HD",
    benefits: ["1 Month Extra Free", "Full HD Pack"],
  },
]

function DthBadge({ provider, size = "md" }: { provider: DthProvider; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-8 w-8 text-[10px]" : "h-11 w-11 text-[11px]"
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border font-extrabold ${dims} ${provider.bg} ${provider.color} ${provider.ring}`}
    >
      {provider.shortName}
    </div>
  )
}

interface DthFlowProps {
  walletBalance: number
  initialSubscriberId?: string
  onClose: () => void
  onProcessDthRecharge: (params: {
    subscriberId: string
    provider: DthProvider
    plan: DthPlan
  }) => Promise<CompletedDthRecharge>
  onOpenAddMoney: () => void
}

type FlowStep = 1 | 2 | 3 | 4

export function DthFlow({
  walletBalance,
  initialSubscriberId = "",
  onClose,
  onProcessDthRecharge,
  onOpenAddMoney,
}: DthFlowProps) {
  const [step, setStep] = useState<FlowStep>(1)
  const [subscriberId, setSubscriberId] = useState(
    initialSubscriberId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 14),
  )
  const [selectedProvider, setSelectedProvider] = useState<DthProvider | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<DthPlan | null>(null)
  const [planSearch, setPlanSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")

  const [processing, setProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [completedResult, setCompletedResult] = useState<CompletedDthRecharge | null>(null)

  const isSubscriberValid = /^[a-zA-Z0-9]{6,14}$/.test(subscriberId)

  const providerPlans = useMemo(() => {
    if (!selectedProvider) return []
    const q = planSearch.trim().toLowerCase()
    return DTH_PLANS.filter((plan) => {
      if (plan.providerId !== selectedProvider.id) return false
      if (selectedCategory !== "All" && plan.category !== selectedCategory) return false
      if (!q) return true
      return [
        String(plan.price),
        plan.name,
        plan.validity,
        plan.channels,
        plan.quality,
        ...plan.benefits,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [selectedProvider, planSearch, selectedCategory])

  const handleSubscriberChange = (value: string) => {
    setSubscriberId(value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 14))
  }

  const handleSelectProvider = (provider: DthProvider) => {
    setSelectedProvider(provider)
    setPlanSearch("")
    setSelectedCategory("All")
    setStep(2)
  }

  const handleSelectPlan = (plan: DthPlan) => {
    setSelectedPlan(plan)
    setErrorMessage(null)
    setStep(3)
  }

  const handleProceedRecharge = async () => {
    if (!selectedProvider || !selectedPlan || !isSubscriberValid) return
    setStep(4)
    setProcessing(true)
    setErrorMessage(null)
    setCompletedResult(null)

    try {
      const result = await onProcessDthRecharge({
        subscriberId,
        provider: selectedProvider,
        plan: selectedPlan,
      })
      setCompletedResult(result)
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to complete DTH recharge. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setSubscriberId("")
    setSelectedProvider(null)
    setSelectedPlan(null)
    setPlanSearch("")
    setSelectedCategory("All")
    setErrorMessage(null)
    setCompletedResult(null)
    setStep(1)
  }

  return (
    <div className="flex h-full flex-col bg-[#F5F8F9]">
      {/* Step 1: Enter Subscriber ID & Auto-show DTH Providers */}
      {step === 1 && (
        <>
          <header className="flex items-center justify-between bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to Home"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-bold leading-tight">DTH Recharge</h1>
                <p className="text-[11px] text-white/80">Step 1 of 3 • Enter Subscriber ID</p>
              </div>
            </div>
            <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              ₹{walletBalance.toLocaleString("en-IN")}
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <label htmlFor="dth-subscriber-input" className="block text-sm font-bold text-slate-900">
                Enter Subscriber ID / VC Number
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Enter at least 6 digits or registered mobile number to select DTH operator
              </p>

              <div
                className={`mt-4 flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 transition ${
                  isSubscriberValid
                    ? "border-[#047E8B] bg-[#F4FAFB]"
                    : "border-slate-200 bg-white focus-within:border-[#047E8B]"
                }`}
              >
                <Tv className="h-5 w-5 shrink-0 text-[#047E8B]" />
                <input
                  id="dth-subscriber-input"
                  type="text"
                  autoFocus
                  maxLength={14}
                  value={subscriberId}
                  onChange={(e) => handleSubscriberChange(e.target.value)}
                  placeholder="e.g. 1002345678"
                  className="w-full bg-transparent text-lg font-bold tracking-wider text-slate-900 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-300"
                />
                {subscriberId.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSubscriberId("")}
                    aria-label="Clear subscriber ID"
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className={isSubscriberValid ? "font-semibold text-[#047E8B]" : "text-slate-400"}>
                  {isSubscriberValid ? "Valid Subscriber ID" : `${subscriberId.length}/6+ characters entered`}
                </span>
                {isSubscriberValid && <CheckCircle2 className="h-4 w-4 text-[#047E8B]" />}
              </div>
            </div>

            {isSubscriberValid && (
              <div className="mt-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <h2 className="mb-3 text-sm font-bold text-slate-800">Select DTH Operator</h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {DTH_PROVIDERS.map((provider) => {
                    const isSelected = selectedProvider?.id === provider.id
                    return (
                      <button
                        key={provider.id}
                        type="button"
                        onClick={() => handleSelectProvider(provider)}
                        className={`flex items-center justify-between rounded-2xl border bg-white p-3.5 text-left shadow-xs active:scale-[0.98] transition ${
                          isSelected
                            ? "border-[#047E8B] ring-2 ring-[#047E8B]/20"
                            : "border-slate-100 hover:border-[#047E8B]/40"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <DthBadge provider={provider} />
                          <div>
                            <p className="text-sm font-bold text-slate-900">{provider.name}</p>
                            <p className="text-xs text-slate-500">{provider.tagline}</p>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#EEF7F8] px-2.5 py-1 text-[11px] font-bold text-[#047E8B]">
                          Select
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Step 2: Select DTH Plan */}
      {step === 2 && selectedProvider && (
        <>
          <header className="bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3 text-white shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Back to Subscriber ID"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <DthBadge provider={selectedProvider} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight">{selectedProvider.name}</p>
                  <p className="text-xs font-medium text-white/85">ID: {subscriberId}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Edit subscriber ID"
                className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 active:scale-95 transition"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </header>

          <div className="border-b border-slate-200 bg-white px-4 pt-3 pb-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-[#047E8B] focus-within:bg-white transition">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={planSearch}
                onChange={(e) => setPlanSearch(e.target.value)}
                placeholder="Search DTH packs by price, HD, sports, channels..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              {planSearch && (
                <button type="button" onClick={() => setPlanSearch("")} aria-label="Clear plan search">
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              )}
            </div>

            <div className="mt-2.5 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {["All", "Popular", "HD", "Sports", "Regional", "Annual"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-[#047E8B] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
            {providerPlans.length > 0 ? (
              providerPlans.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className="w-full rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs hover:border-[#047E8B] active:scale-[0.99] transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-md bg-[#EEF7F8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#047E8B]">
                        {plan.category}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-slate-900">{plan.name}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-[#047E8B]">₹{plan.price}</p>
                      <p className="text-[11px] font-semibold text-slate-500">Validity: {plan.validity}</p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Tv className="h-3.5 w-3.5 shrink-0 text-[#047E8B]" />
                      <span className="truncate font-semibold">{plan.channels}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate font-semibold">{plan.quality}</span>
                    </div>
                  </div>

                  {plan.benefits.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {plan.benefits.map((benefit) => (
                        <span
                          key={benefit}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          <Sparkles className="h-3 w-3 text-amber-500" />
                          {benefit}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              ))
            ) : (
              <div className="rounded-2xl bg-white p-8 text-center border border-slate-100">
                <p className="text-sm font-bold text-slate-800">No matching DTH plans found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try searching another amount, channel count, or switch category filter.
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Step 3: DTH Recharge Confirmation */}
      {step === 3 && selectedProvider && selectedPlan && (
        <>
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
            <button
              type="button"
              onClick={() => setStep(2)}
              aria-label="Back to DTH Plans"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold leading-tight">Confirm DTH Recharge</h1>
              <p className="text-[11px] text-white/80">Step 3 of 3 • Review details</p>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
              <div className="flex items-center gap-3">
                <DthBadge provider={selectedProvider} />
                <div>
                  <p className="text-xs font-medium text-slate-500">{selectedProvider.name}</p>
                  <p className="text-base font-bold text-slate-900">ID: {subscriberId}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Change
              </button>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#047E8B]">
                    {selectedPlan.category}
                  </p>
                  <h2 className="mt-0.5 text-base font-bold text-slate-900">{selectedPlan.name}</h2>
                </div>
                <p className="text-2xl font-extrabold text-[#047E8B]">₹{selectedPlan.price}</p>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Pack Validity</span>
                  <span className="font-bold text-slate-900">{selectedPlan.validity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Channels</span>
                  <span className="font-bold text-slate-900">{selectedPlan.channels}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Picture Quality</span>
                  <span className="font-bold text-slate-900">{selectedPlan.quality}</span>
                </div>
              </div>

              {selectedPlan.benefits.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Included Channels & Benefits</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPlan.benefits.map((b) => (
                      <span
                        key={b}
                        className="rounded-full bg-[#EEF7F8] px-2.5 py-1 text-xs font-semibold text-[#047E8B]"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#EEF7F8] p-4 border border-[#CBE7EA]">
              <div className="flex items-center gap-2.5">
                <Wallet className="h-5 w-5 text-[#047E8B]" />
                <div>
                  <p className="text-xs font-medium text-[#055E68]">Wallet Balance</p>
                  <p className="text-sm font-bold text-[#055E68]">₹{walletBalance.toLocaleString("en-IN")}</p>
                </div>
              </div>
              {walletBalance < selectedPlan.price ? (
                <button
                  type="button"
                  onClick={onOpenAddMoney}
                  className="rounded-lg bg-[#047E8B] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Add Money
                </button>
              ) : (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" /> Ready to pay
                </span>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={handleProceedRecharge}
              className="w-full rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#036B76] active:scale-[0.99] transition"
            >
              Proceed with DTH Recharge • ₹{selectedPlan.price}
            </button>
          </div>
        </>
      )}

      {/* Step 4: Processing / Success / Failure */}
      {step === 4 && selectedProvider && selectedPlan && (
        <div className="flex flex-1 flex-col justify-between bg-white px-5 py-8">
          {processing ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EEF7F8]">
                <Loader2 className="h-10 w-10 animate-spin text-[#047E8B]" />
              </div>
              <h2 className="mt-5 text-lg font-bold text-slate-900">Processing DTH Recharge...</h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Recharging <span className="font-semibold text-slate-800">{selectedProvider.name}</span> ID{" "}
                <span className="font-semibold text-slate-800">{subscriberId}</span> for{" "}
                <span className="font-bold text-[#047E8B]">₹{selectedPlan.price}</span>
              </p>
            </div>
          ) : errorMessage ? (
            <>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-50">
                  <AlertCircle className="h-11 w-11 text-rose-600" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">DTH Recharge Failed</h2>
                <p className="mt-2 max-w-xs text-sm text-rose-600 font-medium">{errorMessage}</p>
                <div className="mt-5 w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs space-y-1.5 text-slate-600">
                  <div className="flex justify-between">
                    <span>Subscriber ID</span>
                    <span className="font-bold text-slate-900">{subscriberId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Operator</span>
                    <span className="font-bold text-slate-900">{selectedProvider.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount</span>
                    <span className="font-bold text-slate-900">₹{selectedPlan.price}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleProceedRecharge}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry Recharge
                </button>
                {walletBalance < selectedPlan.price && (
                  <button
                    type="button"
                    onClick={onOpenAddMoney}
                    className="w-full rounded-xl bg-[#EEF7F8] py-3 text-sm font-bold text-[#047E8B]"
                  >
                    Add Money to Wallet
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700"
                >
                  Back to Confirmation
                </button>
              </div>
            </>
          ) : completedResult ? (
            <>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-emerald-600">
                  DTH Recharge Successful
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">₹{completedResult.plan.price}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {completedResult.provider.name} • ID {completedResult.subscriberId}
                </p>

                <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono font-bold text-slate-900">{completedResult.transactionId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Pack</span>
                    <span className="font-bold text-slate-900">{completedResult.plan.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Validity</span>
                    <span className="font-bold text-slate-900">{completedResult.plan.validity}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Channels</span>
                    <span className="font-bold text-slate-900">{completedResult.plan.channels}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Time</span>
                    <span className="font-semibold text-slate-700">{completedResult.timestamp}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
                >
                  Done
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700"
                >
                  <Tv className="h-4 w-4" />
                  New DTH Recharge
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
