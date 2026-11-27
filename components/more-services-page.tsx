"use client"

import React, { useMemo, useState } from "react"
import {
  ArrowLeft,
  Building2,
  Car,
  CreditCard,
  Droplets,
  Flame,
  GraduationCap,
  Landmark,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Tv,
  Wallet,
  Wifi,
  X,
  Zap,
} from "lucide-react"

interface ServiceItem {
  id: string
  label: string
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
}

interface ServiceGroup {
  title: string
  items: ServiceItem[]
}

const SERVICE_GROUPS: ServiceGroup[] = [
  {
    title: "Recharge & Telecom",
    items: [
      { id: "Recharge", label: "Recharge", subtitle: "Prepaid Mobile", icon: Smartphone, color: "text-[#047E8B]", bg: "bg-[#EEF7F8]" },
      { id: "DTH", label: "DTH", subtitle: "TV & Cable", icon: Tv, color: "text-[#047E8B]", bg: "bg-[#EEF7F8]" },
      { id: "Postpaid", label: "Postpaid", subtitle: "Mobile Bill", icon: Smartphone, color: "text-violet-600", bg: "bg-violet-50" },
      { id: "Broadband", label: "Broadband", subtitle: "Wi-Fi & Fiber", icon: Wifi, color: "text-[#047E8B]", bg: "bg-[#EEF7F8]" },
      { id: "Landline", label: "Landline", subtitle: "Fixed Line", icon: Phone, color: "text-emerald-600", bg: "bg-emerald-50" },
    ],
  },
  {
    title: "Utilities & Bills",
    items: [
      { id: "Electricity", label: "Electricity", subtitle: "Power Boards", icon: Zap, color: "text-emerald-600", bg: "bg-emerald-50" },
      { id: "Gas bill", label: "Gas bill", subtitle: "LPG Cylinder", icon: Flame, color: "text-rose-600", bg: "bg-rose-50" },
      { id: "Piped Gas", label: "Piped Gas", subtitle: "PNG Connection", icon: Flame, color: "text-orange-600", bg: "bg-orange-50" },
      { id: "Water Bill", label: "Water Bill", subtitle: "Municipal Water", icon: Droplets, color: "text-sky-600", bg: "bg-sky-50" },
    ],
  },
  {
    title: "Finance, Travel & Tax",
    items: [
      { id: "Credit card", label: "Credit card", subtitle: "Card Bill Pay", icon: CreditCard, color: "text-sky-600", bg: "bg-sky-50" },
      { id: "FASTag", label: "FASTag", subtitle: "Toll Recharge", icon: Car, color: "text-orange-600", bg: "bg-orange-50" },
      { id: "Insurance", label: "Insurance", subtitle: "LIC & Health", icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
      { id: "Loan EMI", label: "Loan EMI", subtitle: "NBFC & Banks", icon: Landmark, color: "text-indigo-600", bg: "bg-indigo-50" },
      { id: "Education", label: "Education", subtitle: "School & Fees", icon: GraduationCap, color: "text-amber-600", bg: "bg-amber-50" },
      { id: "Municipal Tax", label: "Municipal Tax", subtitle: "Property Tax", icon: Building2, color: "text-slate-700", bg: "bg-slate-100" },
    ],
  },
]

interface MoreServicesPageProps {
  walletBalance: number
  onBack: () => void
  onSelectService: (label: string) => void
  onOpenWallet: () => void
}

export function MoreServicesPage({
  walletBalance,
  onBack,
  onSelectService,
  onOpenWallet,
}: MoreServicesPageProps) {
  const [query, setQuery] = useState("")

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SERVICE_GROUPS
    return SERVICE_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.label.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q),
      ),
    })).filter((group) => group.items.length > 0)
  }, [query])

  return (
    <div className="flex h-full flex-col bg-[#F5F8F9]">
      <header className="flex items-center justify-between bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Home"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-base font-bold leading-tight">All Services</h1>
            <p className="text-[11px] text-white/80">Recharge, utility bills & payments</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenWallet}
          className="flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold text-white"
        >
          <Wallet className="h-3.5 w-3.5" />
          <span>₹{walletBalance.toLocaleString("en-IN")}</span>
        </button>
      </header>

      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-[#047E8B] focus-within:bg-white transition">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any recharge or bill service..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X className="h-4 w-4 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group) => (
            <section key={group.title}>
              <h2 className="mb-2.5 text-sm font-bold text-slate-800">{group.title}</h2>
              <div className="grid grid-cols-3 gap-3">
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectService(item.label)}
                      className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-white py-3.5 px-2 text-center shadow-[0_3px_10px_rgba(15,23,42,0.05)] hover:border-[#047E8B]/40 active:scale-95 transition"
                    >
                      <div className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${item.bg}`}>
                        <Icon className={`h-5 w-5 ${item.color}`} />
                      </div>
                      <span className="text-xs font-semibold text-slate-800 leading-tight">{item.label}</span>
                      <span className="mt-0.5 text-[10px] text-slate-400 leading-tight">{item.subtitle}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          ))
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center">
            <p className="text-sm font-bold text-slate-800">No service found</p>
            <p className="mt-1 text-xs text-slate-500">Try searching for Recharge, Electricity, DTH, or FASTag.</p>
          </div>
        )}
      </div>
    </div>
  )
}
