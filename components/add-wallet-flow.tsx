"use client"

import React, { useMemo, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from "lucide-react"

export interface PaymentMethodOption {
  id: "upi" | "bank_transfer" | "card" | "netbanking"
  name: string
  shortName: string
  subtitle: string
  feeLabel: string
  color: string
  bg: string
  ring: string
}

export interface PaymentChannelOption {
  id: string
  methodId: PaymentMethodOption["id"]
  name: string
  subtitle: string
  badge: string
}

export interface CompletedWalletTopup {
  transactionId: string
  amount: number
  method: PaymentMethodOption
  channel: PaymentChannelOption
  newBalance: number
  timestamp: string
}

export const WALLET_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: "upi",
    name: "UPI Instant",
    shortName: "UPI",
    subtitle: "GPay, PhonePe, Paytm, BHIM",
    feeLabel: "0% Fee",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    ring: "border-emerald-200",
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer (IMPS / NEFT)",
    shortName: "BANK",
    subtitle: "Direct Retailer Settlement",
    feeLabel: "0% Fee",
    color: "text-[#047E8B]",
    bg: "bg-[#EEF7F8]",
    ring: "border-[#CBE7EA]",
  },
  {
    id: "card",
    name: "Debit / Credit Card",
    shortName: "CARD",
    subtitle: "Visa, Mastercard, RuPay",
    feeLabel: "Instant",
    color: "text-sky-700",
    bg: "bg-sky-50",
    ring: "border-sky-200",
  },
  {
    id: "netbanking",
    name: "Net Banking",
    shortName: "NET",
    subtitle: "SBI, HDFC, ICICI, Axis & more",
    feeLabel: "Verified",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    ring: "border-indigo-200",
  },
]

const PAYMENT_CHANNELS: PaymentChannelOption[] = [
  // UPI
  { id: "gpay", methodId: "upi", name: "Google Pay (GPay)", subtitle: "Instant UPI Intent • Zero Fee", badge: "GP" },
  { id: "phonepe", methodId: "upi", name: "PhonePe UPI", subtitle: "Fastest Approval • Zero Fee", badge: "PP" },
  { id: "paytm", methodId: "upi", name: "Paytm UPI", subtitle: "UPI / Wallet Linked • Zero Fee", badge: "PT" },
  { id: "bhim", methodId: "upi", name: "BHIM / Any UPI App", subtitle: "Pay via any NPCI UPI app", badge: "BH" },

  // Bank Transfer
  { id: "hdfc_imps", methodId: "bank_transfer", name: "HDFC Bank IMPS", subtitle: "Instant Retailer Virtual Account", badge: "HD" },
  { id: "icici_imps", methodId: "bank_transfer", name: "ICICI Bank IMPS", subtitle: "24×7 Instant Settlement", badge: "IC" },
  { id: "sbi_neft", methodId: "bank_transfer", name: "State Bank of India", subtitle: "IMPS / NEFT Auto-Credit", badge: "SB" },
  { id: "axis_imps", methodId: "bank_transfer", name: "Axis Bank IMPS", subtitle: "Zero Convenience Charges", badge: "AX" },

  // Cards
  { id: "rupay_4821", methodId: "card", name: "RuPay Debit •••• 4821", subtitle: "Saved Card • Zero Fee on RuPay", badge: "RP" },
  { id: "visa_9104", methodId: "card", name: "HDFC Visa •••• 9104", subtitle: "Saved Card • Instant OTP", badge: "VS" },
  { id: "new_card", methodId: "card", name: "New Debit / Credit Card", subtitle: "Visa, Mastercard, RuPay", badge: "NC" },

  // Net Banking
  { id: "nb_sbi", methodId: "netbanking", name: "State Bank of India", subtitle: "Retail & Corporate Banking", badge: "SB" },
  { id: "nb_hdfc", methodId: "netbanking", name: "HDFC NetBanking", subtitle: "Instant Bank Verification", badge: "HD" },
  { id: "nb_icici", methodId: "netbanking", name: "ICICI NetBanking", subtitle: "Direct Debit Authorization", badge: "IC" },
  { id: "nb_axis", methodId: "netbanking", name: "Axis Bank NetBanking", subtitle: "24×7 Bank Gateway", badge: "AX" },
]

