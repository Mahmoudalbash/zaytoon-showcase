import "@/app/globals.css";
import type { Metadata } from 'next';

export function generateMetadata(): Metadata {
    return {
        title: 'Our work | Zaytoon',
        description: 'Websites and projects made by Zaytoon.',
        alternates: {
            canonical: 'https://zaytoon.site/work',
        }
    };
}

export const dynamic = 'force-static';

export default function WorkLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
