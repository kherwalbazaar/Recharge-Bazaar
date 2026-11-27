"use client"

import React, { useRef, useState } from "react"
import { ArrowRight, Sparkles } from "lucide-react"

export const ONBOARDING_STORAGE_KEY = "recharge_bazaar_onboarding_completed"

interface OnboardingSlide {
  id: string
  badge: string
  title: string
  description: string
  illustration: React.ReactNode
}

function SlideOneIllustration() {
  return (
    <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
      {/* Glowing backdrop */}
      <div className="absolute h-52 w-52 rounded-full bg-gradient-to-tr from-[#2563EB]/25 via-[#06B6D4]/25 to-[#EC4899]/20 blur-2xl" />
      <div className="absolute -left-2 top-10 h-14 w-14 rounded-2xl rotate-12 bg-gradient-to-br from-[#06B6D4]/20 to-[#2563EB]/10 border border-[#06B6D4]/25 animate-pulse" />
      <div className="absolute -right-1 bottom-12 h-10 w-10 rounded-full bg-gradient-to-br from-[#EC4899]/25 to-[#2563EB]/15 border border-[#EC4899]/30" />

      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-56 w-56 drop-shadow-[0_18px_32px_rgba(37,99,235,0.22)] sm:h-64 sm:w-64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="s1PhoneFrame" x1="55" y1="22" x2="185" y2="218" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="s1Screen" x1="65" y1="34" x2="175" y2="206" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="55%" stopColor="#ECFEFF" />
            <stop offset="100%" stopColor="#FDF2F8" />
          </linearGradient>
          <linearGradient id="s1Bolt" x1="95" y1="74" x2="148" y2="152" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>

        {/* Motion speed lines */}
        <path d="M24 94H52" stroke="#06B6D4" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        <path d="M16 114H48" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <path d="M28 134H54" stroke="#EC4899" strokeWidth="4" strokeLinecap="round" opacity="0.75" />

        {/* Smartphone body */}
        <rect x="64" y="22" width="112" height="196" rx="24" fill="url(#s1PhoneFrame)" />
        <rect x="71" y="30" width="98" height="180" rx="18" fill="url(#s1Screen)" />
        {/* Speaker notch */}
        <rect x="103" y="36" width="34" height="5" rx="2.5" fill="#CBD5E1" />

        {/* Recharge circular ring */}
        <circle cx="120" cy="112" r="40" stroke="#DBEAFE" strokeWidth="7" />
        <path
          d="M120 72 A40 40 0 1 1 84.5 130"
          stroke="url(#s1Bolt)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Lightning Bolt inside screen */}
        <path
          d="M126 84L104 116H120L114 142L138 108H122L126 84Z"
          fill="url(#s1Bolt)"
        />

        {/* Bottom quick action bar inside phone */}
        <rect x="84" y="166" width="72" height="22" rx="11" fill="url(#s1Bolt)" />
        <rect x="98" y="175" width="44" height="4" rx="2" fill="#FFFFFF" opacity="0.92" />

        {/* Floating accent badge */}
        <circle cx="188" cy="70" r="14" fill="#EC4899" />
        <path d="M188 63V77M181 70H195" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function SlideTwoIllustration() {
  return (
    <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
      {/* Glowing backdrop */}
      <div className="absolute h-52 w-52 rounded-full bg-gradient-to-tr from-[#06B6D4]/25 via-[#2563EB]/20 to-[#EC4899]/25 blur-2xl" />
      <div className="absolute left-3 top-6 h-10 w-10 rounded-full bg-[#06B6D4]/20 border border-[#06B6D4]/30" />
      <div className="absolute right-2 bottom-10 h-12 w-12 rounded-2xl -rotate-12 bg-[#EC4899]/15 border border-[#EC4899]/25" />

      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-56 w-56 drop-shadow-[0_18px_32px_rgba(6,182,212,0.22)] sm:h-64 sm:w-64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="s2Phone" x1="65" y1="30" x2="175" y2="215" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="s2Screen" x1="72" y1="38" x2="168" y2="202" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor="#FAF5FF" />
          </linearGradient>
          <linearGradient id="s2GradA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="s2GradB" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>

        {/* Radiating network signal arcs */}
        <path d="M52 72C68 50 93 36 120 36C147 36 172 50 188 72" stroke="#06B6D4" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <path d="M36 58C57 30 87 16 120 16C153 16 183 30 204 58" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" opacity="0.35" />

        {/* Smartphone body */}
        <rect x="66" y="42" width="108" height="182" rx="22" fill="url(#s2Phone)" />
        <rect x="72" y="50" width="96" height="166" rx="16" fill="url(#s2Screen)" />
        <rect x="104" y="56" width="32" height="4" rx="2" fill="#CBD5E1" />

        {/* Abstract colorful telecom node cards inside phone */}
        <rect x="82" y="74" width="34" height="34" rx="10" fill="url(#s2GradA)" />
        <circle cx="99" cy="91" r="7" fill="#FFFFFF" opacity="0.9" />

        <rect x="124" y="74" width="34" height="34" rx="10" fill="url(#s2GradB)" />
        <path d="M134 91H148M141 84V98" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />

        <rect x="82" y="116" width="34" height="34" rx="10" fill="#EC4899" opacity="0.9" />
        <path d="M92 137C95 131 103 131 106 137" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <circle cx="99" cy="128" r="3" fill="#FFFFFF" />

        <rect x="124" y="116" width="34" height="34" rx="10" fill="#06B6D4" />
        <rect x="133" y="128" width="4" height="12" rx="2" fill="#FFFFFF" />
        <rect x="139" y="124" width="4" height="16" rx="2" fill="#FFFFFF" />
        <rect x="145" y="120" width="4" height="20" rx="2" fill="#FFFFFF" />

        {/* Plan rows */}
        <rect x="82" y="162" width="76" height="16" rx="8" fill="#DBEAFE" />
        <rect x="90" y="168" width="42" height="4" rx="2" fill="#2563EB" />
        <rect x="82" y="185" width="76" height="16" rx="8" fill="#FCE7F3" />
        <rect x="90" y="191" width="52" height="4" rx="2" fill="#EC4899" />

        {/* Floating telecom geometric satellites */}
        <circle cx="42" cy="144" r="13" fill="#2563EB" />
        <path d="M37 144L42 139L47 144L42 149L37 144Z" fill="#FFFFFF" />
        <circle cx="198" cy="126" r="15" fill="#EC4899" />
        <circle cx="198" cy="126" r="5" fill="#FFFFFF" />
      </svg>
    </div>
  )
}

function SlideThreeIllustration() {
  return (
    <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
      {/* Glowing backdrop */}
      <div className="absolute h-52 w-52 rounded-full bg-gradient-to-tr from-[#2563EB]/25 via-[#06B6D4]/25 to-[#EC4899]/20 blur-2xl" />
      <div className="absolute left-2 bottom-14 h-12 w-12 rounded-2xl rotate-12 bg-[#2563EB]/15 border border-[#2563EB]/25" />
      <div className="absolute right-3 top-10 h-9 w-9 rounded-full bg-[#06B6D4]/25 border border-[#06B6D4]/30" />

      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-56 w-56 drop-shadow-[0_18px_32px_rgba(236,72,153,0.2)] sm:h-64 sm:w-64"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="s3Phone" x1="60" y1="24" x2="180" y2="216" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="s3Screen" x1="68" y1="32" x2="172" y2="208" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#ECFEFF" />
          </linearGradient>
          <linearGradient id="s3Shield" x1="150" y1="74" x2="210" y2="152" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="60%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>

        {/* Smartphone body */}
        <rect x="60" y="24" width="112" height="194" rx="24" fill="url(#s3Phone)" />
        <rect x="67" y="32" width="98" height="178" rx="18" fill="url(#s3Screen)" />
        <rect x="99" y="38" width="34" height="5" rx="2.5" fill="#CBD5E1" />

        {/* Success badge inside phone */}
        <circle cx="116" cy="92" r="28" fill="#DBEAFE" />
        <circle cx="116" cy="92" r="21" fill="#06B6D4" />
        <path d="M106 92L113 99L127 85" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        {/* Receipt card lines */}
        <rect x="81" y="132" width="70" height="56" rx="12" fill="#FFFFFF" />
        <rect x="91" y="143" width="38" height="5" rx="2.5" fill="#2563EB" />
        <rect x="91" y="154" width="50" height="4" rx="2" fill="#CBD5E1" />
        <rect x="91" y="164" width="44" height="4" rx="2" fill="#CBD5E1" />
        <rect x="91" y="174" width="32" height="5" rx="2.5" fill="#EC4899" />

        {/* Security Shield floating badge */}
        <path
          d="M178 82L204 92V114C204 131 193 145 178 152C163 145 152 131 152 114V92L178 82Z"
          fill="url(#s3Shield)"
        />
        <path
          d="M169 116L175 122L188 109"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

const SLIDES: OnboardingSlide[] = [
  {
    id: "quick-recharge",
    badge: "Fast & Instant",
    title: "Recharge in Seconds",
    description:
      "Recharge your mobile number quickly with a simple, smooth and hassle-free experience.",
    illustration: <SlideOneIllustration />,
  },
  {
    id: "all-operators",
    badge: "All Telecom Networks",
    title: "All Networks, One Bazaar",
    description:
      "Explore prepaid recharge plans from Airtel, Jio, Vi and BSNL in one convenient place.",
    illustration: <SlideTwoIllustration />,
  },
  {
    id: "secure-reliable",
    badge: "Trusted Checkout",
    title: "Simple. Secure. Reliable.",
    description:
      "Choose your plan, confirm your recharge and track your transaction with a seamless recharge experience.",
    illustration: <SlideThreeIllustration />,
  },
]

interface OnboardingScreensProps {
  onComplete: () => void
}

export function OnboardingScreens({ onComplete }: OnboardingScreensProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)

  const isLastSlide = currentIndex === SLIDES.length - 1

  const finishOnboarding = () => {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true")
    } catch {
      // Ignore storage errors in restricted WebViews
    }
    onComplete()
  }

  const handleNext = () => {
    if (!isLastSlide) {
      setCurrentIndex((prev) => Math.min(prev + 1, SLIDES.length - 1))
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = touchStartX.current - endX
    touchStartX.current = null

    if (delta > 45 && !isLastSlide) {
      setCurrentIndex((prev) => Math.min(prev + 1, SLIDES.length - 1))
    } else if (delta < -45 && currentIndex > 0) {
      setCurrentIndex((prev) => Math.max(prev - 1, 0))
    }
  }

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Recharge Bazaar onboarding"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-[#FFFFFF] to-[#F8F5FF]"
    >
      {/* Decorative background glow blobs */}
      <div className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-[#06B6D4]/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -left-24 h-64 w-64 rounded-full bg-[#2563EB]/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-[#EC4899]/12 blur-3xl" />

      {/* Top Header with Brand + Skip (Slides 1 & 2 only) */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/icons/icon-192x192.png"
            alt="Recharge Bazaar"
            className="h-8 w-8 rounded-full border border-[#2563EB]/20 object-cover shadow-xs"
          />
          <span className="bg-gradient-to-r from-[#1D4ED8] via-[#0891B2] to-[#DB2777] bg-clip-text text-sm font-extrabold tracking-tight text-transparent">
            Recharge Bazaar
          </span>
        </div>

        {!isLastSlide ? (
          <button
            type="button"
            onClick={finishOnboarding}
            aria-label="Skip onboarding"
            className="rounded-full px-3.5 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition"
          >
            Skip
          </button>
        ) : (
          <span className="h-7 w-12" aria-hidden="true" />
        )}
      </header>

      {/* Smooth Horizontal Slides Track */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {SLIDES.map((slide) => (
            <div
              key={slide.id}
              className="flex h-full w-full shrink-0 flex-col items-center justify-center px-6 text-center"
            >
              {slide.illustration}

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/20 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2563EB] shadow-2xs">
                <Sparkles className="h-3 w-3 text-[#EC4899]" />
                <span>{slide.badge}</span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
                {slide.title}
              </h2>
              <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-slate-600">
                {slide.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Progress Indicator + Action Buttons */}
      <footer className="relative z-10 px-6 pb-8 pt-3">
        {/* Progress Dots */}
        <div className="mb-6 flex items-center justify-center gap-2" role="tablist" aria-label="Onboarding progress">
          {SLIDES.map((slide, idx) => {
            const active = idx === currentIndex
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  active
                    ? "w-8 bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#EC4899]"
                    : "w-2.5 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            )
          })}
        </div>

        {/* Navigation Button: Next (Slides 1-2) or Get Started (Slide 3) */}
        {!isLastSlide ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#0891B2] to-[#06B6D4] py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(37,99,235,0.28)] active:scale-[0.98] transition"
          >
            <span>Next</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={finishOnboarding}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#EC4899] py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(236,72,153,0.28)] active:scale-[0.98] transition"
          >
            <span>Get Started</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </footer>
    </section>
  )
}
