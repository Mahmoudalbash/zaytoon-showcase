"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import { updateEmployee } from "@/app/admin/actions";
import { useLanguage } from "@/context/LanguageContext";

export function EditEmployeeDialog({ employee }: { employee: any }) {
  const { t, dir } = useLanguage();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await updateEmployee(employee.id, formData);

    setLoading(false);
    if ((res as any).success) {
      setOpen(false);
      window.location.reload();
    } else {
      alert((res as any).error);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-zinc-400 hover:text-zinc-900 transition-colors"
        aria-label="Edit employee"
      >
        <Pencil className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" dir={dir}>
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
        <h3 className="mb-4 text-xl font-bold">{t.admin.editEmployee ?? "Edit employee"}</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t.admin.name ?? "Name"}*</Label>
            <Input id="name" name="name" required defaultValue={employee.name} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">{t.admin.email ?? "Email"}</Label>
            <Input id="email" name="email" type="email" defaultValue={employee.email ?? ""} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">{t.admin.phone ?? "Phone"}</Label>
              <Input id="phone" name="phone" defaultValue={employee.phone ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">{t.admin.role ?? "Role"}</Label>
              <Input id="role" name="role" defaultValue={employee.role ?? ""} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t.admin.cancel ?? "Cancel"}
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#556B2F] hover:bg-[#3F4F22] text-white">
              {loading ? "..." : (t.admin.save ?? "Save")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
