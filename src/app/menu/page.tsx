import "@/app/globals.css";
import type { Metadata } from "next";
import LandingHost from "./landing/LandingHost";
import "./landing/landing-fonts.css";

export const metadata: Metadata = {
  title: "زيتون | منيو QR وطلبات لمطعمك",
  description:
    "منيو رقمي بكود QR لمطعمك: الزبون بيطلب من جواله، والكاشير والمطبخ بيستقبلوا الطلب فوراً. ابدأ مجاناً.",
  alternates: { canonical: "https://zaytoon.site/menu" },
};

export default function MenuLandingPage() {
  return <LandingHost />;
}
