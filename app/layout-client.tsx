"use client"

import type React from "react"
import { Inter } from "next/font/google"
import { FavoritesProvider } from "@/lib/favorites-context"
import { AuthProvider } from "@/lib/auth-context"
import { RealtimeSyncProvider } from "@/lib/realtime-sync"
import { ThemeProvider } from "@/lib/theme-context"
import { Suspense, useEffect } from "react"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("Service Worker registrado:", reg.scope))
        .catch((err) => console.log("Service Worker erro:", err))
    }
  }, [])
  return null
}

export function RootLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <body className={`font-sans ${inter.variable} antialiased`}>
      <ServiceWorkerRegistrar />
      <Suspense fallback={<div>Carregando...</div>}>
        <ThemeProvider>
          <AuthProvider>
            <FavoritesProvider>
              <RealtimeSyncProvider>{children}</RealtimeSyncProvider>
            </FavoritesProvider>
          </AuthProvider>
        </ThemeProvider>
      </Suspense>
    </body>
  )
}
