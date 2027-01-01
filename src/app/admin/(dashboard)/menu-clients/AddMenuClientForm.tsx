"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { addMenuClient } from "@/app/admin/menu-clients-actions";
import { useLanguage } from "@/context/LanguageContext";

export function AddMenuClientForm() {
    const { dir } = useLanguage();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [password, setPassword] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        const formData = new FormData(e.currentTarget);
        const res = await addMenuClient(formData);

        setLoading(false);
        if (res.success) {
            setPassword(res.password);
        } else {
            setError(res.error);
        }
    }

    if (!open) {
        return (
            <Button onClick={() => setOpen(true)} className="gap-2 bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                <Plus className="h-4 w-4" />
                Add Client
            </Button>
        );
    }

    if (password) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" dir={dir}>
                <div role="dialog" aria-modal="true" aria-labelledby="new-password" className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                    <h3 id="new-password" className="mb-2 text-xl font-bold">Client created</h3>
                    <p className="mb-4 text-sm text-zinc-600">
                        Give the owner this password. It is shown only once.
                    </p>
                    <code className="block select-all rounded-md bg-zinc-100 px-3 py-2 text-base" dir="ltr">{password}</code>
                    <Button
                        type="button"
                        className="mt-6 bg-[#556B2F] text-white hover:bg-[#3F4F22]"
                        onClick={() => window.location.reload()}
                    >
                        Done
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" dir={dir}>
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-xl font-bold">Add Menu Client</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Restaurant Name*</Label>
                        <Input id="name" name="name" required placeholder="Zaytoon" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug (URL)*</Label>
                        <Input id="slug" name="slug" required placeholder="zaytoon-restaurant" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="ownerEmail">Owner Email*</Label>
                        <Input id="ownerEmail" name="ownerEmail" type="email" required placeholder="owner@example.com" />
                    </div>

                    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                            {loading ? "..." : "Create Client"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
