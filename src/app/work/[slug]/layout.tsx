import { Metadata } from 'next';

type Props = {
    params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || 'Case Study';
    return {
        title: `Project: ${slug.replace(/-/g, ' ')} | Zaytoon Agency`,
        description: `Case study for ${slug.replace(/-/g, ' ')} by Zaytoon Digital Agency.`
    }
}

export const dynamic = 'force-static';
export const dynamicParams = true;

export function generateStaticParams() {

    return [
        { slug: 'e-commerce-rebrand' },
        { slug: 'local-service-lead-gen' },
        { slug: 'saas-product-launch' },
        { slug: 'restaurant-digital-presence' },
        { slug: 'real-estate-platform' }
    ];
}

export default function CaseStudyLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
