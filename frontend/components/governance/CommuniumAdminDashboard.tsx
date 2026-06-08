'use client';

import Link from 'next/link';
import {
  Activity,
  BadgeCheck,
  Ban,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Eye,
  FileBadge,
  LayoutDashboard,
  LockKeyhole,
  MoreHorizontal,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { localizeHref } from '@/components/locale-path';
import type { Locale } from '@/i18n.config';
import type { LucideIcon } from 'lucide-react';

type TestVerificationRow = { name: string; email: string; type: string; document: string; status: string; date: string };
type TestModerationRow = { author: string; type: string; reason: string; date: string };
type TestPartnerRow = { organization: string; sector: string; status: string; date: string };
type TestSubscriptionRow = { plan: string; user: string; amount: string; status: string; date: string };
type TestSecurityLog = { event: string; actor: string; date: string; status: string; icon: LucideIcon };

const testKpis = [
  { label: 'Utilisateurs', value: '2', tone: 'blue', icon: Users },
  { label: 'Verifies', value: '0', tone: 'green', icon: BadgeCheck },
  { label: 'KYC attente', value: '0', tone: 'amber', icon: Clock3 },
  { label: 'Signalements', value: '0', tone: 'red', icon: ShieldAlert },
  { label: 'Plans actifs', value: '0', tone: 'violet', icon: CreditCard },
  { label: 'Revenus', value: '0 MAD', tone: 'cyan', icon: CircleDollarSign },
];

const testVerificationRows: TestVerificationRow[] = [];
const testModerationRows: TestModerationRow[] = [];
const testPartnerRows: TestPartnerRow[] = [];
const testSubscriptionRows: TestSubscriptionRow[] = [];
const testSecurityLogs: TestSecurityLog[] = [
  { event: 'Connexion administrateur', actor: 'masinandrorasolonjatovo@gmail.com', date: '05/06/2026 22:14', status: 'OK', icon: UserCheck },
];

const adminNavItems = [
  { label: 'Console', href: '/admin', icon: LayoutDashboard },
  { label: 'KYC', href: '/admin/verifications', icon: FileBadge },
  { label: 'Moderation', href: '/admin/reports', icon: ShieldAlert },
  { label: 'Partenaires', href: '/admin/partners', icon: Building2 },
  { label: 'Billing', href: '/billing', icon: CreditCard },
  { label: 'Securite', href: '/admin/security-logs', icon: LockKeyhole },
];

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const tone = normalized.includes('valid') || normalized.includes('actif') || normalized === 'ok'
    ? 'success'
    : normalized.includes('attente') || normalized.includes('revue')
      ? 'warning'
      : normalized.includes('refus') || normalized.includes('suspendu') || normalized.includes('desactive')
        ? 'danger'
        : 'neutral';

  return <span className={`statusBadge ${tone}`}>{status}</span>;
}

function ActionButton({ icon: Icon, label, danger = false }: { icon: LucideIcon; label: string; danger?: boolean }) {
  return (
    <button type="button" className={`adminAction ${danger ? 'danger' : ''}`} title={label} aria-label={label}>
      <Icon size={15} />
      <span>{label}</span>
    </button>
  );
}

function SectionHeader({ icon: Icon, title, meta }: { icon: LucideIcon; title: string; meta: string }) {
  return (
    <div className="sectionHeader">
      <span className="sectionIcon"><Icon size={18} /></span>
      <div>
        <h2>{title}</h2>
        <p>{meta}</p>
      </div>
    </div>
  );
}

function EmptyTableRow({ colSpan, label }: { colSpan: number; label: string }) {
  return (
    <tr className="emptyTableRow">
      <td colSpan={colSpan}>
        <span>{label}</span>
      </td>
    </tr>
  );
}

