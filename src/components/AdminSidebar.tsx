"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, CircleDollarSign, Settings, LogOut, Globe, Wallet, Briefcase, Store, UserCheck, Star, Banknote } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";
import { useLanguage } from "@/context/LanguageContext";

export function AdminSidebar() {
    const pathname = usePathname();
    const { t, language, setLanguage, dir } = useLanguage();

    const navItems = [
        { name: t.admin.overview, href: "/admin", icon: LayoutDashboard },
        { name: t.admin.clients, href: "/admin/clients", icon: Users },
        { name: language === "ur" ? "Syria ke Restaurants" : dir === "rtl" ? "مطاعم سوريا" : "Syria Restaurants", href: "/admin/restaurants/syria", icon: Store },
        { name: language === "ur" ? "Saudi Arabia ke Restaurants" : dir === "rtl" ? "مطاعم السعودية" : "Saudi Arabia Restaurants", href: "/admin/restaurants/saudi_arabia", icon: Store },
        { name: language === "ur" ? "Netherlands ke Restaurants" : dir === "rtl" ? "مطاعم هولندا" : "Netherlands Restaurants", href: "/admin/restaurants/netherlands", icon: Store },
        { name: language === "ur" ? "Menu Page" : dir === "rtl" ? "صفحة القائمة" : "Menu Page", href: "/admin/menu-page", icon: Star },
        { name: t.admin.finances, href: "/admin/finances", icon: CircleDollarSign },
        { name: language === "ur" ? "Restaurants ki Payments" : dir === "rtl" ? "مدفوعات المطاعم" : "Restaurant Payments", href: "/admin/restaurant-payments", icon: Banknote },
        { name: t.admin.ownersExpenses, href: "/admin/owners-expenses", icon: Wallet },
        { name: t.nav.work, href: "/admin/work", icon: Briefcase },
        { name: t.admin.settings, href: "/admin/settings", icon: Settings },
        { name: language === "ur" ? "Agents" : dir === "rtl" ? "الوكلاء" : "Agents", href: "/admin/agents", icon: UserCheck },
    ];

    const handleLanguageChange = (newLang: 'ar' | 'nl' | 'en' | 'ur') => setLanguage(newLang);
    const langDisplayMap: Record<string, string> = { ar: 'العربية', en: 'English', nl: 'Nederlands', ur: 'Urdu' };

    return (
        <div
            className="flex h-screen w-64 flex-col border-r border-zinc-200/70 bg-white/70 px-4 py-6 backdrop-blur supports-[backdrop-filter]:bg-white/60"
            dir={dir}
        >
            <div className="flex flex-col items-center px-4 pb-8 text-center bg-[#14201B] mx-[-16px] mt-[-24px] mb-6 pt-8 rounded-b-[30px] border-b border-[#556B2F]/20 shadow-lg">
                <Image
                    src="/logo-white.svg"
                    alt="Zaytoon"
                    width={377}
                    height={382}
                    className="h-24 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                />
                <div className="mt-3 leading-tight">
                    <div className="text-sm font-bold text-white tracking-widest uppercase">Zaytoon</div>
                    <div className="text-[10px] text-[#C9A961] font-medium tracking-tighter">Admin Control Center</div>
                </div>
            </div>

            <nav className="flex-1 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                                isActive
                                    ? "bg-gradient-to-r from-[#556B2F]/15 to-[#D4AF37]/10 text-zinc-900 ring-1 ring-[#556B2F]/20 shadow-sm"
                                    : "text-zinc-700 hover:bg-zinc-100/70 hover:text-zinc-900"
                            )}
                        >
                            <item.icon className={cn("h-4 w-4", isActive ? "text-[#556B2F]" : "text-zinc-500 group-hover:text-zinc-700")} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto border-t pt-4 space-y-2">
                <div className="relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer">
                    <Globe className="h-4 w-4" />
                    <span className="flex-1 text-left">{langDisplayMap[language] || language.toUpperCase()}</span>
                    <select
                        value={language}
                        onChange={(e) => handleLanguageChange(e.target.value as 'ar' | 'nl' | 'en' | 'ur')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-black"
                        aria-label="Select language"
                    >
                        <option value="ar">العربية</option>
                        <option value="nl">Nederlands</option>
                        <option value="en">English</option>
                        <option value="ur">Urdu</option>
                    </select>
                </div>
                <button
                    onClick={() => signOut({ callbackUrl: "/admin/login" })}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                    <LogOut className="h-4 w-4" />
                    {t.admin.logout}
                </button>
            </div>
        </div>
    );
}
