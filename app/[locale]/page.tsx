import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANDING_COPY, Locale } from '@/lib/i18n/landing';
import { LandingPage } from '@/components/marketing/LandingPage';

export function generateStaticParams() {
  return [{ locale: 'fr' }, { locale: 'en' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: Locale = locale === 'en' ? 'en' : 'fr';
  const seo = LANDING_COPY[safeLocale].seo;
  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      languages: {
        fr: '/fr',
        en: '/en',
      },
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'website',
    },
  };
}

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'fr' && locale !== 'en') {
    notFound();
  }
  return <LandingPage copy={LANDING_COPY[locale]} />;
}