export function CommuniumAdminDashboard({ locale, adminEmail }: { locale: Locale; adminEmail: string }) {
  return (
    <main className="adminConsole" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <aside className="adminSidebar">
        <div className="sidebarBrand">
          <span className="brandMark">C</span>
          <div>
            <strong>Communium</strong>
            <small>Admin</small>
          </div>
        </div>

        <nav className="sidebarNav" aria-label="Administration">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={localizeHref(locale, item.href)}
                className={item.href === '/admin' ? 'adminNavLink active' : 'adminNavLink'}
              >
                <span className="adminNavIcon">
                  <Icon size={17} />
                </span>
                <span className="adminNavLabel">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <section className="adminWorkspace">
        <header className="adminTopbar">
          <div>
            <span className="eyebrow">ADMIN</span>
            <h1>Console</h1>
          </div>
          <div className="adminIdentity">
            <span><ShieldCheck size={16} /> Admin</span>
            <strong>{adminEmail}</strong>
          </div>
        </header>

        <section className="kpiGrid" aria-label="Indicateurs">
          {testKpis.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.label} className={`kpiCard ${item.tone}`}>
                <span className="kpiIcon"><Icon size={20} /></span>
                <div>
                  <p>{item.label}</p>
                  <strong>{item.value}</strong>
                </div>
              </article>
            );
          })}
        </section>

        <section className="adminPanel wide" id="verifications">
          <SectionHeader icon={FileBadge} title="Identites" meta="KYC / KYB" />
          <div className="tableScroll">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th>Document</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {testVerificationRows.length ? testVerificationRows.map((row) => (
                  <tr key={`${row.email}-${row.document}`}>
                    <td>{row.name}</td>
                    <td>{row.email}</td>
                    <td>{row.type}</td>
                    <td>{row.document}</td>
                    <td><StatusBadge status={row.status} /></td>
                    <td>{row.date}</td>
                    <td>
                      <div className="actionGroup">
                        <ActionButton icon={Eye} label="Voir" />
                        <ActionButton icon={CheckCircle2} label="Valider" />
                        <ActionButton icon={XCircle} label="Refuser" danger />
                      </div>
                    </td>
                  </tr>
                )) : <EmptyTableRow colSpan={7} label="File vide" />}
              </tbody>
            </table>
          </div>
        </section>

        <div className="twoColumn">
          <section className="adminPanel" id="moderation">
            <SectionHeader icon={ShieldAlert} title="Moderation" meta="0 ouvert" />
            <div className="tableScroll">
              <table>
                <thead>
                  <tr>
                    <th>Auteur</th>
                    <th>Type</th>
                    <th>Motif</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {testModerationRows.length ? testModerationRows.map((row) => (
                    <tr key={`${row.author}-${row.reason}`}>
                      <td>{row.author}</td>
                      <td>{row.type}</td>
                      <td>{row.reason}</td>
                      <td>{row.date}</td>
                      <td>
                        <div className="actionGroup compact">
                          <ActionButton icon={Eye} label="Consulter" />
                          <ActionButton icon={Ban} label="Masquer" />
                          <ActionButton icon={Trash2} label="Supprimer" danger />
                          <ActionButton icon={MoreHorizontal} label="Ignorer" />
                        </div>
                      </td>
                    </tr>
                  )) : <EmptyTableRow colSpan={5} label="Aucune alerte" />}
                </tbody>
              </table>
            </div>
          </section>

          <section className="adminPanel" id="partners">
            <SectionHeader icon={BriefcaseBusiness} title="Partenaires" meta="0 actif" />
            <div className="tableScroll">
              <table>
                <thead>
                  <tr>
                    <th>Organisation</th>
                    <th>Secteur</th>
                    <th>Statut</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {testPartnerRows.length ? testPartnerRows.map((row) => (
                    <tr key={row.organization}>
                      <td>{row.organization}</td>
                      <td>{row.sector}</td>
                      <td><StatusBadge status={row.status} /></td>
                      <td>{row.date}</td>
                      <td>
                        <div className="actionGroup compact">
                          <ActionButton icon={Eye} label="Voir" />
                          <ActionButton icon={Pencil} label="Modifier" />
                          <ActionButton icon={Ban} label="Desactiver" danger />
                        </div>
                      </td>
                    </tr>
                  )) : <EmptyTableRow colSpan={5} label="Aucun partenaire" />}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="twoColumn lower">
          <section className="adminPanel" id="subscriptions">
            <SectionHeader icon={CreditCard} title="Billing" meta="0 plan actif" />
            <div className="tableScroll">
              <table>
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Utilisateur</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {testSubscriptionRows.length ? testSubscriptionRows.map((row) => (
                    <tr key={`${row.user}-${row.plan}`}>
                      <td>{row.plan}</td>
                      <td>{row.user}</td>
                      <td>{row.amount}</td>
                      <td><StatusBadge status={row.status} /></td>
                      <td>{row.date}</td>
                      <td>
                        <div className="actionGroup compact">
                          <ActionButton icon={Ban} label="Suspendre" danger />
                          <ActionButton icon={Activity} label="Reactiver" />
                          <ActionButton icon={Pencil} label="Modifier" />
                        </div>
                      </td>
                    </tr>
                  )) : <EmptyTableRow colSpan={6} label="Aucun plan" />}
                </tbody>
              </table>
            </div>
          </section>

          <section className="adminPanel securityPanel" id="security">
            <SectionHeader icon={LockKeyhole} title="Securite" meta="Journal" />
            <div className="logStack">
              {testSecurityLogs.map((log) => {
                const Icon = log.icon;
                return (
                  <article key={`${log.event}-${log.date}`} className="logItem">
                    <span className="logIcon"><Icon size={17} /></span>
                    <div>
                      <strong>{log.event}</strong>
                      <small>{log.actor}</small>
                    </div>
                    <time>{log.date}</time>
                    <StatusBadge status={log.status} />
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </section>

      <style jsx>{`
        .adminConsole {
          width: min(1440px, calc(100vw - 28px));
          margin: 0 auto;
          padding: 12px 0 40px;
          display: grid;
          grid-template-columns: 236px minmax(0, 1fr);
          gap: 14px;
          color: #0f172a;
        }

        .adminSidebar,
        .adminPanel,
        .kpiCard {
          border: 1px solid rgba(148, 163, 184, 0.26);
          background: rgba(255, 255, 255, 0.96);
          box-shadow: 0 16px 38px rgba(15, 23, 42, 0.055);
        }

        .adminSidebar {
          position: sticky;
          top: 92px;
          height: calc(100vh - 116px);
          min-height: 560px;
          border-radius: 16px;
          padding: 14px;
          display: grid;
          align-content: start;
          gap: 14px;
        }

        .sidebarBrand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
        }

        .brandMark {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #fff;
          font-weight: 950;
          background: linear-gradient(135deg, #0ea5e9, #1d4ed8 58%, #f59e0b);
        }

        .sidebarBrand strong,
        .sidebarBrand small {
          display: block;
          line-height: 1.1;
        }

        .sidebarBrand small {
          margin-top: 4px;
          color: #64748b;
          font-weight: 800;
          font-size: 0.76rem;
        }

        .sidebarNav {
          display: grid;
          gap: 6px;
        }

        .sidebarNav .adminNavLink {
          min-height: 46px;
          display: grid;
          grid-template-columns: 32px minmax(0, 1fr);
          align-items: center;
          gap: 10px;
          padding: 5px 9px 5px 6px;
          border: 1px solid transparent;
          border-radius: 12px;
          color: #18243a;
          text-decoration: none;
          font-weight: 900;
          line-height: 1;
          transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
        }

        .sidebarNav .adminNavLink:hover {
          color: #0b3fb6;
          background: rgba(239, 246, 255, 0.95);
          border-color: rgba(147, 197, 253, 0.42);
          transform: translateX(2px);
        }

        .sidebarNav .adminNavLink.active {
          color: #0b3fb6;
          background: linear-gradient(135deg, rgba(219, 234, 254, 0.98), rgba(224, 242, 254, 0.9));
          border-color: rgba(59, 130, 246, 0.32);
          box-shadow: inset 3px 0 0 #2563eb, 0 12px 24px rgba(37, 99, 235, 0.1);
        }

        .adminNavIcon {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          background: #f1f5f9;
          color: #475569;
        }

        .adminNavLink.active .adminNavIcon,
        .adminNavLink:hover .adminNavIcon {
          background: #2563eb;
          color: #ffffff;
        }

        .adminNavLabel {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .adminWorkspace {
          display: grid;
          gap: 14px;
          min-width: 0;
        }

        .adminTopbar {
          min-height: 66px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .eyebrow {
          display: inline-flex;
          color: #1d4ed8;
          font-size: 0.73rem;
          font-weight: 950;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .adminTopbar h1 {
          margin: 5px 0 0;
          font-size: clamp(1.75rem, 3vw, 2.35rem);
          line-height: 1;
          letter-spacing: 0;
        }

        .adminIdentity {
          display: grid;
          justify-items: end;
          gap: 6px;
        }

        .adminIdentity span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #166534;
          font-weight: 900;
          font-size: 0.8rem;
        }

        .adminIdentity strong {
          color: #334155;
          font-size: 0.92rem;
        }

        .kpiGrid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 12px;
        }

        .kpiCard {
          min-height: 104px;
          border-radius: 14px;
          padding: 14px;
          display: grid;
          align-content: space-between;
          gap: 14px;
        }

        .kpiIcon,
        .sectionIcon,
        .logIcon {
          display: inline-grid;
          place-items: center;
          color: #1d4ed8;
          background: #dbeafe;
        }

        .kpiIcon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
        }

        .kpiCard p {
          margin: 0;
          color: #64748b;
          font-size: 0.82rem;
          font-weight: 850;
        }

        .kpiCard strong {
          display: block;
          margin-top: 6px;
          color: #0f172a;
          font-size: clamp(1.25rem, 1.6vw, 1.65rem);
          line-height: 1;
        }

        .kpiCard.green .kpiIcon { color: #047857; background: #d1fae5; }
        .kpiCard.amber .kpiIcon { color: #b45309; background: #fef3c7; }
        .kpiCard.red .kpiIcon { color: #b91c1c; background: #fee2e2; }
        .kpiCard.violet .kpiIcon { color: #6d28d9; background: #ede9fe; }
        .kpiCard.cyan .kpiIcon { color: #0e7490; background: #cffafe; }

        .twoColumn {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 14px;
        }

        .twoColumn.lower {
          grid-template-columns: minmax(0, 1.14fr) minmax(360px, 0.86fr);
        }

        .adminPanel {
          min-width: 0;
          border-radius: 16px;
          overflow: hidden;
        }

        .adminPanel.wide {
          grid-column: 1 / -1;
        }

        .sectionHeader {
          min-height: 58px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 16px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        }

        .sectionIcon,
        .logIcon {
          width: 36px;
          height: 36px;
          border-radius: 11px;
          flex: 0 0 auto;
        }

        .sectionHeader h2,
        .sectionHeader p {
          margin: 0;
        }

        .sectionHeader h2 {
          font-size: 1rem;
          letter-spacing: -0.01em;
        }

        .sectionHeader p {
          margin-top: 3px;
          color: #64748b;
          font-size: 0.78rem;
          font-weight: 800;
        }

        .tableScroll {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 780px;
        }

        th,
        td {
          padding: 13px 14px;
          text-align: left;
          border-bottom: 1px solid rgba(226, 232, 240, 0.9);
          vertical-align: middle;
          white-space: nowrap;
        }

        th {
          color: #64748b;
          background: rgba(248, 250, 252, 0.96);
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        td {
          color: #0f172a;
          font-size: 0.86rem;
          font-weight: 750;
        }

        .emptyTableRow td {
          height: 86px;
          text-align: center;
          color: #64748b;
          background: rgba(248, 250, 252, 0.52);
        }

        .emptyTableRow span {
          display: inline-flex;
          min-height: 28px;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          padding: 0 10px;
          background: transparent;
          border: 0;
          font-weight: 850;
        }

        .statusBadge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 26px;
          padding: 0 9px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 950;
          border: 1px solid transparent;
        }

        .statusBadge.success { color: #166534; background: #dcfce7; border-color: #bbf7d0; }
        .statusBadge.warning { color: #92400e; background: #fef3c7; border-color: #fde68a; }
        .statusBadge.danger { color: #991b1b; background: #fee2e2; border-color: #fecaca; }
        .statusBadge.neutral { color: #475569; background: #f1f5f9; border-color: #e2e8f0; }

        .actionGroup {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .actionGroup.compact .adminAction span {
          display: none;
        }

        .adminAction {
          min-height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 0 10px;
          border-radius: 11px;
          border: 1px solid rgba(148, 163, 184, 0.28);
          color: #1e3a8a;
          background: #ffffff;
          font-weight: 900;
          cursor: pointer;
        }

        .adminAction:hover {
          background: #eff6ff;
          border-color: rgba(37, 99, 235, 0.34);
        }

        .adminAction.danger {
          color: #991b1b;
        }

        .adminAction.danger:hover {
          background: #fef2f2;
          border-color: rgba(239, 68, 68, 0.3);
        }

        .logStack {
          display: grid;
          gap: 0;
        }

        .logItem {
          min-height: 70px;
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto auto;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.9);
        }

        .logItem strong,
        .logItem small {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .logItem strong {
          color: #0f172a;
          font-size: 0.88rem;
        }

        .logItem small,
        .logItem time {
          color: #64748b;
          font-size: 0.76rem;
          font-weight: 800;
        }

        @media (max-width: 1280px) {
          .adminConsole {
            grid-template-columns: 1fr;
          }

          .adminSidebar {
            position: static;
            height: auto;
            min-height: 0;
          }

          .sidebarNav {
            grid-template-columns: repeat(6, minmax(0, 1fr));
          }

          .sidebarNav .adminNavLink {
            justify-content: center;
            grid-template-columns: 34px;
            padding: 5px;
          }

          .sidebarNav .adminNavLabel {
            display: none;
          }

          .kpiGrid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 920px) {
          .twoColumn,
          .twoColumn.lower {
            grid-template-columns: 1fr;
          }

          .adminTopbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .adminIdentity {
            justify-items: start;
          }
        }

        @media (max-width: 640px) {
          .adminConsole {
            width: min(100vw - 16px, 1500px);
            padding-top: 8px;
          }

          .adminSidebar,
          .adminPanel,
          .kpiCard {
            border-radius: 16px;
          }

          .sidebarBrand {
            display: none;
          }

          .sidebarNav {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .sidebarNav .adminNavLink {
            min-height: 40px;
            border-radius: 12px;
            grid-template-columns: 1fr;
            padding: 5px;
          }

          .adminNavIcon {
            width: 32px;
            height: 32px;
            margin: 0 auto;
          }

          .adminTopbar h1 {
            font-size: 2.25rem;
          }

          .kpiGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
          }

          .kpiCard {
            min-height: 108px;
            padding: 13px;
          }

          th,
          td {
            padding: 11px 12px;
          }

          .logItem {
            grid-template-columns: auto minmax(0, 1fr) auto;
          }

          .logItem time {
            display: none;
          }
        }

        html[data-theme='dark'] .adminConsole {
          color: #e2e8f0;
        }

        html[data-theme='dark'] .adminSidebar,
        html[data-theme='dark'] .adminPanel,
        html[data-theme='dark'] .kpiCard {
          background: rgba(15, 23, 42, 0.94);
          border-color: rgba(71, 85, 105, 0.45);
          box-shadow: 0 24px 68px rgba(2, 6, 23, 0.35);
        }

        html[data-theme='dark'] .adminTopbar h1,
        html[data-theme='dark'] .kpiCard strong,
        html[data-theme='dark'] td,
        html[data-theme='dark'] .sectionHeader h2,
        html[data-theme='dark'] .logItem strong {
          color: #f8fafc;
        }

        html[data-theme='dark'] .sidebarNav .adminNavLink,
        html[data-theme='dark'] .adminIdentity strong,
        html[data-theme='dark'] .kpiCard p,
        html[data-theme='dark'] .sectionHeader p,
        html[data-theme='dark'] .logItem small,
        html[data-theme='dark'] .logItem time {
          color: #cbd5e1;
        }

        html[data-theme='dark'] .sidebarNav .adminNavLink:hover {
          background: rgba(30, 41, 59, 0.92);
          border-color: rgba(96, 165, 250, 0.38);
          color: #93c5fd;
        }

        html[data-theme='dark'] .sidebarNav .adminNavLink.active {
          background: linear-gradient(135deg, rgba(30, 64, 175, 0.42), rgba(14, 165, 233, 0.2));
          border-color: rgba(96, 165, 250, 0.42);
          color: #bfdbfe;
        }

        html[data-theme='dark'] .adminNavIcon {
          background: rgba(30, 41, 59, 0.95);
          color: #cbd5e1;
        }

        html[data-theme='dark'] .adminNavLink.active .adminNavIcon,
        html[data-theme='dark'] .adminNavLink:hover .adminNavIcon {
          background: #3b82f6;
          color: #ffffff;
        }

        html[data-theme='dark'] th {
          color: #bfdbfe;
          background: rgba(30, 41, 59, 0.96);
        }

        html[data-theme='dark'] th,
        html[data-theme='dark'] td,
        html[data-theme='dark'] .sectionHeader,
        html[data-theme='dark'] .logItem {
          border-color: rgba(71, 85, 105, 0.42);
        }

        html[data-theme='dark'] .adminAction {
          color: #bfdbfe;
          background: rgba(15, 23, 42, 0.92);
          border-color: rgba(96, 165, 250, 0.25);
        }

        html[data-theme='dark'] .adminAction.danger {
          color: #fecaca;
        }
      `}</style>
    </main>
  );
}
