"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import { updateClient } from "@/app/admin/actions";
import { useLanguage } from "@/context/LanguageContext";

export function EditClientDialog({ client }: { client: any }) {
    const { t, dir } = useLanguage();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const res = await updateClient(client.id, formData);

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
            <button
                onClick={() => setOpen(true)}
                className="text-zinc-400 hover:text-[#556B2F] transition-colors"
                title={t.admin.editClient}
            >
                <Pencil className="h-4 w-4" />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 text-left" dir={dir}>
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-xl font-bold">{t.admin.editClient}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t.admin.name}*</Label>
                        <Input id="name" name="name" required defaultValue={client.name} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">{t.admin.email}</Label>
                        <Input id="email" name="email" type="email" defaultValue={client.email || ""} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input id="phone" name="phone" defaultValue={client.phone || ""} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="company">{t.admin.company}</Label>
                            <Input id="company" name="company" defaultValue={client.company || ""} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">{t.admin.status}</Label>
                        <select
                            id="status"
                            name="status"
                            defaultValue={client.status}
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
                            {loading ? "..." : t.admin.update}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
