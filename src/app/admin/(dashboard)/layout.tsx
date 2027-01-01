"use client";
import "@/app/globals.css";
import { ReactNode, useEffect, useState } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Providers } from "@/components/Providers";
import { useLanguage } from "@/context/LanguageContext";
import { Menu, Globe } from "lucide-react";
import { usePathname } from "next/navigation";

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { dir, language, setLanguage } = useLanguage();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        // Close drawer when navigating
        setMobileOpen(false);
    }, [pathname]);

    return (
        <Providers>
            <div
                className="flex h-screen overflow-hidden font-sans text-zinc-900"
                dir={dir}
                style={{
                    background:
                        "radial-gradient(1200px 700px at 10% 10%, rgba(85,107,47,0.18) 0%, rgba(255,255,255,0) 60%), radial-gradient(900px 600px at 90% 20%, rgba(212,175,55,0.16) 0%, rgba(255,255,255,0) 55%), linear-gradient(180deg, #fafafa 0%, #ffffff 70%)",
                }}
            >
                {/* Desktop sidebar */}
                <div className="hidden md:block">
                    <AdminSidebar />
                </div>

                {/* Mobile drawer */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 md:hidden">
                        <div
                            className="absolute inset-0 bg-black/40"
                            onClick={() => setMobileOpen(false)}
                        />
                        <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-xl">
                            <AdminSidebar />
                        </div>
                    </div>
                )}

                <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-10">
                    {/* Mobile top bar */}
                    <div className="md:hidden mb-4 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="inline-flex items-center justify-center rounded-md border bg-white px-3 py-2 text-zinc-900 shadow-sm"
                            aria-label="Open menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <span className="text-sm font-semibold text-zinc-900">
                            {language === "ur" ? "Admin Panel" : dir === "rtl" ? "لوحة التحكم" : "Admin Panel"}
                        </span>

                        <button
                            type="button"
                            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
                            className="inline-flex items-center justify-center rounded-md border bg-white px-3 py-2 text-zinc-900 shadow-sm"
                            aria-label="Switch language"
                        >
                            <Globe className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mx-auto w-full max-w-6xl">
                        <div className="min-h-full rounded-2xl border border-zinc-200/70 bg-white/80 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.25)] backdrop-blur supports-[backdrop-filter]:bg-white/70 p-4 sm:p-6 md:p-8">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </Providers>
    );
}
