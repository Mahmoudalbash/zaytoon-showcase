import type { Metadata } from "next";
import type { ReactNode } from "react";
import Frame from "@/zaytoon/Frame";

export const metadata: Metadata = {
  title: "تسجيل الدخول | زيتون",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <Frame>{children}</Frame>;
}
