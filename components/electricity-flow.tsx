"use client"

import React, { useMemo, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  Wallet,
  X,
  Zap,
} from "lucide-react"

export interface ElectricityProvider {
  id: string
  name: string
  shortName: string
  state: string
  color: string
  bg: string
  ring: string
}

export interface ElectricityBill {
  billNumber: string
  consumerName: string
  billingPeriod: string
  dueDate: string
  unitsConsumed: number
  amount: number
}

export interface CompletedElectricityPayment {
  transactionId: string
  consumerNumber: string
  provider: ElectricityProvider
  bill: ElectricityBill
  timestamp: string
}

export const ELECTRICITY_PROVIDERS: ElectricityProvider[] = [
  {
    id: "msedcl",
    name: "MSEDCL (Mahavitaran)",
    shortName: "MSED",
    state: "Maharashtra",
    color: "text-amber-700",
    bg: "bg-amber-50",
    ring: "border-amber-200",
  },
  {
    id: "tata_power",
    name: "Tata Power",
    shortName: "TATA",
    state: "Mumbai / Delhi",
    color: "text-blue-700",
    bg: "bg-blue-50",
    ring: "border-blue-200",
  },
  {
    id: "bescom",
    name: "BESCOM (Bangalore Electricity)",
    shortName: "BESC",
    state: "Karnataka",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    ring: "border-emerald-200",
  },
  {
    id: "bses",
    name: "BSES Rajdhani / Yamuna",
    shortName: "BSES",
    state: "Delhi NCR",
    color: "text-rose-600",
    bg: "bg-rose-50",
    ring: "border-rose-200",
  },
  {
    id: "uppcl",
    name: "UPPCL (Uttar Pradesh Power)",
    shortName: "UPPC",
    state: "Uttar Pradesh",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    ring: "border-indigo-200",
  },
  {
    id: "wbsedcl",
    name: "WBSEDCL (West Bengal Power)",
    shortName: "WBSE",
    state: "West Bengal",
    color: "text-teal-700",
    bg: "bg-teal-50",
    ring: "border-teal-200",
  },
  {
    id: "tneb",
    name: "TNEB (TANGEDCO)",
    shortName: "TNEB",
    state: "Tamil Nadu",
    color: "text-orange-700",
    bg: "bg-orange-50",
    ring: "border-orange-200",
  },
  {
    id: "pspcl",
    name: "PSPCL (Punjab State Power)",
    shortName: "PSPC",
    state: "Punjab",
    color: "text-sky-700",
    bg: "bg-sky-50",
    ring: "border-sky-200",
  },
  {
    id: "torrent",
    name: "Torrent Power",
    shortName: "TORR",
    state: "Gujarat / UP",
    color: "text-violet-700",
    bg: "bg-violet-50",
    ring: "border-violet-200",
  },
  {
    id: "cesc",
    name: "CESC Limited",
    shortName: "CESC",
    state: "Kolkata",
    color: "text-cyan-700",
    bg: "bg-cyan-50",
    ring: "border-cyan-200",
  },
]

const SAMPLE_CONSUMER_NAMES = [
  "Rajesh Kumar",
  "Anita Deshmukh",
  "Vikram Singh",
  "Meera Krishnan",
  "Suresh Patil",
  "Kavita Joshi",
]

function buildBillForConsumer(consumerNumber: string, provider: ElectricityProvider): ElectricityBill {
  const seed = consumerNumber.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const units = 110 + (seed % 260)
  const amount = 650 + ((seed * 17) % 2450)
  const consumerName = SAMPLE_CONSUMER_NAMES[seed % SAMPLE_CONSUMER_NAMES.length]
  const billNumber = `${provider.shortName}-${(100000 + (seed * 97) % 899999).toString()}`

  return {
    billNumber,
    consumerName,
    billingPeriod: "Nov 2026",
    dueDate: "05 Dec 2026",
    unitsConsumed: units,
    amount,
  }
}

