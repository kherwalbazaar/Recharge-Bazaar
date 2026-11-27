import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { PwaRegister } from "@/components/pwa-register"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#027380",
}

export const metadata: Metadata = {
  applicationName: "Recharge Bazaar",
  title: {
    default: "Recharge Bazaar",
    template: "%s | Recharge Bazaar",
  },
  description:
    "Recharge Bazaar — Instant prepaid mobile recharge, DTH packs, electricity & utility bill payments, and digital wallet.",
  keywords: [
    "Recharge Bazaar",
    "mobile recharge",
    "DTH recharge",
    "electricity bill payment",
    "Jio recharge",
    "Airtel recharge",
    "Vi recharge",
    "BSNL recharge",
    "digital wallet",
  ],
  authors: [{ name: "Recharge Bazaar" }],
  creator: "Recharge Bazaar",
  publisher: "Recharge Bazaar",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Recharge Bazaar",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "Recharge Bazaar",
    title: "Recharge Bazaar - Mobile Recharge & Bill Pay",
    description:
      "Fast prepaid mobile recharge, DTH, electricity bill payments, and wallet management.",
    images: [
      {
        url: "/icons/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "Recharge Bazaar",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Recharge Bazaar - Mobile Recharge & Bill Pay",
    description:
      "Fast prepaid mobile recharge, DTH, electricity bill payments, and wallet management.",
    images: ["/icons/icon-512x512.png"],
  },
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    shortcut: ["/icons/icon-192x192.png"],
    apple: [
      {
        url: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <PwaRegister />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
