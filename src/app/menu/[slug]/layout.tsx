import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Frame from "@/zaytoon/Frame";
import { API } from "@/zaytoon/data/address";
import { serverMenu } from "@/zaytoon/data/serverMenu";

type Props = { params: Promise<{ slug: string }>; children: ReactNode };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = (await serverMenu(slug))?.seed?.state.parts.restaurant;
  if (!r) return { title: "المنيو", robots: { index: false } };
  const name = r.brand?.ar || r.brand?.en || r.name.ar || r.name.en;
  const text = r.welcome?.ar || r.welcome?.en || `منيو ${name}`;
  const picture = r.logo || r.cover;
  return {
    title: { absolute: `${name} | المنيو` },
    description: text,
    keywords: null,
    alternates: { canonical: `/menu/${slug}` },
    openGraph: { title: name, description: text, siteName: name, url: `/menu/${slug}`, images: r.cover ? [r.cover] : picture ? [picture] : [] },
    twitter: { card: "summary_large_image", title: name, description: text, images: r.cover ? [r.cover] : picture ? [picture] : [] },
    ...(r.app
      ? {
          manifest: `/menu/${r.app.main}/manifest.webmanifest`,
          appleWebApp: { capable: true, title: r.app.name, statusBarStyle: "default" },
          icons: { icon: `${API}/menu/${r.app.main}/icon/192.png`, apple: `${API}/menu/${r.app.main}/icon/180.png` },
        }
      : picture
        ? { icons: { icon: picture, apple: picture } }
        : {}),
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: Props) {
  return <Frame>{children}</Frame>;
}
