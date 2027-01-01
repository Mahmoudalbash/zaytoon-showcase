"use client";

import { useState } from "react";
import { format } from "date-fns";
import { AddMenuClientForm } from "./AddMenuClientForm";
import { useLanguage } from "@/context/LanguageContext";
import { Check, X, Store } from "lucide-react";
import { Restaurant } from "@/types/menu";

export function MenuClientsClient({ initialRestaurants }: { initialRestaurants: Restaurant[] }) {
    const { dir } = useLanguage();
    const [searchTerm, setSearchTerm] = useState("");

    const filtered = initialRestaurants.filter(r =>
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.owner?.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6" dir={dir}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-2">
                        <Store className="h-8 w-8 text-[#556B2F]" />
                        Menu Clients
                    </h1>
                    <p className="text-zinc-500 mt-1">Manage restaurant tenants and menus</p>
                </div>
                <AddMenuClientForm />
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
                <div className="p-4 border-b border-zinc-100 bg-zinc-50/50">
                    <input
                        type="text"
                        placeholder="Search restaurants..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full max-w-sm rounded-lg border border-zinc-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#556B2F]/20"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200">
                            <tr>
                                <th className="px-6 py-4 font-medium">Restaurant Name</th>
                                <th className="px-6 py-4 font-medium">Owner Email</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Joined Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                                        No restaurants found.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((restaurant) => (
                                    <tr key={restaurant.id} className="hover:bg-zinc-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-zinc-900">{restaurant.name}</div>
                                            <div className="text-xs text-zinc-500">/{restaurant.slug}</div>
                                        </td>
                                        <td className="px-6 py-4 text-zinc-600">{restaurant.owner?.email || "N/A"}</td>
                                        <td className="px-6 py-4">
                                            {restaurant.is_active ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20">
                                                    <Check className="h-3 w-3" />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-red-600/20">
                                                    <X className="h-3 w-3" />
                                                    Inactive
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-zinc-600">
                                            {restaurant.created_at ? format(new Date(restaurant.created_at), "MMM d, yyyy") : "N/A"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
