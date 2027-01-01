import "@/app/globals.css";
import type { Metadata } from 'next';

export function generateMetadata(): Metadata {
    return {
        title: 'Services | Zaytoon',
        description: 'Digital menus, websites, design, advertising and more.',
        alternates: {
            canonical: 'https://zaytoon.site/services',
        }
    };
}

export const dynamic = 'force-static';

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
