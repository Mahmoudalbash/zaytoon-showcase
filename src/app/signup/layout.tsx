import type { Metadata } from "next";
import type { ReactNode } from "react";
import Frame from "@/zaytoon/Frame";

export const metadata: Metadata = {
  title: "ابدأ مجاناً | زيتون",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <Frame>{children}</Frame>;
}
