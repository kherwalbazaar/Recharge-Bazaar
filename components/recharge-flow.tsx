"use client"

import React, { useMemo, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Pencil,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Wallet,
  Wifi,
  X,
} from "lucide-react"

export interface NetworkProvider {
  id: string
  name: string
  shortName: string
  tagline: string
  color: string
  bg: string
  ring: string
}

export interface RechargePlan {
  id: number
  providerId: string
  name: string
  category: "Popular" | "Unlimited 5G" | "Data" | "Voice" | "JioPhone" | "Talktime" | "Annual"
  price: number
  validity: string
  validityDays: number
  data: string
  calls: string
  sms: string
  benefits: string[]
}

export interface CompletedRecharge {
  transactionId: string
  phoneNumber: string
  provider: NetworkProvider
  plan: RechargePlan
  timestamp: string
}

export const NETWORK_PROVIDERS: NetworkProvider[] = [
  {
    id: "jio",
    name: "Reliance Jio",
    shortName: "Jio",
    tagline: "True 5G Prepaid",
    color: "text-blue-700",
    bg: "bg-blue-50",
    ring: "border-blue-200",
  },
  {
    id: "airtel",
    name: "Bharti Airtel",
    shortName: "Airtel",
    tagline: "5G Plus Network",
    color: "text-rose-600",
    bg: "bg-rose-50",
    ring: "border-rose-200",
  },
  {
    id: "vi",
    name: "Vi (Vodafone Idea)",
    shortName: "Vi",
    tagline: "Hero Unlimited",
    color: "text-amber-700",
    bg: "bg-amber-50",
    ring: "border-amber-200",
  },
  {
    id: "bsnl",
    name: "BSNL Mobile",
    shortName: "BSNL",
    tagline: "Pan-India 4G",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    ring: "border-emerald-200",
  },
]