function BoardBadge({ provider, size = "md" }: { provider: ElectricityProvider; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-8 w-8 text-[10px]" : "h-11 w-11 text-[11px]"
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border font-extrabold ${dims} ${provider.bg} ${provider.color} ${provider.ring}`}
    >
      {provider.shortName}
    </div>
  )
}

interface ElectricityFlowProps {
  walletBalance: number
  initialConsumerNumber?: string
  onClose: () => void
  onProcessPayment: (params: {
    consumerNumber: string
    provider: ElectricityProvider
    bill: ElectricityBill
  }) => Promise<CompletedElectricityPayment>
  onOpenAddMoney: () => void
}

type FlowStep = 1 | 2 | 3 | 4

export function ElectricityFlow({
  walletBalance,
  initialConsumerNumber = "",
  onClose,
  onProcessPayment,
  onOpenAddMoney,
}: ElectricityFlowProps) {
  const [step, setStep] = useState<FlowStep>(1)
  const [consumerNumber, setConsumerNumber] = useState(
    initialConsumerNumber.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16),
  )
  const [boardSearch, setBoardSearch] = useState("")
  const [selectedProvider, setSelectedProvider] = useState<ElectricityProvider | null>(null)
  const [fetchedBill, setFetchedBill] = useState<ElectricityBill | null>(null)
  const [customAmountInput, setCustomAmountInput] = useState("")

  const [processing, setProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [completedResult, setCompletedResult] = useState<CompletedElectricityPayment | null>(null)

  const isConsumerValid = /^[a-zA-Z0-9]{6,16}$/.test(consumerNumber)

  const filteredProviders = useMemo(() => {
    const q = boardSearch.trim().toLowerCase()
    if (!q) return ELECTRICITY_PROVIDERS
    return ELECTRICITY_PROVIDERS.filter((p) =>
      [p.name, p.shortName, p.state].join(" ").toLowerCase().includes(q),
    )
  }, [boardSearch])

  const effectiveAmount = useMemo(() => {
    const parsed = Number(customAmountInput)
    if (customAmountInput.trim() && !Number.isNaN(parsed) && parsed > 0) {
      return Math.round(parsed)
    }
    return fetchedBill?.amount ?? 0
  }, [customAmountInput, fetchedBill])

  const handleConsumerChange = (value: string) => {
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16)
    setConsumerNumber(cleaned)
  }

  const handleSelectProvider = (provider: ElectricityProvider) => {
    const bill = buildBillForConsumer(consumerNumber, provider)
    setSelectedProvider(provider)
    setFetchedBill(bill)
    setCustomAmountInput(String(bill.amount))
    setStep(2)
  }

  const handleContinueToConfirm = () => {
    if (!fetchedBill || effectiveAmount <= 0) return
    setFetchedBill({ ...fetchedBill, amount: effectiveAmount })
    setErrorMessage(null)
    setStep(3)
  }

  const handleProceedPayment = async () => {
    if (!selectedProvider || !fetchedBill || !isConsumerValid) return
    const billToPay: ElectricityBill = { ...fetchedBill, amount: effectiveAmount }
    setStep(4)
    setProcessing(true)
    setErrorMessage(null)
    setCompletedResult(null)

    try {
      const result = await onProcessPayment({
        consumerNumber,
        provider: selectedProvider,
        bill: billToPay,
      })
      setCompletedResult(result)
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to complete electricity bill payment. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setConsumerNumber("")
    setBoardSearch("")
    setSelectedProvider(null)
    setFetchedBill(null)
    setCustomAmountInput("")
    setErrorMessage(null)
    setCompletedResult(null)
    setStep(1)
  }

  return (
    <div className="flex h-full flex-col bg-[#F5F8F9]">
      {/* Step 1: Enter Consumer Number & Auto-show Electricity Providers */}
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
                <h1 className="text-base font-bold leading-tight">Electricity Bill</h1>
                <p className="text-[11px] text-white/80">Step 1 of 3 • Enter consumer number</p>
              </div>
            </div>
            <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              ₹{walletBalance.toLocaleString("en-IN")}
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <label htmlFor="electricity-consumer-input" className="block text-sm font-bold text-slate-900">
                Enter Consumer / CA Number
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Enter at least 6 digits/characters to view available electricity boards
              </p>

              <div
                className={`mt-4 flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 transition ${
                  isConsumerValid
                    ? "border-[#047E8B] bg-[#F4FAFB]"
                    : "border-slate-200 bg-white focus-within:border-[#047E8B]"
                }`}
              >
                <Zap className="h-5 w-5 shrink-0 text-[#047E8B]" />
                <input
                  id="electricity-consumer-input"
                  type="text"
                  autoFocus
                  maxLength={16}
                  value={consumerNumber}
                  onChange={(e) => handleConsumerChange(e.target.value)}
                  placeholder="e.g. 1000458921"
                  className="w-full bg-transparent text-lg font-bold tracking-wider text-slate-900 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-300"
                />
                {consumerNumber.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setConsumerNumber("")}
                    aria-label="Clear consumer number"
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className={isConsumerValid ? "font-semibold text-[#047E8B]" : "text-slate-400"}>
                  {isConsumerValid
                    ? "Valid consumer number"
                    : `${consumerNumber.length}/6+ characters entered`}
                </span>
                {isConsumerValid && <CheckCircle2 className="h-4 w-4 text-[#047E8B]" />}
              </div>
            </div>

            {isConsumerValid && (
              <div className="mt-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <h2 className="mb-2.5 text-sm font-bold text-slate-800">Select Electricity Provider</h2>

                <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:border-[#047E8B]">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={boardSearch}
                    onChange={(e) => setBoardSearch(e.target.value)}
                    placeholder="Search electricity board or state..."
                    className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  {boardSearch && (
                    <button type="button" onClick={() => setBoardSearch("")}>
                      <X className="h-4 w-4 text-slate-400" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {filteredProviders.map((provider) => {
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
                        <div className="flex items-center gap-3 min-w-0 pr-2">
                          <BoardBadge provider={provider} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">{provider.name}</p>
                            <p className="text-xs text-slate-500">{provider.state}</p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#EEF7F8] px-2.5 py-1 text-[11px] font-bold text-[#047E8B]">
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

      {/* Step 2: Bill Summary & Amount Selection */}
      {step === 2 && selectedProvider && fetchedBill && (
        <>
          <header className="bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3 text-white shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Back to Consumer Number"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <BoardBadge provider={selectedProvider} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight">{selectedProvider.name}</p>
                  <p className="text-xs font-medium text-white/85">CA No: {consumerNumber}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Edit consumer number"
                className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 active:scale-95 transition"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
            {/* Fetched Bill Details Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    Bill Fetched
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-slate-900">{fetchedBill.consumerName}</h2>
                  <p className="text-xs text-slate-500">Bill No: {fetchedBill.billNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-slate-500">Bill Due</p>
                  <p className="text-2xl font-extrabold text-[#047E8B]">₹{fetchedBill.amount.toLocaleString("en-IN")}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div className="flex items-center gap-1.5 text-slate-700">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#047E8B]" />
                  <div>
                    <p className="text-[10px] text-slate-400">Due Date</p>
                    <p className="font-bold text-slate-800">{fetchedBill.dueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-[10px] text-slate-400">Cycle</p>
                    <p className="font-bold text-slate-800">{fetchedBill.billingPeriod}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <Zap className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-[10px] text-slate-400">Units</p>
                    <p className="font-bold text-slate-800">{fetchedBill.unitsConsumed} kWh</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Editable Bill Amount Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <label htmlFor="electricity-amount-input" className="block text-sm font-bold text-slate-900">
                Payment Amount (₹)
              </label>
              <p className="mt-0.5 text-xs text-slate-500">Pay full fetched due or enter custom amount</p>

              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-slate-200 px-3.5 py-2.5 focus-within:border-[#047E8B]">
                <span className="text-lg font-extrabold text-[#047E8B]">₹</span>
                <input
                  id="electricity-amount-input"
                  type="number"
                  value={customAmountInput}
                  onChange={(e) => setCustomAmountInput(e.target.value)}
                  placeholder={String(fetchedBill.amount)}
                  className="w-full bg-transparent text-xl font-extrabold text-slate-900 outline-none"
                />
              </div>

              <div className="mt-3 flex gap-2">
                {[fetchedBill.amount, 500, 1000, 2000].map((preset, idx) => (
                  <button
                    key={`${preset}-${idx}`}
                    type="button"
                    onClick={() => setCustomAmountInput(String(preset))}
                    className={`flex-1 rounded-lg border py-2 text-xs font-bold transition ${
                      Number(customAmountInput) === preset
                        ? "border-[#047E8B] bg-[#EEF7F8] text-[#047E8B]"
                        : "border-slate-200 text-slate-700"
                    }`}
                  >
                    {idx === 0 ? `Due ₹${preset}` : `₹${preset}`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={handleContinueToConfirm}
              disabled={effectiveAmount <= 0}
              className="w-full rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#036B76] disabled:opacity-50 active:scale-[0.99] transition"
            >
              Continue • ₹{effectiveAmount.toLocaleString("en-IN")}
            </button>
          </div>
        </>
      )}

      {/* Step 3: Electricity Bill Confirmation */}
      {step === 3 && selectedProvider && fetchedBill && (
        <>
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
            <button
              type="button"
              onClick={() => setStep(2)}
              aria-label="Back to Bill Details"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold leading-tight">Confirm Bill Payment</h1>
              <p className="text-[11px] text-white/80">Step 3 of 3 • Review details</p>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <BoardBadge provider={selectedProvider} />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-500">{selectedProvider.name}</p>
                  <p className="text-base font-bold text-slate-900">CA No: {consumerNumber}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Change
              </button>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#047E8B]">Electricity Bill</p>
                  <h2 className="mt-0.5 text-base font-bold text-slate-900">{fetchedBill.consumerName}</h2>
                </div>
                <p className="text-2xl font-extrabold text-[#047E8B]">₹{effectiveAmount.toLocaleString("en-IN")}</p>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Bill Number</span>
                  <span className="font-bold text-slate-900">{fetchedBill.billNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Billing Cycle</span>
                  <span className="font-bold text-slate-900">{fetchedBill.billingPeriod}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Due Date</span>
                  <span className="font-bold text-slate-900">{fetchedBill.dueDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Units Consumed</span>
                  <span className="font-bold text-slate-900">{fetchedBill.unitsConsumed} kWh</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#EEF7F8] p-4 border border-[#CBE7EA]">
              <div className="flex items-center gap-2.5">
                <Wallet className="h-5 w-5 text-[#047E8B]" />
                <div>
                  <p className="text-xs font-medium text-[#055E68]">Wallet Balance</p>
                  <p className="text-sm font-bold text-[#055E68]">₹{walletBalance.toLocaleString("en-IN")}</p>
                </div>
              </div>
              {walletBalance < effectiveAmount ? (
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
              onClick={handleProceedPayment}
              className="w-full rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#036B76] active:scale-[0.99] transition"
            >
              Proceed with Bill Payment • ₹{effectiveAmount.toLocaleString("en-IN")}
            </button>
          </div>
        </>
      )}

      {/* Step 4: Processing / Success / Failure */}
      {step === 4 && selectedProvider && fetchedBill && (
        <div className="flex flex-1 flex-col justify-between bg-white px-5 py-8">
          {processing ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EEF7F8]">
                <Loader2 className="h-10 w-10 animate-spin text-[#047E8B]" />
              </div>
              <h2 className="mt-5 text-lg font-bold text-slate-900">Processing Bill Payment...</h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Paying <span className="font-semibold text-slate-800">{selectedProvider.name}</span> for CA{" "}
                <span className="font-semibold text-slate-800">{consumerNumber}</span> (
                <span className="font-bold text-[#047E8B]">₹{effectiveAmount.toLocaleString("en-IN")}</span>)
              </p>
            </div>
          ) : errorMessage ? (
            <>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-50">
                  <AlertCircle className="h-11 w-11 text-rose-600" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">Bill Payment Failed</h2>
                <p className="mt-2 max-w-xs text-sm text-rose-600 font-medium">{errorMessage}</p>
                <div className="mt-5 w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs space-y-1.5 text-slate-600">
                  <div className="flex justify-between">
                    <span>Consumer No</span>
                    <span className="font-bold text-slate-900">{consumerNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Provider</span>
                    <span className="font-bold text-slate-900">{selectedProvider.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount</span>
                    <span className="font-bold text-slate-900">₹{effectiveAmount.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleProceedPayment}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry Payment
                </button>
                {walletBalance < effectiveAmount && (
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
                  Electricity Bill Paid
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
                  ₹{completedResult.bill.amount.toLocaleString("en-IN")}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {completedResult.provider.name} • CA {completedResult.consumerNumber}
                </p>

                <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono font-bold text-slate-900">{completedResult.transactionId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1">
                      <User className="h-3.5 w-3.5" /> Consumer Name
                    </span>
                    <span className="font-bold text-slate-900">{completedResult.bill.consumerName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Bill Number</span>
                    <span className="font-bold text-slate-900">{completedResult.bill.billNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Billing Cycle</span>
                    <span className="font-bold text-slate-900">{completedResult.bill.billingPeriod}</span>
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
                  <Zap className="h-4 w-4" />
                  Pay Another Electricity Bill
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
