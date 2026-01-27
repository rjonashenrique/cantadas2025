import React from "react"
import type { Metadata } from "next"
import { RootLayoutClient } from "./layout-client"
import "./globals.css" // Import globals.css at the top of the file

export const metadata: Metadata = {
  title: "Cantadas Cristãs - Relacionamentos com Fé e Respeito",
  description: "Cantadas respeitosas, mensagens prontas e conselhos bíblicos para relacionamentos cristãos",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <RootLayoutClient>{children}</RootLayoutClient>
    </html>
  )
}
