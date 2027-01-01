"use client";

import { LanguageProvider } from "@/context/LanguageContext"
import { SessionProvider } from "next-auth/react"

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <LanguageProvider>
            <SessionProvider>{children}</SessionProvider>
        </LanguageProvider>
    )
}
