"use client"

import React, { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react"

export const USER_PROFILE_STORAGE_KEY = "recharge_bazaar_user_profile"

export interface UserProfileData {
  phone: string
  name: string
  email: string
  address: string
}

interface AuthOnboardingFlowProps {
  onBackToOnboarding: () => void
  onComplete: (profile: UserProfileData) => void
}

type AuthStep = "mobile" | "otp" | "profile"

function generateFakeOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function AuthOnboardingFlow({ onBackToOnboarding, onComplete }: AuthOnboardingFlowProps) {
  const [step, setStep] = useState<AuthStep>("mobile")

  // Mobile & OTP state
  const [phone, setPhone] = useState("")
  const [generatedOtp, setGeneratedOtp] = useState("")
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""])
  const [resendSeconds, setResendSeconds] = useState(0)
  const [authError, setAuthError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)

  // Profile setup state
  const [fullName, setFullName] = useState("")
  const [gmail, setGmail] = useState("")
  const [address, setAddress] = useState("")
  const [profileError, setProfileError] = useState<string | null>(null)

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([])

  const isPhoneValid = /^\d{10}$/.test(phone)
  const enteredOtp = otpDigits.join("")

  useEffect(() => {
    if (resendSeconds <= 0) return
    const timer = setTimeout(() => setResendSeconds((prev) => prev - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendSeconds])

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isPhoneValid) {
      setAuthError("Please enter a valid 10-digit mobile number.")
      return
    }
    const newOtp = generateFakeOtp()
    setGeneratedOtp(newOtp)
    setOtpDigits(["", "", "", "", "", ""])
    setAuthError(null)
    setResendSeconds(30)
    setStep("otp")
    setTimeout(() => otpInputRefs.current[0]?.focus(), 80)
  }

  const handleResendOtp = () => {
    if (resendSeconds > 0) return
    const newOtp = generateFakeOtp()
    setGeneratedOtp(newOtp)
    setOtpDigits(["", "", "", "", "", ""])
    setAuthError(null)
    setResendSeconds(30)
    setTimeout(() => otpInputRefs.current[0]?.focus(), 60)
  }

  const handleAutoFillFakeOtp = () => {
    const digits = generatedOtp.split("").slice(0, 6)
    while (digits.length < 6) digits.push("")
    setOtpDigits(digits)
    setAuthError(null)
    otpInputRefs.current[5]?.focus()
  }

  const handleOtpDigitChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "")
    setAuthError(null)

    // Support pasting full 6-digit OTP
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("")
      const next = ["", "", "", "", "", ""]
      pasted.forEach((d, idx) => {
        next[idx] = d
      })
      setOtpDigits(next)
      otpInputRefs.current[Math.min(pasted.length - 1, 5)]?.focus()
      return
    }

    const next = [...otpDigits]
    next[index] = cleaned
    setOtpDigits(next)

    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (enteredOtp.length !== 6) {
      setAuthError("Please enter the 6-digit OTP.")
      return
    }
    if (enteredOtp !== generatedOtp) {
      setAuthError("Incorrect OTP. Tap Auto-Fill Demo OTP or check the code above.")
      return
    }

    setVerifying(true)
    setAuthError(null)
    await new Promise((resolve) => setTimeout(resolve, 550))
    setVerifying(false)
    setStep("profile")
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = fullName.trim()
    const trimmedEmail = gmail.trim()
    const trimmedAddress = address.trim()

    if (trimmedName.length < 2) {
      setProfileError("Please enter your full name.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setProfileError("Please enter a valid Gmail / email address.")
      return
    }
    if (trimmedAddress.length < 5) {
      setProfileError("Please enter your complete address.")
      return
    }

    setProfileError(null)
    onComplete({
      phone,
      name: trimmedName,
      email: trimmedEmail,
      address: trimmedAddress,
    })
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto bg-gradient-to-b from-[#EFF6FF] via-[#FFFFFF] to-[#F8F5FF]">
      {/* Decorative glow blobs */}
      <div className="pointer-events-none absolute -top-24 -right-20 h-60 w-60 rounded-full bg-[#06B6D4]/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-20 h-60 w-60 rounded-full bg-[#EC4899]/12 blur-3xl" />

      {/* Top Header */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-5 pb-3">
        <button
          type="button"
          onClick={() => {
            if (step === "otp") {
              setStep("mobile")
            } else if (step === "profile") {
              setStep("otp")
            } else {
              onBackToOnboarding()
            }
          }}
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-2xs hover:bg-slate-100 active:scale-95 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <img
            src="/icons/icon-192x192.png"
            alt="Recharge Bazaar"
            className="h-7 w-7 rounded-full border border-[#2563EB]/20 object-cover"
          />
          <span className="bg-gradient-to-r from-[#1D4ED8] via-[#0891B2] to-[#DB2777] bg-clip-text text-sm font-extrabold text-transparent">
            Recharge Bazaar
          </span>
        </div>

        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#2563EB]">
          {step === "mobile" ? "1/3" : step === "otp" ? "2/3" : "3/3"}
        </span>
      </header>

      <div className="relative z-10 flex flex-1 flex-col justify-between px-5 pt-4 pb-7">
        {/* STEP 1: MOBILE NUMBER ENTRY */}
        {step === "mobile" && (
          <form onSubmit={handleSendOtp} className="flex flex-1 flex-col justify-between">
            <div>
              <div className="mb-6 flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-3xl border-2 border-white bg-white shadow-[0_14px_30px_rgba(37,99,235,0.2)]">
                  <img
                    src="/icons/icon-192x192.png"
                    alt="Recharge Bazaar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
                  Mobile Login
                </h1>
                <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                  Enter your 10-digit mobile number to receive a quick verification OTP
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <label htmlFor="login-mobile-input" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Mobile Number
                </label>

                <div
                  className={`mt-2.5 flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 transition ${
                    isPhoneValid
                      ? "border-[#06B6D4] bg-[#F0FDFF]"
                      : "border-slate-200 bg-slate-50/50 focus-within:border-[#2563EB] focus-within:bg-white"
                  }`}
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span className="border-r border-slate-200 pr-2.5 text-sm font-bold text-slate-600">+91</span>
                  <input
                    id="login-mobile-input"
                    type="tel"
                    inputMode="numeric"
                    autoFocus
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                      setAuthError(null)
                    }}
                    placeholder="9876543210"
                    className="w-full bg-transparent text-lg font-bold tracking-wider text-slate-900 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-300"
                  />
                  {isPhoneValid && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#06B6D4]" />}
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className={isPhoneValid ? "font-semibold text-[#0891B2]" : "text-slate-400"}>
                    {isPhoneValid ? "Ready for OTP verification" : `${phone.length}/10 digits entered`}
                  </span>
                </div>

                {authError && (
                  <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                    {authError}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500">
                <ShieldCheck className="h-4 w-4 text-[#06B6D4]" />
                <span>Instant OTP verification • Saved securely on device</span>
              </div>
              <button
                type="submit"
                disabled={!isPhoneValid}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#0891B2] to-[#EC4899] py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(37,99,235,0.28)] disabled:opacity-45 active:scale-[0.98] transition"
              >
                <span>Send OTP</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION WITH FAKE OTP AUTO-FILL */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="flex flex-1 flex-col justify-between">
            <div>
              <div className="mb-5 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/30 bg-[#ECFEFF] px-3 py-1 text-xs font-bold text-[#0891B2]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  OTP Verification
                </span>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                  Enter 6-Digit OTP
                </h1>
                <div className="mt-1.5 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <span>Sent to +91 {phone}</span>
                  <button
                    type="button"
                    onClick={() => setStep("mobile")}
                    className="inline-flex items-center gap-1 font-bold text-[#2563EB] hover:underline"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
              </div>

              {/* Fake / Demo OTP Banner with 1-tap Auto-fill */}
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#2563EB]/20 bg-gradient-to-r from-[#EFF6FF] via-[#ECFEFF] to-[#FDF2F8] px-4 py-3 shadow-2xs">
                <div>
                  <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                    <Sparkles className="h-3 w-3 text-[#EC4899]" /> Demo OTP Code
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-extrabold tracking-[0.2em] text-slate-900">
                    {generatedOtp}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoFillFakeOtp}
                  className="rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-3.5 py-2 text-xs font-bold text-white shadow-sm active:scale-95 transition"
                >
                  Auto-Fill OTP
                </button>
              </div>

              {/* 6-Box OTP Input */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpInputRefs.current[index] = el
                      }}
                      type="tel"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      aria-label={`OTP digit ${index + 1}`}
                      className={`h-12 w-full rounded-xl border-2 text-center text-lg font-extrabold outline-none transition ${
                        digit
                          ? "border-[#06B6D4] bg-[#F0FDFF] text-slate-900"
                          : "border-slate-200 bg-slate-50 text-slate-900 focus:border-[#2563EB] focus:bg-white"
                      }`}
                    />
                  ))}
                </div>

                {authError && (
                  <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                    {authError}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Didn&apos;t receive the code?</span>
                  <button
                    type="button"
                    disabled={resendSeconds > 0}
                    onClick={handleResendOtp}
                    className="font-bold text-[#2563EB] disabled:text-slate-400"
                  >
                    {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend OTP"}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={enteredOtp.length !== 6 || verifying}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#EC4899] py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(37,99,235,0.28)] disabled:opacity-45 active:scale-[0.98] transition"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying OTP...</span>
                </>
              ) : (
                <>
                  <span>Verify & Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: NAME, GMAIL & ADDRESS SETUP PAGE */}
        {step === "profile" && (
          <form onSubmit={handleSaveProfile} className="flex flex-1 flex-col justify-between">
            <div>
              <div className="mb-5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  +91 {phone} Verified
                </div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                  Your Details
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Add your name, Gmail and address to set up your Recharge Bazaar profile
                </p>
              </div>

              <div className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#2563EB] focus-within:bg-white transition">
                    <User className="h-4 w-4 shrink-0 text-[#2563EB]" />
                    <input
                      id="profile-name"
                      type="text"
                      autoFocus
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value)
                        setProfileError(null)
                      }}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-gmail" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Gmail Address
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#06B6D4] focus-within:bg-white transition">
                    <Mail className="h-4 w-4 shrink-0 text-[#0891B2]" />
                    <input
                      id="profile-gmail"
                      type="email"
                      value={gmail}
                      onChange={(e) => {
                        setGmail(e.target.value)
                        setProfileError(null)
                      }}
                      placeholder="e.g. rahul@gmail.com"
                      className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-address" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Address
                  </label>
                  <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#EC4899] focus-within:bg-white transition">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" />
                    <textarea
                      id="profile-address"
                      rows={3}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value)
                        setProfileError(null)
                      }}
                      placeholder="House/Shop No, Street, City, State, PIN"
                      className="w-full resize-none bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {profileError && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                    {profileError}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#EC4899] py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(236,72,153,0.28)] active:scale-[0.98] transition"
            >
              <span>Save & Go to Home</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
