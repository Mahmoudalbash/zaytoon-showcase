import "@/app/globals.css";
import type { Metadata } from 'next';

export function generateMetadata(): Metadata {
    return {
        title: 'About us | Zaytoon',
        description: 'Who we are and why we are called Zaytoon.',
        alternates: {
            canonical: 'https://zaytoon.site/about',
        }
    };
}

export const dynamic = 'force-static';

export default function AboutLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
