"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { addClient } from "@/app/admin/actions";
import { useLanguage } from "@/context/LanguageContext";

export function AddClientForm() {
    const { t, dir } = useLanguage();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const res = await addClient(null, formData);

        setLoading(false);
        if (res.success) {
            setOpen(false);
            window.location.reload();
        } else {
            alert(res.error);
        }
    }

    if (!open) {
        return (
            <Button onClick={() => setOpen(true)} className="gap-2 bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                <Plus className="h-4 w-4" />
                {t.admin.createClient}
            </Button>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" dir={dir}>
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-xl font-bold">{t.admin.createClient}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t.admin.name}*</Label>
                        <Input id="name" name="name" required placeholder="John Doe" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">{t.admin.email}</Label>
                        <Input id="email" name="email" type="email" placeholder="john@example.com" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input id="phone" name="phone" placeholder="+1..." />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="company">{t.admin.company}</Label>
                            <Input id="company" name="company" placeholder="Acme Inc." />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">{t.admin.status}</Label>
                        <select
                            id="status"
                            name="status"
                            defaultValue="Lead"
                            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="Active">{t.admin.active}</option>
                            <option value="Lead">{t.admin.lead}</option>
                            <option value="Past">{t.admin.past}</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            {t.admin.cancel}
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                            {loading ? "..." : t.admin.createClient}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
