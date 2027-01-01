import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Locale } from '@/lib/i18n/landing';

export function generateStaticParams() {
  return [{ locale: 'fr' }, { locale: 'en' }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'fr' && locale !== 'en') {
    notFound();
  }

  return (
    <div lang={locale as Locale} dir="ltr" className="font-marketing-sans">
      {children}
    </div>
  );
}
