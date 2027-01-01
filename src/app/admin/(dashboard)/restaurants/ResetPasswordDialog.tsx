"use client";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { resetRestaurantOwnerPassword } from "@/app/admin/actions";

export function ResetPasswordDialog({ restaurantId, restaurantName }: { restaurantId: number; restaurantName: string }) {
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
        if (password !== confirm) { setError("Passwords do not match."); return; }

        setLoading(true);
        const res = await resetRestaurantOwnerPassword(restaurantId, password);
        setLoading(false);

        if (res.success) {
            setOpen(false);
            setPassword("");
            setConfirm("");
            alert(`Password for ${restaurantName} reset successfully.`);
        } else {
            setError(res.error || "Unknown error");
        }
    }

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100 shadow-sm transition-all active:scale-95"
                title="Reset owner password"
            >
                <KeyRound size={12} />
                <span>Reset PW</span>
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                <h3 className="mb-1 text-lg font-bold text-gray-900">Reset Password</h3>
                <p className="mb-4 text-sm text-gray-500">{restaurantName} — owner account</p>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                        <label className="block mb-1 text-xs font-semibold text-gray-600">New Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                            placeholder="min. 8 characters"
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-xs font-semibold text-gray-600">Confirm Password</label>
                        <input
                            type="password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            required
                            placeholder="repeat password"
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                        />
                    </div>
                    {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
                    <div className="flex justify-end gap-3 pt-2 border-t">
                        <button
                            type="button"
                            onClick={() => { setOpen(false); setError(null); setPassword(""); setConfirm(""); }}
                            className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 rounded-lg text-sm font-bold bg-[#4A5D23] text-white hover:bg-[#3a4a1c] disabled:opacity-50 transition-colors"
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
