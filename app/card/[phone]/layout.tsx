import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const title = `Carte de Fidélité VIP`;
  const description = `Présentez votre carte en caisse pour accumuler vos tampons et débloquer vos cadeaux VIP !`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export default function CardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
