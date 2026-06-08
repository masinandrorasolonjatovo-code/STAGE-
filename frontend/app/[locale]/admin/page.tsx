import { notFound } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import { CommuniumAdminDashboard } from '@/components/governance/CommuniumAdminDashboard';
import { defaultLocale, isLocale } from '@/i18n.config';

export const dynamic = 'force-dynamic';

const AUTHORIZED_ADMIN_EMAIL = 'masinandrorasolonjatovo@gmail.com';

export default async function AdminAliasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : defaultLocale;

  if (!isLocale(safeLocale)) {
    notFound();
  }

  const user = await currentUser();
  const emails = user?.emailAddresses.map((email) => email.emailAddress.toLowerCase()) || [];
  const isAuthorized = emails.includes(AUTHORIZED_ADMIN_EMAIL);

  if (!isAuthorized) {
    return (
      <main
        style={{
          minHeight: '48vh',
          display: 'grid',
          placeItems: 'center',
          padding: 28,
          color: '#991b1b',
          fontWeight: 900,
        }}
      >
        <p>Acces non autorise.</p>
      </main>
    );
  }

  return <CommuniumAdminDashboard locale={safeLocale} adminEmail={AUTHORIZED_ADMIN_EMAIL} />;
}
