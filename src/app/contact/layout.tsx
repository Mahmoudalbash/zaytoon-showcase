import "@/app/globals.css";
import type { Metadata } from 'next';

export function generateMetadata(): Metadata {
    return {
        title: 'Contact | Zaytoon',
        description: 'Tell us what you need. We reply within 24 hours.',
        alternates: {
            canonical: 'https://zaytoon.site/contact',
        }
    };
}

export const dynamic = 'force-static';

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
