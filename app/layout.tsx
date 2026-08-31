import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/lib/cart/CartContext';
import { ThemeProvider } from '@/lib/theme/ThemeContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AccessibilityMenu } from '@/components/accessibility/AccessibilityMenu';
import TopLoader from '@/components/layout/TopLoader';
import { generateOrganizationSchema } from '@/lib/seo/schema';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com'),
  title: {
    default: 'RAWdeoDRIVE™ | Creative Health Culture · The Art of Health',
    template: '%s | RAWdeoDRIVE™',
  },
  description:
    'RAWdeoDRIVE™ is a creative health culture brand. Discover our avant-garde caffeine-free Cophee instant elixirs (S3X COPHEE & PRIMUS COPHEE), botanical face oils, and the art of feeling fabulous.',
  keywords: [
    'RAWdeoDRIVE',
    'S3X COPHEE',
    'PRIMUS COPHEE',
    'Caffeine-free Cophee',
    'Adaptogenic beverage',
    'Sexual wellness',
    'Luxury wellness',
    'Botanical Face Oils',
    'The Art of Health',
  ],
  authors: [{ name: 'RAWdeoDRIVE™ Concierge' }],
  creator: 'RAWdeoDRIVE™ LLC',
  publisher: 'RAWdeoDRIVE™',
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
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rawdeodrive.com',
    siteName: 'RAWdeoDRIVE™',
    title: 'RAWdeoDRIVE™ | Creative Health Culture · The Art of Health',
    description:
      'The greatest luxury is feeling faaabulous in your own body. Refinement over restriction. Savor our caffeine-free Cophee elixirs.',
    images: [
      {
        url: '/assets/images/gold-logo.png',
        width: 1200,
        height: 630,
        alt: 'RAWdeoDRIVE™ Creative Health Culture · The Art of Health',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RAWdeoDRIVE™ | Creative Health Culture',
    description: 'The greatest luxury is feeling faaabulous in your own body. Savor our caffeine-free Cophee elixirs.',
    images: ['/assets/images/gold-logo.png'],
  },
  icons: {
    icon: [
      { url: '/assets/images/logo.png', href: '/assets/images/logo.png' },
    ],
    shortcut: '/assets/images/logo.png',
    apple: '/assets/images/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const orgSchema = generateOrganizationSchema();

  return (
    <html lang="en" className="dark" data-mode="dark" data-color="gold" data-font="default" data-font-size="normal">
      <head>
        <link rel="icon" href="/assets/images/logo.png" type="image/png" />
        <link rel="shortcut icon" href="/assets/images/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/assets/images/logo.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', {
                    page_path: window.location.pathname,
                  });
                `,
              }}
            />
          </>
        )}
      </head>
      <body className="bg-[#050505] dark:bg-[#050505] text-[#18130E] dark:text-white min-h-screen flex flex-col justify-between selection:bg-amber-400 selection:text-black">
        <ThemeProvider>
          <Suspense fallback={null}>
            <TopLoader />
          </Suspense>
          <CartProvider>
            <Navbar />
            <CartDrawer />
            <main className="flex-1 w-full">{children}</main>
            <AccessibilityMenu />
            <Footer />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
