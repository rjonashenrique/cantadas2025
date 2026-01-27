"use client"

import type React from "react"
import { Inter } from "next/font/google"
import { FavoritesProvider } from "@/lib/favorites-context"
import { AuthProvider } from "@/lib/auth-context"
import { RealtimeSyncProvider } from "@/lib/realtime-sync"
import { ThemeProvider } from "@/lib/theme-context"
import { Suspense, useEffect } from "react"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

function ErrorHandler({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Suppress unhandled Supabase fetch errors that are already being handled
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (
        event.reason?.message?.includes("Failed to fetch") ||
        (event.reason?.toString && event.reason.toString().includes("Failed to fetch"))
      ) {
        // Suppress this error - it's already being handled by the auth-context fallback
        event.preventDefault()
      }
    }

    window.addEventListener("unhandledrejection", handleUnhandledRejection)
    return () => window.removeEventListener("unhandledrejection", handleUnhandledRejection)
  }, [])

  return <>{children}</>
}

export function RootLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <body className={`font-sans ${inter.variable} antialiased`}>
      <Suspense fallback={<div>Loading...</div>}>
        <ErrorHandler>
          <ThemeProvider>
            <AuthProvider>
              <FavoritesProvider>
                <RealtimeSyncProvider>{children}</RealtimeSyncProvider>
              </FavoritesProvider>
            </AuthProvider>
          </ThemeProvider>
        </ErrorHandler>
      </Suspense>
    </body>
  )
}
