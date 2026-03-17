import React from "react"
import type { Metadata, Viewport } from "next"
import { RootLayoutClient } from "./layout-client"
import "./globals.css"

export const metadata: Metadata = {
  title: "Cantadas Cristãs - Relacionamentos com Fé e Respeito",
  description: "Cantadas respeitosas, mensagens prontas e conselhos bíblicos para relacionamentos cristãos",
  generator: "v0.app",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Cantadas Cristãs",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    title: "Cantadas Cristãs",
    description: "Cantadas respeitosas e conselhos bíblicos para relacionamentos cristãos",
  },
}

export const viewport: Viewport = {
  themeColor: "#f8b400",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="512x512" href="/icon-512.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Cantadas Cristãs" />
      </head>
      <RootLayoutClient>{children}</RootLayoutClient>
    </html>
  )
}
