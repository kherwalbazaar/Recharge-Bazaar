import type { Metadata } from "next"
import { RechargeHomeApp } from "@/components/recharge-home-app"

export const metadata: Metadata = {
  title: "Recharge Bazaar - Mobile Recharge & Bill Pay",
  description: "Fast mobile recharge, DTH, electricity, gas bill payment, and wallet management",
}

export default function Home() {
  return <RechargeHomeApp />
}