export const RECHARGE_PLANS: RechargePlan[] = [
  // Reliance Jio - Voice + Data Combo Plans
  {
    id: 101,
    providerId: "jio",
    name: "Jio Combo 189",
    category: "Popular",
    price: 189,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB Total",
    calls: "Unlimited Calls",
    sms: "300 SMS",
    benefits: ["JioTV", "JioCinema", "JioCloud"],
  },
  {
    id: 102,
    providerId: "jio",
    name: "Jio 5G Express 198",
    category: "Unlimited 5G",
    price: 198,
    validity: "14 Days",
    validityDays: 14,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["True Unlimited 5G", "JioTV", "JioCinema"],
  },
  {
    id: 103,
    providerId: "jio",
    name: "Jio Value 239",
    category: "Popular",
    price: 239,
    validity: "22 Days",
    validityDays: 22,
    data: "1.5 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["JioTV", "JioCinema", "JioCloud"],
  },
  {
    id: 104,
    providerId: "jio",
    name: "Jio Bestseller 299",
    category: "Popular",
    price: 299,
    validity: "28 Days",
    validityDays: 28,
    data: "1.5 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["JioTV", "JioCinema", "JioCloud"],
  },
  {
    id: 105,
    providerId: "jio",
    name: "Jio Calendar Month 319",
    category: "Popular",
    price: 319,
    validity: "1 Calendar Month",
    validityDays: 30,
    data: "1.5 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Same-date monthly renewal", "JioTV"],
  },
  {
    id: 106,
    providerId: "jio",
    name: "Jio Music 329",
    category: "Popular",
    price: 329,
    validity: "28 Days",
    validityDays: 28,
    data: "1.5 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["JioSaavn Pro", "JioTV", "JioCloud"],
  },
  {
    id: 107,
    providerId: "jio",
    name: "Jio Unlimited 5G 349",
    category: "Unlimited 5G",
    price: 349,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["True Unlimited 5G", "JioTV", "JioCinema"],
  },
  {
    id: 108,
    providerId: "jio",
    name: "Jio Unlimited 4G/5G 399",
    category: "Unlimited 5G",
    price: 399,
    validity: "28 Days",
    validityDays: 28,
    data: "Unlimited 4G/5G Data",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 4G/5G Data", "JioTV", "JioCinema"],
  },
  {
    id: 109,
    providerId: "jio",
    name: "Jio 5G Plus 450",
    category: "Unlimited 5G",
    price: 450,
    validity: "36 Days",
    validityDays: 36,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["True Unlimited 5G", "36 Days Validity", "JioTV"],
  },
  {
    id: 110,
    providerId: "jio",
    name: "Jio Extra Data 459",
    category: "Popular",
    price: 459,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB/Day + Extra 5 GB",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Extra 5 GB Bonus Data", "JioTV", "JioCloud"],
  },
  {
    id: 111,
    providerId: "jio",
    name: "Jio Long Term 719",
    category: "Popular",
    price: 719,
    validity: "70 Days",
    validityDays: 70,
    data: "2 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["70 Days Validity", "JioTV", "JioCinema"],
  },
  {
    id: 112,
    providerId: "jio",
    name: "Jio 90 Days Extra 899",
    category: "Unlimited 5G",
    price: 899,
    validity: "90 Days",
    validityDays: 90,
    data: "2 GB/Day + Extra 20 GB",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Extra 20 GB Bonus Data", "True Unlimited 5G", "JioTV"],
  },
  {
    id: 113,
    providerId: "jio",
    name: "Jio Super 5G 999",
    category: "Unlimited 5G",
    price: 999,
    validity: "98 Days",
    validityDays: 98,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["True Unlimited 5G", "98 Days Validity", "JioTV"],
  },
  {
    id: 114,
    providerId: "jio",
    name: "Jio OTT Pack 1029",
    category: "Unlimited 5G",
    price: 1029,
    validity: "84 Days",
    validityDays: 84,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Amazon Prime Lite OTT", "True Unlimited 5G", "JioTV"],
  },
  {
    id: 115,
    providerId: "jio",
    name: "Jio Annual 5G 3599",
    category: "Annual",
    price: 3599,
    validity: "365 Days",
    validityDays: 365,
    data: "2.5 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["True Unlimited 5G", "365 Days Validity", "JioTV"],
  },

  // Reliance Jio - Data Booster Plans
  {
    id: 116,
    providerId: "jio",
    name: "Jio Data Booster 19",
    category: "Data",
    price: 19,
    validity: "1 Day",
    validityDays: 1,
    data: "1 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1-Day Data Booster"],
  },
  {
    id: 117,
    providerId: "jio",
    name: "Jio Night Unlimited 50",
    category: "Data",
    price: 50,
    validity: "28 Days",
    validityDays: 28,
    data: "Unlimited Night Data",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Unlimited Night Data (28 Days)"],
  },
  {
    id: 118,
    providerId: "jio",
    name: "Jio Data Booster 55",
    category: "Data",
    price: 55,
    validity: "3 Days",
    validityDays: 3,
    data: "3 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["3-Day High-Speed Data"],
  },
  {
    id: 119,
    providerId: "jio",
    name: "Jio Data Booster 77",
    category: "Data",
    price: 77,
    validity: "5 Days",
    validityDays: 5,
    data: "3 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["5-Day High-Speed Data"],
  },
  {
    id: 120,
    providerId: "jio",
    name: "Jio Data Booster 111",
    category: "Data",
    price: 111,
    validity: "28 Days",
    validityDays: 28,
    data: "5 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["28 Days Data Add-on"],
  },
  {
    id: 121,
    providerId: "jio",
    name: "Jio Data Booster 149",
    category: "Data",
    price: 149,
    validity: "30 Days",
    validityDays: 30,
    data: "10 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["30 Days Data Add-on"],
  },
  {
    id: 122,
    providerId: "jio",
    name: "Jio Data Booster 200",
    category: "Data",
    price: 200,
    validity: "28 Days",
    validityDays: 28,
    data: "30 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["28 Days 30 GB Data Add-on"],
  },

  // Reliance Jio - Voice-Only / No-Data Plans
  {
    id: 123,
    providerId: "jio",
    name: "Jio Voice Only 147",
    category: "Voice",
    price: 147,
    validity: "22 Days",
    validityDays: 22,
    data: "No Bundled Data",
    calls: "Unlimited Calling",
    sms: "300 SMS",
    benefits: ["Voice-focused Voucher", "No Bundled Data"],
  },
  {
    id: 124,
    providerId: "jio",
    name: "Jio Voice Only 177",
    category: "Voice",
    price: 177,
    validity: "28 Days",
    validityDays: 28,
    data: "No Bundled Data",
    calls: "Unlimited Calling",
    sms: "300 SMS",
    benefits: ["Voice-focused Voucher", "No Bundled Data"],
  },

  // Reliance Jio - 4G Keypad / Feature Phone Plans
  {
    id: 125,
    providerId: "jio",
    name: "JioPhone 4G Pack 123",
    category: "JioPhone",
    price: 123,
    validity: "28 Days",
    validityDays: 28,
    data: "0.5 GB/Day (14 GB)",
    calls: "Unlimited Calling",
    sms: "300 SMS",
    benefits: ["4G Keypad Phone Pack", "JioSaavn", "JioTV"],
  },
  {
    id: 126,
    providerId: "jio",
    name: "JioPhone 4G Pack 234",
    category: "JioPhone",
    price: 234,
    validity: "56 Days",
    validityDays: 56,
    data: "0.5 GB/Day (28 GB)",
    calls: "Unlimited Calling",
    sms: "300 SMS/28 Days",
    benefits: ["4G Keypad Phone Pack", "JioSaavn", "JioTV"],
  },
  {
    id: 127,
    providerId: "jio",
    name: "JioPhone 4G Pack 369",
    category: "JioPhone",
    price: 369,
    validity: "84 Days",
    validityDays: 84,
    data: "0.5 GB/Day (42 GB)",
    calls: "Unlimited Calling",
    sms: "300 SMS/28 Days",
    benefits: ["4G Keypad Phone Pack", "JioSaavn", "JioTV"],
  },
  {
    id: 128,
    providerId: "jio",
    name: "JioPhone Annual 1234",
    category: "JioPhone",
    price: 1234,
    validity: "336 Days",
    validityDays: 336,
    data: "0.5 GB/Day (168 GB)",
    calls: "Unlimited Calling",
    sms: "300 SMS/28 Days",
    benefits: ["Annual 4G Feature Phone Pack", "JioSaavn", "JioTV"],
  },

  // Reliance Jio - Feature-Phone Data Add-ons
  {
    id: 129,
    providerId: "jio",
    name: "JioPhone Data Add-on 26",
    category: "JioPhone",
    price: 26,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB Data",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Feature-Phone Data Add-on"],
  },
  {
    id: 130,
    providerId: "jio",
    name: "JioPhone Data Add-on 62",
    category: "JioPhone",
    price: 62,
    validity: "28 Days",
    validityDays: 28,
    data: "6 GB Data",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Feature-Phone Data Add-on"],
  },
  {
    id: 131,
    providerId: "jio",
    name: "JioPhone Data Add-on 86",
    category: "JioPhone",
    price: 86,
    validity: "28 Days",
    validityDays: 28,
    data: "0.5 GB/Day",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Feature-Phone Daily Data Add-on"],
  },
  {
    id: 132,
    providerId: "jio",
    name: "JioPhone Data Add-on 122",
    category: "JioPhone",
    price: 122,
    validity: "28 Days",
    validityDays: 28,
    data: "1 GB/Day",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Feature-Phone Daily Data Add-on"],
  },
  {
    id: 133,
    providerId: "jio",
    name: "JioPhone Data Add-on 182",
    category: "JioPhone",
    price: 182,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB/Day",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Feature-Phone Daily Data Add-on"],
  },

  // Bharti Airtel - Voice + Data Combo Plans
  {
    id: 201,
    providerId: "airtel",
    name: "Airtel Combo 199",
    category: "Popular",
    price: 199,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB Total",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Free Hellotunes", "Airtel Xstream App"],
  },
  {
    id: 202,
    providerId: "airtel",
    name: "Airtel Combo 219",
    category: "Popular",
    price: 219,
    validity: "28 Days",
    validityDays: 28,
    data: "3 GB Total",
    calls: "Unlimited Calls",
    sms: "300 SMS",
    benefits: ["Free Hellotunes", "Apollo 24|7 Circle"],
  },
  {
    id: 203,
    providerId: "airtel",
    name: "Airtel Everyday 299",
    category: "Popular",
    price: 299,
    validity: "28 Days",
    validityDays: 28,
    data: "1 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Free Hellotunes", "Wynk Music"],
  },
  {
    id: 204,
    providerId: "airtel",
    name: "Airtel Combo 348",
    category: "Popular",
    price: 348,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Free Hellotunes", "Apollo 24|7 Circle"],
  },
  {
    id: 205,
    providerId: "airtel",
    name: "Airtel Bestseller 349",
    category: "Popular",
    price: 349,
    validity: "28 Days",
    validityDays: 28,
    data: "1.5 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Apollo 24|7 Circle", "Free Hellotunes"],
  },
  {
    id: 206,
    providerId: "airtel",
    name: "Airtel 5G Plus 379",
    category: "Unlimited 5G",
    price: 379,
    validity: "1 Month",
    validityDays: 30,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 5G", "Apollo 24|7 Circle", "Wynk Music"],
  },
  {
    id: 207,
    providerId: "airtel",
    name: "Airtel Unlimited 399",
    category: "Unlimited 5G",
    price: 399,
    validity: "28 Days",
    validityDays: 28,
    data: "Unlimited 4G/5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 4G/5G Data", "Free Hellotunes"],
  },
  {
    id: 208,
    providerId: "airtel",
    name: "Airtel 5G Max 429",
    category: "Unlimited 5G",
    price: 429,
    validity: "1 Month",
    validityDays: 30,
    data: "2.5 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 5G", "Apollo 24|7 Circle", "Free Hellotunes"],
  },
  {
    id: 209,
    providerId: "airtel",
    name: "Airtel Unlimited 449",
    category: "Unlimited 5G",
    price: 449,
    validity: "28 Days",
    validityDays: 28,
    data: "Unlimited 4G/5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 4G/5G Data", "Airtel Xstream Play"],
  },
  {
    id: 210,
    providerId: "airtel",
    name: "Airtel Voice Value 469",
    category: "Popular",
    price: 469,
    validity: "84 Days",
    validityDays: 84,
    data: "Voice Only",
    calls: "Unlimited Calls",
    sms: "900 SMS",
    benefits: ["84 Days Voice Validity", "Free Hellotunes"],
  },
  {
    id: 211,
    providerId: "airtel",
    name: "Airtel Value 489",
    category: "Popular",
    price: 489,
    validity: "77 Days",
    validityDays: 77,
    data: "6 GB Total",
    calls: "Unlimited Calls",
    sms: "600 SMS",
    benefits: ["Apollo 24|7 Circle", "Free Hellotunes"],
  },
  {
    id: 212,
    providerId: "airtel",
    name: "Airtel Value 548",
    category: "Popular",
    price: 548,
    validity: "84 Days",
    validityDays: 84,
    data: "7 GB Total",
    calls: "Unlimited Calls",
    sms: "900 SMS",
    benefits: ["Apollo 24|7 Circle", "Free Hellotunes"],
  },
  {
    id: 213,
    providerId: "airtel",
    name: "Airtel 84 Days 899",
    category: "Popular",
    price: 899,
    validity: "84 Days",
    validityDays: 84,
    data: "1.5 GB/Day",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["RewardsMini Subscription", "Free Hellotunes"],
  },
  {
    id: 214,
    providerId: "airtel",
    name: "Airtel Super 5G 979",
    category: "Unlimited 5G",
    price: 979,
    validity: "84 Days",
    validityDays: 84,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 5G", "Airtel Xstream Play (22+ OTTs)"],
  },
  {
    id: 215,
    providerId: "airtel",
    name: "Airtel OTT Pack 1199",
    category: "Unlimited 5G",
    price: 1199,
    validity: "84 Days",
    validityDays: 84,
    data: "2.5 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["OTT Benefits (Amazon Prime)", "Airtel Xstream Play"],
  },
  {
    id: 216,
    providerId: "airtel",
    name: "Airtel Annual Voice 1849",
    category: "Annual",
    price: 1849,
    validity: "365 Days",
    validityDays: 365,
    data: "Voice Only",
    calls: "Unlimited Calls",
    sms: "3600 SMS",
    benefits: ["365 Days Voice & SMS", "Free Hellotunes"],
  },
  {
    id: 217,
    providerId: "airtel",
    name: "Airtel Annual Value 2249",
    category: "Annual",
    price: 2249,
    validity: "365 Days",
    validityDays: 365,
    data: "30 GB Total",
    calls: "Unlimited Calls",
    sms: "3600 SMS",
    benefits: ["Apollo 24|7 Circle", "Free Hellotunes"],
  },
  {
    id: 218,
    providerId: "airtel",
    name: "Airtel Annual 5G 3599",
    category: "Annual",
    price: 3599,
    validity: "365 Days",
    validityDays: 365,
    data: "2 GB/Day + Unlimited 5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 5G", "Apollo 24|7 Circle", "Wynk Music"],
  },
  {
    id: 219,
    providerId: "airtel",
    name: "Airtel Annual Unlimited 3999",
    category: "Annual",
    price: 3999,
    validity: "365 Days",
    validityDays: 365,
    data: "Unlimited 4G/5G",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Unlimited 4G/5G Data", "Disney+ Hotstar Mobile", "Free Hellotunes"],
  },

  // Bharti Airtel - Data-Only Packs
  {
    id: 220,
    providerId: "airtel",
    name: "Airtel Data Pack 22",
    category: "Data",
    price: 22,
    validity: "1 Day",
    validityDays: 1,
    data: "1 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1-Day Data Booster"],
  },
  {
    id: 221,
    providerId: "airtel",
    name: "Airtel Data Pack 26",
    category: "Data",
    price: 26,
    validity: "1 Day",
    validityDays: 1,
    data: "1.5 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1-Day Data Booster"],
  },
  {
    id: 222,
    providerId: "airtel",
    name: "Airtel Data Pack 33",
    category: "Data",
    price: 33,
    validity: "1 Day",
    validityDays: 1,
    data: "2 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1-Day Data Booster"],
  },
  {
    id: 223,
    providerId: "airtel",
    name: "Airtel Data Pack 39",
    category: "Data",
    price: 39,
    validity: "3 Days",
    validityDays: 3,
    data: "3 GB/Day",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["3 Days High-Speed Data"],
  },
  {
    id: 224,
    providerId: "airtel",
    name: "Airtel Data Pack 49",
    category: "Data",
    price: 49,
    validity: "1 Day",
    validityDays: 1,
    data: "Unlimited Data",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1-Day Unlimited Data"],
  },
  {
    id: 225,
    providerId: "airtel",
    name: "Airtel Data Pack 77",
    category: "Data",
    price: 77,
    validity: "7 Days",
    validityDays: 7,
    data: "5 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["7-Day Data Add-on"],
  },
  {
    id: 226,
    providerId: "airtel",
    name: "Airtel Data Pack 99",
    category: "Data",
    price: 99,
    validity: "2 Days",
    validityDays: 2,
    data: "Unlimited Data",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["2-Day Unlimited Data"],
  },
  {
    id: 227,
    providerId: "airtel",
    name: "Airtel Data Pack 100",
    category: "Data",
    price: 100,
    validity: "30 Days",
    validityDays: 30,
    data: "6 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["30 Days Data Add-on"],
  },
  {
    id: 228,
    providerId: "airtel",
    name: "Airtel Data Pack 161",
    category: "Data",
    price: 161,
    validity: "30 Days",
    validityDays: 30,
    data: "12 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["30 Days Data Add-on"],
  },
  {
    id: 229,
    providerId: "airtel",
    name: "Airtel Data Pack 200",
    category: "Data",
    price: 200,
    validity: "28 Days",
    validityDays: 28,
    data: "30 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["28 Days Bulk Data Pack"],
  },
  {
    id: 230,
    providerId: "airtel",
    name: "Airtel Data Pack 279",
    category: "Data",
    price: 279,
    validity: "1 Month",
    validityDays: 30,
    data: "30 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1 Month Bulk Data + Netflix/OTT"],
  },
  {
    id: 231,
    providerId: "airtel",
    name: "Airtel Data Pack 361",
    category: "Data",
    price: 361,
    validity: "30 Days",
    validityDays: 30,
    data: "50 GB",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["30 Days 50 GB Data Pack"],
  },
  {
    id: 232,
    providerId: "airtel",
    name: "Airtel Talktime 100",
    category: "Talktime",
    price: 100,
    validity: "Unlimited",
    validityDays: 365,
    data: "No Data",
    calls: "₹81.75 Talktime",
    sms: "Standard Tariff",
    benefits: ["Standard Talktime Balance"],
  },

  // Vi (Vodafone Idea)
  {
    id: 301,
    providerId: "vi",
    name: "Vi Smart Saver 199",
    category: "Popular",
    price: 199,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB Total",
    calls: "Unlimited Voice",
    sms: "300 SMS",
    benefits: ["Vi Movies & TV Basic"],
  },
  {
    id: 302,
    providerId: "vi",
    name: "Vi Everyday 299",
    category: "Popular",
    price: 299,
    validity: "28 Days",
    validityDays: 28,
    data: "1 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Vi Movies & TV"],
  },
  {
    id: 303,
    providerId: "vi",
    name: "Vi Hero Unlimited 349",
    category: "Popular",
    price: 349,
    validity: "28 Days",
    validityDays: 28,
    data: "1.5 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Binge All Night (12AM-6AM)", "Weekend Data Rollover"],
  },
  {
    id: 304,
    providerId: "vi",
    name: "Vi Super Hero 365",
    category: "Unlimited 5G",
    price: 365,
    validity: "28 Days",
    validityDays: 28,
    data: "2 GB/Day + Night Unlimited",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Half-Day Unlimited Data", "Weekend Data Rollover"],
  },
  {
    id: 305,
    providerId: "vi",
    name: "Vi Max 449",
    category: "Unlimited 5G",
    price: 449,
    validity: "28 Days",
    validityDays: 28,
    data: "3 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Binge All Night", "Data Delights 2GB/mo"],
  },
  {
    id: 306,
    providerId: "vi",
    name: "Vi 56 Days Hero",
    category: "Popular",
    price: 579,
    validity: "56 Days",
    validityDays: 56,
    data: "1.5 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Binge All Night", "Weekend Data Rollover"],
  },
  {
    id: 307,
    providerId: "vi",
    name: "Vi Super Hero 84",
    category: "Unlimited 5G",
    price: 859,
    validity: "84 Days",
    validityDays: 84,
    data: "1.5 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Binge All Night", "Data Delights 2GB/mo", "Vi Movies & TV"],
  },
  {
    id: 308,
    providerId: "vi",
    name: "Vi Night Data 49",
    category: "Data",
    price: 49,
    validity: "1 Day",
    validityDays: 1,
    data: "6 GB Total",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["1-Day Data Booster"],
  },
  {
    id: 309,
    providerId: "vi",
    name: "Vi OTT Data Pack 151",
    category: "Data",
    price: 151,
    validity: "30 Days",
    validityDays: 30,
    data: "8 GB Total",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Disney+ Hotstar Mobile (3 Months)"],
  },
  {
    id: 310,
    providerId: "vi",
    name: "Vi Talktime 99",
    category: "Talktime",
    price: 99,
    validity: "28 Days",
    validityDays: 28,
    data: "200 MB",
    calls: "₹99 Talktime",
    sms: "Standard Tariff",
    benefits: ["28 Days Service Validity"],
  },
  {
    id: 311,
    providerId: "vi",
    name: "Vi Annual Value 1999",
    category: "Annual",
    price: 1999,
    validity: "365 Days",
    validityDays: 365,
    data: "24 GB Total",
    calls: "Unlimited Voice",
    sms: "3600 SMS",
    benefits: ["Vi Movies & TV", "1 Year Validity"],
  },
  {
    id: 312,
    providerId: "vi",
    name: "Vi Annual Hero 3499",
    category: "Annual",
    price: 3499,
    validity: "365 Days",
    validityDays: 365,
    data: "1.5 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Binge All Night", "Weekend Data Rollover"],
  },
  // Vi (Vodafone Idea) - Voice-Only Plans
  {
    id: 313,
    providerId: "vi",
    name: "Vi Voice Only 179",
    category: "Voice",
    price: 179,
    validity: "25 Days",
    validityDays: 25,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "300 SMS",
    benefits: ["Voice-Only Plan", "No Bundled Data"],
  },
  {
    id: 314,
    providerId: "vi",
    name: "Vi Voice Only 185",
    category: "Voice",
    price: 185,
    validity: "28 Days",
    validityDays: 28,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "300 SMS",
    benefits: ["Voice-Only Plan", "No Bundled Data"],
  },
  {
    id: 315,
    providerId: "vi",
    name: "Vi Voice Only 203",
    category: "Voice",
    price: 203,
    validity: "30 Days",
    validityDays: 30,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "300 SMS",
    benefits: ["Voice-Only Plan", "No Bundled Data"],
  },
  {
    id: 316,
    providerId: "vi",
    name: "Vi Voice Only 206",
    category: "Voice",
    price: 206,
    validity: "1 Calendar Month",
    validityDays: 30,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "300 SMS",
    benefits: ["Calendar Month Validity", "Voice-Only Plan"],
  },
  {
    id: 317,
    providerId: "vi",
    name: "Vi Voice Only 470",
    category: "Voice",
    price: 470,
    validity: "84 Days",
    validityDays: 84,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "900 SMS",
    benefits: ["84 Days Voice-Only Plan", "No Bundled Data"],
  },
  {
    id: 318,
    providerId: "vi",
    name: "Vi Voice Only Annual 1849",
    category: "Voice",
    price: 1849,
    validity: "365 Days",
    validityDays: 365,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "3600 SMS",
    benefits: ["365 Days Voice-Only Plan", "No Bundled Data"],
  },

  // BSNL Mobile
  {
    id: 401,
    providerId: "bsnl",
    name: "BSNL PV 107",
    category: "Popular",
    price: 107,
    validity: "35 Days",
    validityDays: 35,
    data: "3 GB Total",
    calls: "200 Mins",
    sms: "Standard Tariff",
    benefits: ["BSNL Tunes (35 Days)"],
  },
  {
    id: 402,
    providerId: "bsnl",
    name: "BSNL STV 153",
    category: "Popular",
    price: 153,
    validity: "26 Days",
    validityDays: 26,
    data: "26 GB Total",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["National Roaming Free"],
  },
  {
    id: 403,
    providerId: "bsnl",
    name: "BSNL STV 199",
    category: "Popular",
    price: 199,
    validity: "30 Days",
    validityDays: 30,
    data: "2 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["National Roaming Free (incl. MTNL)"],
  },
  {
    id: 404,
    providerId: "bsnl",
    name: "BSNL Combo 247",
    category: "Popular",
    price: 247,
    validity: "30 Days",
    validityDays: 30,
    data: "50 GB Total",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Eros Now Entertainment", "BSNL Tunes"],
  },
  {
    id: 405,
    providerId: "bsnl",
    name: "BSNL Super 347",
    category: "Unlimited 5G",
    price: 347,
    validity: "54 Days",
    validityDays: 54,
    data: "2 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Challenges Arena Gaming", "Free Roaming"],
  },
  {
    id: 406,
    providerId: "bsnl",
    name: "BSNL Long Term 599",
    category: "Unlimited 5G",
    price: 599,
    validity: "84 Days",
    validityDays: 84,
    data: "3 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Free Zing Music", "BSNL Tunes", "Astrotell"],
  },
  {
    id: 407,
    providerId: "bsnl",
    name: "BSNL Mega 997",
    category: "Unlimited 5G",
    price: 997,
    validity: "160 Days",
    validityDays: 160,
    data: "2 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Free Zing Music", "Hardy Games", "PRBT"],
  },
  {
    id: 408,
    providerId: "bsnl",
    name: "BSNL Data 98",
    category: "Data",
    price: 98,
    validity: "22 Days",
    validityDays: 22,
    data: "2 GB/Day",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["High-speed data voucher"],
  },
  {
    id: 409,
    providerId: "bsnl",
    name: "BSNL Data 198",
    category: "Data",
    price: 198,
    validity: "40 Days",
    validityDays: 40,
    data: "2 GB/Day",
    calls: "No Voice Benefit",
    sms: "No SMS Benefit",
    benefits: ["Lokdhun Content", "40 Days Data"],
  },
  {
    id: 410,
    providerId: "bsnl",
    name: "BSNL Top-up 110",
    category: "Talktime",
    price: 110,
    validity: "Unlimited",
    validityDays: 365,
    data: "No Data",
    calls: "₹91.50 Talktime",
    sms: "Standard Tariff",
    benefits: ["Main Balance Top-up"],
  },
  {
    id: 411,
    providerId: "bsnl",
    name: "BSNL Annual 1499",
    category: "Annual",
    price: 1499,
    validity: "336 Days",
    validityDays: 336,
    data: "24 GB Total",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["Free National Roaming"],
  },
  {
    id: 412,
    providerId: "bsnl",
    name: "BSNL Annual 2399",
    category: "Annual",
    price: 2399,
    validity: "395 Days",
    validityDays: 395,
    data: "2 GB/Day",
    calls: "Unlimited Voice",
    sms: "100 SMS/Day",
    benefits: ["30 Days Extra Validity", "BSNL Tunes", "Hardy Games"],
  },
  // BSNL - Voice-Only Plans
  {
    id: 413,
    providerId: "bsnl",
    name: "BSNL Voice Only 172",
    category: "Voice",
    price: 172,
    validity: "28 Days",
    validityDays: 28,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Voice-Only Plan", "Free National Roaming"],
  },
  {
    id: 414,
    providerId: "bsnl",
    name: "BSNL Voice Only 184",
    category: "Voice",
    price: 184,
    validity: "30 Days",
    validityDays: 30,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Voice-Only Plan", "Free National Roaming"],
  },
  {
    id: 415,
    providerId: "bsnl",
    name: "BSNL Voice Only 190",
    category: "Voice",
    price: 190,
    validity: "1 Calendar Month",
    validityDays: 30,
    data: "No Bundled Data",
    calls: "Unlimited Calls",
    sms: "100 SMS/Day",
    benefits: ["Calendar Month Validity", "Voice-Only Plan"],
  },
]