function MethodIcon({ methodId, className }: { methodId: PaymentMethodOption["id"]; className?: string }) {
  if (methodId === "upi") return <Smartphone className={className} />
  if (methodId === "bank_transfer") return <Landmark className={className} />
  if (methodId === "card") return <CreditCard className={className} />
  return <Building2 className={className} />
}

interface AddWalletFlowProps {
  walletBalance: number
  initialAmount?: string
  onClose: () => void
  onProcessTopup: (params: {
    amount: number
    method: PaymentMethodOption
    channel: PaymentChannelOption
  }) => Promise<CompletedWalletTopup>
}

type FlowStep = 1 | 2 | 3 | 4

export function AddWalletFlow({
  walletBalance,
  initialAmount = "",
  onClose,
  onProcessTopup,
}: AddWalletFlowProps) {
  const [step, setStep] = useState<FlowStep>(1)
  const [amountInput, setAmountInput] = useState(initialAmount.replace(/\D/g, ""))
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodOption | null>(null)
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannelOption | null>(null)
  const [channelSearch, setChannelSearch] = useState("")
  const [upiId, setUpiId] = useState("")

  const [processing, setProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [completedResult, setCompletedResult] = useState<CompletedWalletTopup | null>(null)

  const numericAmount = Number(amountInput || 0)
  const isAmountValid = numericAmount >= 100 && numericAmount <= 100000

  const filteredChannels = useMemo(() => {
    if (!selectedMethod) return []
    const q = channelSearch.trim().toLowerCase()
    return PAYMENT_CHANNELS.filter((c) => {
      if (c.methodId !== selectedMethod.id) return false
      if (!q) return true
      return `${c.name} ${c.subtitle}`.toLowerCase().includes(q)
    })
  }, [selectedMethod, channelSearch])

  const handleAmountChange = (val: string) => {
    const cleaned = val.replace(/\D/g, "").slice(0, 6)
    setAmountInput(cleaned)
  }

  const handleSelectMethod = (method: PaymentMethodOption) => {
    setSelectedMethod(method)
    setChannelSearch("")
    setStep(2)
  }

  const handleSelectChannel = (channel: PaymentChannelOption) => {
    setSelectedChannel(channel)
    setErrorMessage(null)
    setStep(3)
  }

  const handleProceedTopup = async () => {
    if (!selectedMethod || !selectedChannel || !isAmountValid) return
    setStep(4)
    setProcessing(true)
    setErrorMessage(null)
    setCompletedResult(null)

    try {
      const finalChannel =
        selectedMethod.id === "upi" && upiId.trim()
          ? { ...selectedChannel, subtitle: `UPI ID: ${upiId.trim()}` }
          : selectedChannel

      const result = await onProcessTopup({
        amount: numericAmount,
        method: selectedMethod,
        channel: finalChannel,
      })
      setCompletedResult(result)
    } catch (err: any) {
      setErrorMessage(err?.message || "Wallet top-up failed. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setAmountInput("")
    setSelectedMethod(null)
    setSelectedChannel(null)
    setChannelSearch("")
    setUpiId("")
    setErrorMessage(null)
    setCompletedResult(null)
    setStep(1)
  }

  return (
    <div className="flex h-full flex-col bg-[#F5F8F9]">
      {/* Step 1: Enter Amount & Auto-show Payment Methods */}
      {step === 1 && (
        <>
          <header className="flex items-center justify-between bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-bold leading-tight">Add Wallet Money</h1>
                <p className="text-[11px] text-white/80">Step 1 of 3 • Enter top-up amount</p>
              </div>
            </div>
            <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              ₹{walletBalance.toLocaleString("en-IN")}
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <label htmlFor="wallet-amount-input" className="block text-sm font-bold text-slate-900">
                Enter Amount to Add
              </label>
              <p className="mt-0.5 text-xs text-slate-500">Minimum ₹100 • Maximum ₹1,00,000 per transaction</p>

              <div
                className={`mt-4 flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 transition ${
                  isAmountValid
                    ? "border-[#047E8B] bg-[#F4FAFB]"
                    : "border-slate-200 bg-white focus-within:border-[#047E8B]"
                }`}
              >
                <span className="text-xl font-extrabold text-[#047E8B]">₹</span>
                <input
                  id="wallet-amount-input"
                  type="tel"
                  inputMode="numeric"
                  autoFocus
                  value={amountInput}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="1000"
                  className="w-full bg-transparent text-2xl font-extrabold tracking-tight text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-300"
                />
                {amountInput.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAmountInput("")}
                    aria-label="Clear amount"
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Preset Amount Chips */}
              <div className="mt-3 grid grid-cols-4 gap-2">
                {["500", "1000", "2000", "5000"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountInput(preset)}
                    className={`rounded-lg border py-2 text-xs font-bold transition active:scale-95 ${
                      amountInput === preset
                        ? "border-[#047E8B] bg-[#EEF7F8] text-[#047E8B]"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    +₹{Number(preset).toLocaleString("en-IN")}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className={isAmountValid ? "font-semibold text-[#047E8B]" : "text-slate-400"}>
                  {isAmountValid
                    ? `New balance: ₹${(walletBalance + numericAmount).toLocaleString("en-IN")}`
                    : numericAmount > 100000
                      ? "Maximum allowed is ₹1,00,000"
                      : "Enter ₹100 or more to continue"}
                </span>
                {isAmountValid && <CheckCircle2 className="h-4 w-4 text-[#047E8B]" />}
              </div>
            </div>

            {isAmountValid && (
              <div className="mt-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <h2 className="mb-3 text-sm font-bold text-slate-800">Select Payment Method</h2>
                <div className="grid grid-cols-1 gap-2.5">
                  {WALLET_PAYMENT_METHODS.map((method) => {
                    const isSelected = selectedMethod?.id === method.id
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => handleSelectMethod(method)}
                        className={`flex items-center justify-between rounded-2xl border bg-white p-3.5 text-left shadow-xs active:scale-[0.98] transition ${
                          isSelected
                            ? "border-[#047E8B] ring-2 ring-[#047E8B]/20"
                            : "border-slate-100 hover:border-[#047E8B]/40"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 pr-2">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${method.bg} ${method.color} ${method.ring}`}
                          >
                            <MethodIcon methodId={method.id} className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">{method.name}</p>
                            <p className="text-xs text-slate-500">{method.subtitle}</p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#EEF7F8] px-2.5 py-1 text-[11px] font-bold text-[#047E8B]">
                          {method.feeLabel}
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

      {/* Step 2: Select Payment Channel / App / Bank */}
      {step === 2 && selectedMethod && (
        <>
          <header className="bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3 text-white shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Back to Amount"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#047E8B]">
                  <MethodIcon methodId={selectedMethod.id} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight">{selectedMethod.name}</p>
                  <p className="text-xs font-medium text-white/85">
                    Adding ₹{numericAmount.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Edit amount"
                className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 active:scale-95 transition"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </header>

          <div className="border-b border-slate-200 bg-white px-4 py-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-[#047E8B] focus-within:bg-white transition">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={channelSearch}
                onChange={(e) => setChannelSearch(e.target.value)}
                placeholder={`Search ${selectedMethod.shortName} option...`}
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              {channelSearch && (
                <button type="button" onClick={() => setChannelSearch("")}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              )}
            </div>

            {selectedMethod.id === "upi" && (
              <div className="mt-2.5">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="Optional UPI ID (e.g. merchant@okaxis)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#047E8B] focus:bg-white"
                />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
            {filteredChannels.map((channel) => (
              <button
                key={channel.id}
                type="button"
                onClick={() => handleSelectChannel(channel)}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs hover:border-[#047E8B] active:scale-[0.99] transition"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF7F8] text-xs font-extrabold text-[#047E8B]">
                    {channel.badge}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{channel.name}</p>
                    <p className="truncate text-xs text-slate-500">{channel.subtitle}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#EEF7F8] px-3 py-1 text-xs font-bold text-[#047E8B]">
                  Choose
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Step 3: Confirmation */}
      {step === 3 && selectedMethod && selectedChannel && (
        <>
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
            <button
              type="button"
              onClick={() => setStep(2)}
              aria-label="Back to Payment Options"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold leading-tight">Confirm Wallet Top-up</h1>
              <p className="text-[11px] text-white/80">Step 3 of 3 • Review & pay</p>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${selectedMethod.bg} ${selectedMethod.color} ${selectedMethod.ring}`}
                >
                  <MethodIcon methodId={selectedMethod.id} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-500">{selectedMethod.name}</p>
                  <p className="truncate text-base font-bold text-slate-900">{selectedChannel.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Change
              </button>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#047E8B]">Wallet Credit</p>
                  <h2 className="mt-0.5 text-base font-bold text-slate-900">Top-up Summary</h2>
                </div>
                <p className="text-2xl font-extrabold text-[#047E8B]">₹{numericAmount.toLocaleString("en-IN")}</p>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Current Balance</span>
                  <span className="font-bold text-slate-900">₹{walletBalance.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Top-up Amount</span>
                  <span className="font-bold text-emerald-600">+₹{numericAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Convenience Fee</span>
                  <span className="font-bold text-emerald-600">₹0 (Free)</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-semibold text-slate-700">Balance After Top-up</span>
                  <span className="text-base font-extrabold text-[#047E8B]">
                    ₹{(walletBalance + numericAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl bg-[#EEF7F8] p-4 border border-[#CBE7EA] text-xs font-semibold text-[#055E68]">
              <Lock className="h-4 w-4 shrink-0 text-[#047E8B]" />
              <span>256-bit secured gateway • Instant wallet credit upon authorization</span>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white p-4">
            <button
              type="button"
              onClick={handleProceedTopup}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#036B76] active:scale-[0.99] transition"
            >
              <ShieldCheck className="h-4 w-4" />
              Proceed to Add ₹{numericAmount.toLocaleString("en-IN")}
            </button>
          </div>
        </>
      )}

      {/* Step 4: Processing / Success / Failure */}
      {step === 4 && selectedMethod && selectedChannel && (
        <div className="flex flex-1 flex-col justify-between bg-white px-5 py-8">
          {processing ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EEF7F8]">
                <Loader2 className="h-10 w-10 animate-spin text-[#047E8B]" />
              </div>
              <h2 className="mt-5 text-lg font-bold text-slate-900">Verifying Payment...</h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Crediting <span className="font-bold text-[#047E8B]">₹{numericAmount.toLocaleString("en-IN")}</span> via{" "}
                <span className="font-semibold text-slate-800">{selectedChannel.name}</span>
              </p>
            </div>
          ) : errorMessage ? (
            <>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-50">
                  <AlertCircle className="h-11 w-11 text-rose-600" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">Wallet Top-up Failed</h2>
                <p className="mt-2 max-w-xs text-sm text-rose-600 font-medium">{errorMessage}</p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleProceedTopup}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#047E8B] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry Payment
                </button>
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
                  Money Added to Wallet
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
                  +₹{completedResult.amount.toLocaleString("en-IN")}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {completedResult.method.name} • {completedResult.channel.name}
                </p>

                <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono font-bold text-slate-900">{completedResult.transactionId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Updated Balance</span>
                    <span className="font-extrabold text-[#047E8B]">
                      ₹{completedResult.newBalance.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Payment Mode</span>
                    <span className="font-bold text-slate-900">{completedResult.channel.name}</span>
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
                  <Wallet className="h-4 w-4" />
                  Add More Money
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
