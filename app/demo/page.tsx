import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function DemoRedirectPage() {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get('sr_lang')?.value;
  if (savedLang === 'fr' || savedLang === 'en') {
    redirect(`/${savedLang}/demo`);
  }

  const headerStore = await headers();
  const acceptLang = (headerStore.get('accept-language') || '').toLowerCase();
  const target = acceptLang.startsWith('fr') || acceptLang.includes(',fr') ? 'fr' : 'en';
  redirect(`/${target}/demo`);
}