interface ProviderBadgeProps {
  provider: NetworkProvider
  size?: "sm" | "md"
}

function ProviderBadge({ provider, size = "md" }: ProviderBadgeProps) {
  const dims = size === "sm" ? "h-8 w-8 text-[11px]" : "h-11 w-11 text-xs"
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border font-extrabold ${dims} ${provider.bg} ${provider.color} ${provider.ring}`}
    >
      {provider.shortName}
    </div>
  )
}

interface RechargeFlowProps {
  walletBalance: number
  initialPhoneNumber?: string
  onClose: () => void
  onProcessRecharge: (params: {
    phoneNumber: string
    provider: NetworkProvider
    plan: RechargePlan
  }) => Promise<CompletedRecharge>
  onOpenAddMoney: () => void
}

type FlowStep = 1 | 2 | 3 | 4

export function RechargeFlow({
  walletBalance,
  initialPhoneNumber = "",
  onClose,
  onProcessRecharge,
  onOpenAddMoney,
}: RechargeFlowProps) {
  const [step, setStep] = useState<FlowStep>(1)
  const [phoneNumber, setPhoneNumber] = useState<string>(initialPhoneNumber.replace(/\D/g, "").slice(0, 10))
  const [selectedProvider, setSelectedProvider] = useState<NetworkProvider | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null)
  const [planSearch, setPlanSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")

  // Step 4 states
  const [processing, setProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [completedResult, setCompletedResult] = useState<CompletedRecharge | null>(null)

  const isPhoneValid = /^\d{10}$/.test(phoneNumber)

  const providerPlans = useMemo(() => {
    if (!selectedProvider) return []
    const q = planSearch.trim().toLowerCase()
    return RECHARGE_PLANS.filter((plan) => {
      if (plan.providerId !== selectedProvider.id) return false
      if (selectedCategory !== "All" && plan.category !== selectedCategory) return false
      if (!q) return true
      const searchable = [
        String(plan.price),
        plan.name,
        plan.validity,
        plan.data,
        plan.calls,
        plan.sms,
        ...plan.benefits,
      ]
        .join(" ")
        .toLowerCase()
      return searchable.includes(q)
    })
  }, [selectedProvider, planSearch, selectedCategory])

  const handlePhoneChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 10)
    setPhoneNumber(digitsOnly)
  }

  const handleSelectProvider = (provider: NetworkProvider) => {
    setSelectedProvider(provider)
    setPlanSearch("")
    setSelectedCategory("All")
    setStep(2)
  }

  const handleSelectPlan = (plan: RechargePlan) => {
    setSelectedPlan(plan)
    setErrorMessage(null)
    setStep(3)
  }

  const handleProceedRecharge = async () => {
    if (!selectedProvider || !selectedPlan || !isPhoneValid) return
    setStep(4)
    setProcessing(true)
    setErrorMessage(null)
    setCompletedResult(null)

    try {
      const result = await onProcessRecharge({
        phoneNumber,
        provider: selectedProvider,
        plan: selectedPlan,
      })
      setCompletedResult(result)
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to complete recharge. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  const handleStartNewRecharge = () => {
    setPhoneNumber("")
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
      {/* Step 1: Enter Mobile Number */}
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
                <h1 className="text-base font-bold leading-tight">Mobile Recharge</h1>
                <p className="text-[11px] text-white/80">Step 1 of 3 • Enter number</p>
              </div>
            </div>
            <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              ₹{walletBalance.toLocaleString("en-IN")}
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
              <label htmlFor="recharge-mobile-input" className="block text-sm font-bold text-slate-900">
                Enter Mobile Number
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Enter a 10-digit prepaid mobile number to view network providers
              </p>

              <div
                className={`mt-4 flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 transition ${
                  isPhoneValid
                    ? "border-[#047E8B] bg-[#F4FAFB]"
                    : "border-slate-200 bg-white focus-within:border-[#047E8B]"
                }`}
              >
                <span className="text-sm font-bold text-slate-500 border-r border-slate-200 pr-2.5">+91</span>
                <input
                  id="recharge-mobile-input"
                  type="tel"
                  inputMode="numeric"
                  autoFocus
                  maxLength={10}
                  value={phoneNumber}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-transparent text-lg font-bold tracking-wider text-slate-900 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-300"
                />
                {phoneNumber.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPhoneNumber("")}
                    aria-label="Clear mobile number"
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className={isPhoneValid ? "font-semibold text-[#047E8B]" : "text-slate-400"}>
                  {isPhoneValid ? "Valid 10-digit mobile number" : `${phoneNumber.length}/10 digits entered`}
                </span>
                {isPhoneValid && <CheckCircle2 className="h-4 w-4 text-[#047E8B]" />}
              </div>
            </div>

            {/* Automatically show network providers once 10 digits are entered */}
            {isPhoneValid && (
              <div className="mt-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <h2 className="mb-3 text-sm font-bold text-slate-800">Select Mobile Network Provider</h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {NETWORK_PROVIDERS.map((provider) => {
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
                          <ProviderBadge provider={provider} />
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

      {/* Step 2: Select Recharge Plan */}
      {step === 2 && selectedProvider && (
        <>
          <header className="bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3 text-white shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Back to Enter Number"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <ProviderBadge provider={selectedProvider} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight">{selectedProvider.name}</p>
                  <p className="text-xs font-medium text-white/85">+91 {phoneNumber}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Edit mobile number"
                className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 active:scale-95 transition"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </header>

          {/* Plan Search & Category Tabs */}
          <div className="border-b border-slate-200 bg-white px-4 pt-3 pb-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-[#047E8B] focus-within:bg-white transition">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={planSearch}
                onChange={(e) => setPlanSearch(e.target.value)}
                placeholder="Search by amount, validity, data (e.g. 299, 84, 2GB)..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              {planSearch && (
                <button type="button" onClick={() => setPlanSearch("")} aria-label="Clear plan search">
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              )}
            </div>

            <div className="mt-2.5 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {["All", "Popular", "Unlimited 5G", "Data", "Voice", "JioPhone", "Talktime", "Annual"].map((cat) => (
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

          {/* Plans List */}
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

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Wifi className="h-3.5 w-3.5 shrink-0 text-[#047E8B]" />
                      <span className="truncate font-semibold">{plan.data}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate font-semibold">{plan.calls}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                      <span className="truncate font-semibold">{plan.sms}</span>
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
                <p className="text-sm font-bold text-slate-800">No matching plans found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try searching another amount, validity, or switch category filter.
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Step 3: Recharge Confirmation */}
      {step === 3 && selectedProvider && selectedPlan && (
        <>
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#027380] to-[#068896] px-4 py-3.5 text-white shadow-xs">
            <button
              type="button"
              onClick={() => setStep(2)}
              aria-label="Back to Plans"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold leading-tight">Confirm Recharge</h1>
              <p className="text-[11px] text-white/80">Step 3 of 3 • Review details</p>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
            {/* Number & Provider Summary */}
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-xs border border-slate-100">
              <div className="flex items-center gap-3">
                <ProviderBadge provider={selectedProvider} />
                <div>
                  <p className="text-xs font-medium text-slate-500">{selectedProvider.name}</p>
                  <p className="text-base font-bold text-slate-900">+91 {phoneNumber}</p>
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

            {/* Plan Details Breakdown */}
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
                  <span className="text-slate-500">Plan Validity</span>
                  <span className="font-bold text-slate-900">{selectedPlan.validity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Data Allowance</span>
                  <span className="font-bold text-slate-900">{selectedPlan.data}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Calling Benefits</span>
                  <span className="font-bold text-slate-900">{selectedPlan.calls}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">SMS Benefits</span>
                  <span className="font-bold text-slate-900">{selectedPlan.sms}</span>
                </div>
              </div>

              {selectedPlan.benefits.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Additional Benefits</p>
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

            {/* Wallet Balance Check */}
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
              Proceed with Recharge • ₹{selectedPlan.price}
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
              <h2 className="mt-5 text-lg font-bold text-slate-900">Processing Recharge...</h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Recharging <span className="font-semibold text-slate-800">+91 {phoneNumber}</span> ({selectedProvider.shortName}) for{" "}
                <span className="font-bold text-[#047E8B]">₹{selectedPlan.price}</span>
              </p>
            </div>
          ) : errorMessage ? (
            <>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-50">
                  <AlertCircle className="h-11 w-11 text-rose-600" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">Recharge Failed</h2>
                <p className="mt-2 max-w-xs text-sm text-rose-600 font-medium">{errorMessage}</p>
                <div className="mt-5 w-full rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs space-y-1.5 text-slate-600">
                  <div className="flex justify-between">
                    <span>Number</span>
                    <span className="font-bold text-slate-900">+91 {phoneNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Provider</span>
                    <span className="font-bold text-slate-900">{selectedProvider.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Plan Amount</span>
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
                  Recharge Successful
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-slate-900">₹{completedResult.plan.price}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  +91 {completedResult.phoneNumber} • {completedResult.provider.name}
                </p>

                <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono font-bold text-slate-900">{completedResult.transactionId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Plan</span>
                    <span className="font-bold text-slate-900">{completedResult.plan.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Validity</span>
                    <span className="font-bold text-slate-900">{completedResult.plan.validity}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Data</span>
                    <span className="font-bold text-slate-900">{completedResult.plan.data}</span>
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
                  onClick={handleStartNewRecharge}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700"
                >
                  <Smartphone className="h-4 w-4" />
                  New Recharge
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
