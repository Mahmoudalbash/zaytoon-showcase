"use client";
import "@/app/globals.css";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";

export default function SignInPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const res = await signIn("credentials", {
            redirect: false,
            email,
            password,
        });

        setLoading(false);

        if (res?.error) {
            setError("تم رفض الوصول. يمكن للمسؤول فقط تسجيل الدخول.");
        } else {
            router.push("/admin");
            router.refresh();
        }
    };

    return (
        <div
            className="flex min-h-screen items-center justify-center px-4"
            dir="rtl"
            lang="ar"
            style={{
                background:
                    "radial-gradient(900px 600px at 15% 20%, rgba(85,107,47,0.22) 0%, rgba(255,255,255,0) 60%), radial-gradient(800px 600px at 85% 10%, rgba(212,175,55,0.18) 0%, rgba(255,255,255,0) 55%), linear-gradient(180deg, #fafafa 0%, #ffffff 65%)",
            }}
        >
            <Card className="w-full max-w-xl border-zinc-200/70 bg-white/80 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.35)] backdrop-blur supports-[backdrop-filter]:bg-white/70">
                <form onSubmit={handleSubmit}>
                    <CardHeader className="space-y-1 text-center">
                        <Image
                            src="/logo.svg"
                            alt="Zaytoon"
                            width={800}
                            height={240}
                            className="mx-auto mb-6 h-24 w-full max-w-[800px] object-contain"
                            priority
                        />
                        <CardTitle className="text-2xl font-bold">لوحة تحكم زَيْتُون</CardTitle>
                        <CardDescription>سجّل الدخول باستخدام حساب المسؤول</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-100 italic">
                                {error}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email">البريد الإلكتروني</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@zaytoon.site"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="focus-visible:ring-[#556B2F]"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">كلمة المرور</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="focus-visible:ring-[#556B2F]"
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button
                            className="w-full bg-[#556B2F] hover:bg-[#3A4A1E] text-white"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
