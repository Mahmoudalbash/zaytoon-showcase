import type { Metadata } from 'next';
import { Alexandria, Cairo } from 'next/font/google';
import { Providers } from '@/components/Providers';
import { HeaderFooterWrapper } from '@/components/HeaderFooterWrapper';
import Script from 'next/script';

const cairo = Cairo({ subsets: ['latin', 'arabic'], display: 'swap', variable: '--font-cairo' });
const alexandria = Alexandria({ subsets: ['latin', 'arabic'], display: 'swap', variable: '--font-alexandria' });

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  title: 'زيتون | Zaytoon',
  description: 'منصة طلبات للمطاعم ومواقع للأعمال الصغيرة. Ordering platform for restaurants and websites for small businesses.',
  metadataBase: new URL('https://zaytoon.site'),
  icons: {
    icon: [
      { url: '/logo-white.svg', type: 'image/svg+xml' },
      { url: '/logo.png', type: 'image/png' },
    ],
    shortcut: '/logo-white.svg',
    apple: '/logo.png',
  },
  authors: [{ name: 'Zaytoon Agency', url: 'https://zaytoon.site' }],
  creator: 'Zaytoon Agency',
  publisher: 'Zaytoon Agency',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'زيتون | Zaytoon',
    description: 'Ordering platform for restaurants and websites for small businesses.',
    url: 'https://zaytoon.site',
    siteName: 'Zaytoon Agency',
    images: [{ url: '/logo.png', alt: 'Zaytoon' }],
    locale: 'ar_SY',
    alternateLocale: ['en_US'],
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'زيتون | Zaytoon',
    description: 'Ordering platform for restaurants and websites for small businesses.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Zaytoon Agency - وكالة زيتون',
    alternateName: 'زيتون',
    image: 'https://zaytoon.site/logo.svg',
    logo: 'https://zaytoon.site/logo.svg',
    '@id': 'https://zaytoon.site',
    url: 'https://zaytoon.site',
    telephone: '+963940829908',
    email: 'info@zaytoon.site',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Damascus',
      addressCountry: 'SY'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 33.5138,
      longitude: 36.2765
    },
    areaServed: ['SY', 'SA', 'AE', 'LB', 'JO', 'Middle East'],
    description: 'Ordering platform for restaurants and websites for small businesses.',
    sameAs: [
      'https://www.instagram.com/zaytoon.site?igsh=bHB4anE2bmVhc3A0',
      'https://wa.me/963940829908'
    ],
    priceRange: '$$',
  };

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=location.pathname.split('/')[1];if(s==='nl'||s==='en'){document.documentElement.lang=s;document.documentElement.dir='ltr';}else if(s==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl';}else if(/^(menu|dashboard|cashier|login|signup|choose|admin|team)$/.test(s)){try{document.documentElement.dataset.theme=localStorage.getItem('zaytoon-theme')||'light'}catch(e){}}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </head>
      <body className={`${cairo.variable} ${alexandria.variable}`}>
        <Providers>
          <HeaderFooterWrapper>
            {children}
          </HeaderFooterWrapper>
        </Providers>
      </body>
    </html>
  );
}
