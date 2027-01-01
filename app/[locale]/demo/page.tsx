import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LANDING_COPY, Locale } from '@/lib/i18n/landing';
import { InteractiveDemo } from '@/components/marketing/InteractiveDemo';

export function generateStaticParams() {
  return [{ locale: 'fr' }, { locale: 'en' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === 'en';
  return {
    title: isEn
      ? 'Interactive Demo — Smart Review'
      : 'Démo Interactive — Smart Review',
    description: isEn
      ? 'Try the 3-step Smart Review table experience: Order & Pay, Spin Wheel & Google Reviews, and VIP Loyalty Card.'
      : 'Testez le parcours Smart Review en 3 étapes : Commande & Paiement à table, Roue & Avis Google et Carte Fidélité VIP.',
  };
}

export default async function LocaleDemoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'fr' && locale !== 'en') {
    notFound();
  }
  return <InteractiveDemo copy={LANDING_COPY[locale as Locale]} />;
}
