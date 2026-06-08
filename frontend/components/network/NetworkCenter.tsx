'use client';

import Link from 'next/link';
import { useAuth, useUser } from '@clerk/nextjs';
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  Gift,
  ListChecks,
  Search,
  UserPlus,
  UsersRound,
  X,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { localizeHref } from '@/components/locale-path';
import type { Locale } from '@/i18n.config';

const backendOrigin = process.env.NEXT_PUBLIC_BACKEND_URL || '';
const apiRoot = backendOrigin ? `${backendOrigin}/api` : '/api';

interface NetworkProfile {
  id: number;
  userId?: number;
  fullName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  city?: string | null;
  country?: string | null;
  currentJobTitle?: string | null;
  currentCompany?: string | null;
  profilePictureUrl?: string | null;
  publicProfileUrl?: string | null;
  mutualCount?: number;
  connectionStatus?: string | null;
}

interface NetworkEvent {
  id: number;
  title: string;
  subtitle?: string | null;
  meta?: string | null;
  type?: string | null;
  joined?: boolean;
}

type NetworkTab = 'home' | 'invitations' | 'suggestions' | 'friends' | 'birthdays' | 'lists';

const networkTabs: NetworkTab[] = ['home', 'invitations', 'suggestions', 'friends', 'birthdays', 'lists'];

function profileName(profile: NetworkProfile) {
  return profile.fullName || [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Membre Communium';
}

function initials(profile: NetworkProfile) {
  return profileName(profile)
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function assetUrl(value?: string | null) {
  if (!value) {
    return '';
  }

  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')) {
    return value;
  }

  return value.startsWith('/') ? value : `/${value}`;
}

function Avatar({ profile }: { profile: NetworkProfile }) {
  const avatar = assetUrl(profile.profilePictureUrl);

  return (
    <span className="networkAvatar">
      {avatar ? <img src={avatar} alt={profileName(profile)} /> : initials(profile)}
    </span>
  );
}

export default function NetworkCenter({ locale }: { locale: Locale }) {
  const isFrench = locale === 'fr';
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<NetworkTab>('home');
  const [suggestions, setSuggestions] = useState<NetworkProfile[]>([]);
  const [invitations, setInvitations] = useState<NetworkProfile[]>([]);
  const [sent, setSent] = useState<NetworkProfile[]>([]);
  const [friends, setFriends] = useState<NetworkProfile[]>([]);
  const [events, setEvents] = useState<NetworkEvent[]>([]);
  const [notice, setNotice] = useState('');
  const [busyKey, setBusyKey] = useState('');

  const navItems = useMemo(
    () => [
      { key: 'home' as const, label: isFrench ? 'Flux' : 'Feed', icon: UsersRound, count: suggestions.length },
      { key: 'invitations' as const, label: isFrench ? 'Invitations' : 'Invitations', icon: UserPlus, count: invitations.length },
      { key: 'suggestions' as const, label: isFrench ? 'Suggestions' : 'Suggestions', icon: Search, count: suggestions.length },
      { key: 'friends' as const, label: isFrench ? 'Connexions' : 'Connections', icon: UsersRound, count: friends.length },
      { key: 'birthdays' as const, label: isFrench ? 'Dates' : 'Dates', icon: Gift, count: 0 },
      { key: 'lists' as const, label: isFrench ? 'Listes' : 'Lists', icon: ListChecks, count: 0 },
    ],
    [friends.length, invitations.length, isFrench, suggestions.length],
  );

  const authHeaders = useCallback(async () => {
    const headers = new Headers({ 'Content-Type': 'application/json' });
    const token = await getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (user?.id) headers.set('x-user-id', user.id);
    if (user?.fullName) headers.set('x-user-name', user.fullName);
    if (user?.username) headers.set('x-user-username', user.username);
    if (user?.primaryEmailAddress?.emailAddress) headers.set('x-user-email', user.primaryEmailAddress.emailAddress);
    return headers;
  }, [getToken, user]);

  const loadNetwork = useCallback(async () => {
    if (!user) return;
    setNotice('');

    try {
      const headers = await authHeaders();
      const [suggestionsResponse, connectionsResponse, eventsResponse] = await Promise.all([
        fetch(`${apiRoot}/profiles/suggestions`, { headers, cache: 'no-store' }),
        fetch(`${apiRoot}/connections`, { headers, cache: 'no-store' }),
        fetch(`${apiRoot}/events`, { headers, cache: 'no-store' }),
      ]);

      const suggestionsBody = await suggestionsResponse.json();
      const connectionsBody = await connectionsResponse.json();
      const eventsBody = await eventsResponse.json();

      if (suggestionsResponse.ok && suggestionsBody.success) setSuggestions(suggestionsBody.data || []);
      if (connectionsResponse.ok && connectionsBody.success) {
        setInvitations(connectionsBody.data?.invitations || []);
        setSent(connectionsBody.data?.sent || []);
        setFriends(connectionsBody.data?.friends || []);
      }
      if (eventsResponse.ok && eventsBody.success) setEvents(eventsBody.data || []);
    } catch {
      setNotice(isFrench ? 'Impossible de charger le reseau pour le moment.' : 'Unable to load the network right now.');
    }
  }, [authHeaders, isFrench, user]);

  useEffect(() => {
    if (isLoaded && user) void loadNetwork();
  }, [isLoaded, loadNetwork, user]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && networkTabs.includes(tab as NetworkTab)) {
      setActiveTab(tab as NetworkTab);
    }
  }, [searchParams]);

  async function requestConnection(profile: NetworkProfile) {
    const id = profile.userId || profile.id;
    if (!id || busyKey) return;

    if (profile.connectionStatus === 'pending') {
      setBusyKey(`request:${id}`);
      setSuggestions((current) => current.map((item) => (item.id === profile.id ? { ...item, connectionStatus: null } : item)));

      try {
        const response = await fetch(`${apiRoot}/connections/${id}`, {
          method: 'DELETE',
          headers: await authHeaders(),
        });
        if (!response.ok) throw new Error('cancel failed');
        setNotice(isFrench ? 'Demande annulee.' : 'Request cancelled.');
        await loadNetwork();
      } catch {
        setNotice(isFrench ? 'Impossible d annuler cette demande.' : 'Unable to cancel this request.');
        await loadNetwork();
      } finally {
        setBusyKey('');
      }
      return;
    }

    setBusyKey(`request:${id}`);
    setSuggestions((current) => current.map((item) => (item.id === profile.id ? { ...item, connectionStatus: 'pending' } : item)));

    try {
      const response = await fetch(`${apiRoot}/connections/request`, {
        method: 'POST',
        headers: await authHeaders(),
        body: JSON.stringify({ userId: id }),
      });
      if (!response.ok) throw new Error('request failed');
      setNotice(isFrench ? 'Invitation envoyee.' : 'Invitation sent.');
      await loadNetwork();
    } catch {
      setNotice(isFrench ? 'Impossible d envoyer cette invitation.' : 'Unable to send this invitation.');
      await loadNetwork();
    } finally {
      setBusyKey('');
    }
  }

  async function acceptInvitation(profile: NetworkProfile) {
    const id = profile.userId || profile.id;
    if (!id || busyKey) return;
    setBusyKey(`accept:${id}`);

    try {
      const response = await fetch(`${apiRoot}/connections/${id}/accept`, {
        method: 'POST',
        headers: await authHeaders(),
      });
      if (!response.ok) throw new Error('accept failed');
      setNotice(isFrench ? 'Invitation acceptee.' : 'Invitation accepted.');
      await loadNetwork();
    } catch {
      setNotice(isFrench ? 'Impossible d accepter cette invitation.' : 'Unable to accept this invitation.');
    } finally {
      setBusyKey('');
    }
  }

  async function removeConnection(profile: NetworkProfile) {
    const id = profile.userId || profile.id;
    if (!id || busyKey) return;
    setBusyKey(`remove:${id}`);

    try {
      await fetch(`${apiRoot}/connections/${id}`, {
        method: 'DELETE',
        headers: await authHeaders(),
      });
      setNotice(isFrench ? 'Connexion retiree.' : 'Connection removed.');
      await loadNetwork();
    } finally {
      setBusyKey('');
    }
  }

  async function toggleEvent(event: NetworkEvent) {
    if (busyKey) return;
    setBusyKey(`event:${event.id}`);
    setEvents((current) => current.map((item) => (item.id === event.id ? { ...item, joined: !item.joined } : item)));

    try {
      const response = await fetch(`${apiRoot}/events/${event.id}/join`, {
        method: event.joined ? 'DELETE' : 'POST',
        headers: await authHeaders(),
      });
      if (!response.ok) throw new Error('event failed');
      setNotice(event.joined ? (isFrench ? 'Participation annulee.' : 'Participation cancelled.') : isFrench ? 'Participation confirmee.' : 'Participation confirmed.');
      await loadNetwork();
    } catch {
      setNotice(isFrench ? 'Impossible de modifier cette participation.' : 'Unable to update this participation.');
      await loadNetwork();
    } finally {
      setBusyKey('');
    }
  }

  const shownSuggestions = activeTab === 'home' ? suggestions.slice(0, 10) : suggestions;
  const shownInvitations = activeTab === 'home' ? invitations.slice(0, 8) : invitations;

  if (isLoaded && !user) {
    return (
      <main className="networkPage">
        <section className="networkSignedOut">
          <div className="signedOutCopy">
            <span>{isFrench ? 'Profils professionnels' : 'Professional profiles'}</span>
            <h1>{isFrench ? 'Connectez-vous pour voir votre reseau' : 'Sign in to see your network'}</h1>
            <p>{isFrench ? 'Retrouvez les invitations, suggestions et relations de votre espace Communium.' : 'See invitations, suggestions and relationships in your Communium workspace.'}</p>
          </div>
          <Link href={localizeHref(locale, '/auth/sign-in')} className="primaryNetworkButton">
            {isFrench ? 'Se connecter' : 'Sign in'}
          </Link>
        </section>
        <style jsx>{networkStyles}</style>
      </main>
    );
  }

  return (
    <main className="networkPage">
      <aside className="networkSidebar">
        <h1>{isFrench ? 'Reseau' : 'Network'}</h1>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              className={activeTab === item.key ? 'networkNavItem active' : 'networkNavItem'}
              onClick={() => setActiveTab(item.key)}
              aria-label={item.label}
              title={item.label}
            >
              <span><Icon size={18} />{item.label}</span>
              {item.count ? <strong>{item.count}</strong> : null}
            </button>
          );
        })}
      </aside>

      <section className="networkContent">
        {notice ? <div className="networkNotice">{notice}</div> : null}

        <section className="networkStats" aria-label={isFrench ? 'Indicateurs reseau' : 'Network metrics'}>
          <button type="button" onClick={() => setActiveTab('invitations')}>
            <UserPlus size={18} />
            <strong>{invitations.length}</strong>
            <span>{isFrench ? 'Invitations' : 'Invites'}</span>
          </button>
          <button type="button" onClick={() => setActiveTab('suggestions')}>
            <Search size={18} />
            <strong>{suggestions.length}</strong>
            <span>{isFrench ? 'Suggestions' : 'Suggestions'}</span>
          </button>
          <button type="button" onClick={() => setActiveTab('friends')}>
            <UsersRound size={18} />
            <strong>{friends.length}</strong>
            <span>{isFrench ? 'Connexions' : 'Connections'}</span>
          </button>
        </section>

        {(activeTab === 'home' || activeTab === 'invitations') ? (
          <section className="networkSection">
            <div className="networkSectionHead">
              <h2>{isFrench ? 'Invitations' : 'Invitations'}</h2>
              {invitations.length ? <button type="button" onClick={() => setActiveTab('invitations')} aria-label={isFrench ? 'Voir toutes les invitations' : 'See all invitations'}><ChevronRight size={18} /></button> : null}
            </div>
            {shownInvitations.length ? (
              <div className="networkCardGrid">
                {shownInvitations.map((profile) => (
                  <article key={`invite-${profile.id}`} className="networkProfileCard">
                    <Avatar profile={profile} />
                    <strong>{profileName(profile)}</strong>
                    <span>{profile.mutualCount ? `${profile.mutualCount} ${isFrench ? 'connexion(s) en commun' : 'mutual connection(s)'}` : profile.currentJobTitle || (isFrench ? 'Profil professionnel' : 'Professional profile')}</span>
                    <button type="button" className="primaryNetworkButton" onClick={() => void acceptInvitation(profile)} disabled={busyKey === `accept:${profile.id}`}>
                      <Check size={16} />{isFrench ? 'Confirmer' : 'Confirm'}
                    </button>
                    <button type="button" className="softNetworkButton" onClick={() => void removeConnection(profile)} disabled={busyKey === `remove:${profile.id}`}>
                      <X size={16} />{isFrench ? 'Supprimer' : 'Remove'}
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="networkEmpty"><UserPlus size={22} />{isFrench ? 'Aucune invitation' : 'No invitations'}</div>
            )}
          </section>
        ) : null}

        {(activeTab === 'home' || activeTab === 'suggestions') ? (
          <section className="networkSection">
            <div className="networkSectionHead">
              <h2>{isFrench ? 'Suggestions' : 'Suggestions'}</h2>
              {suggestions.length ? <button type="button" onClick={() => setActiveTab('suggestions')} aria-label={isFrench ? 'Voir toutes les suggestions' : 'See all suggestions'}><ChevronRight size={18} /></button> : null}
            </div>
            <div className="networkCardGrid">
              {shownSuggestions.map((profile) => (
                <article key={`suggestion-${profile.id}`} className="networkProfileCard">
                  <Avatar profile={profile} />
                  <strong>{profileName(profile)}</strong>
                  <span>{profile.currentJobTitle || profile.currentCompany || (isFrench ? 'Profil professionnel' : 'Professional profile')}</span>
                  <small>{[profile.city, profile.country].filter(Boolean).join(', ') || (isFrench ? 'Localisation a venir' : 'Location coming soon')}</small>
                  <button
                    type="button"
                    className={profile.connectionStatus ? 'softNetworkButton active' : 'primaryNetworkButton'}
                    onClick={() => void requestConnection(profile)}
                    disabled={profile.connectionStatus === 'accepted' || busyKey === `request:${profile.userId || profile.id}`}
                  >
                    <UserPlus size={16} />{profile.connectionStatus === 'pending' ? (isFrench ? 'Demande' : 'Requested') : profile.connectionStatus ? (isFrench ? 'Connecte' : 'Connected') : isFrench ? 'Ajouter' : 'Add'}
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {activeTab === 'friends' ? (
          <section className="networkSection">
            <h2>{isFrench ? 'Connexions' : 'Connections'}</h2>
            {friends.length ? (
              <div className="networkList">
                {friends.map((profile) => (
                  <article key={`friend-${profile.id}`} className="networkListRow">
                    <Avatar profile={profile} />
                    <div>
                      <strong>{profileName(profile)}</strong>
                      <span>{profile.currentJobTitle || profile.currentCompany || (isFrench ? 'Connexion Communium' : 'Communium connection')}</span>
                    </div>
                    <Link href={localizeHref(locale, `/u/${profile.publicProfileUrl || profile.id}`)}>{isFrench ? 'Voir le profil' : 'View profile'}</Link>
                  </article>
                ))}
              </div>
            ) : <div className="networkEmpty"><UsersRound size={22} />{isFrench ? 'Aucune connexion' : 'No connections'}</div>}
          </section>
        ) : null}

        {(activeTab === 'home' || activeTab === 'birthdays' || activeTab === 'lists') ? (
          <section className="networkSection compact">
            <h2>{activeTab === 'lists' ? (isFrench ? 'Listes' : 'Lists') : isFrench ? 'Rappels' : 'Reminders'}</h2>
            <div className="networkInfoGrid">
              <article><Gift size={18} /><strong>{isFrench ? 'Dates' : 'Dates'}</strong><span>{isFrench ? '0 aujourd hui' : '0 today'}</span></article>
              <article><ListChecks size={18} /><strong>{isFrench ? 'Listes' : 'Lists'}</strong><span>{isFrench ? 'A organiser' : 'To organize'}</span></article>
            </div>
          </section>
        ) : null}

        <section className="networkSection">
          <h2>{isFrench ? 'Opportunites' : 'Opportunities'}</h2>
          <div className="networkList">
            {events.map((event) => {
              const Icon = event.type === 'job' ? BriefcaseBusiness : CalendarDays;
              return (
                <article key={event.id} className="networkListRow">
                  <span className="networkEventIcon"><Icon size={18} /></span>
                  <div>
                    <strong>{event.title}</strong>
                    <span>{event.subtitle || event.meta || (isFrench ? 'Evenement Communium' : 'Communium event')}</span>
                  </div>
                  <button type="button" className={event.joined ? 'softNetworkButton active' : 'primaryNetworkButton'} onClick={() => void toggleEvent(event)}>
                    {event.joined ? (isFrench ? 'Inscrit' : 'Joined') : isFrench ? 'Participer' : 'Join'}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </section>
      <style jsx>{networkStyles}</style>
    </main>
  );
}

const networkStyles = `
  .networkPage {
    display: grid;
    grid-template-columns: 286px minmax(0, 1fr);
    gap: 16px;
    min-height: 100vh;
    padding: 14px;
    background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.12), transparent 28%),
      linear-gradient(180deg, var(--canvas-strong), var(--canvas));
    color: var(--text-primary);
  }

  .networkSidebar,
  .networkSection,
  .networkNotice,
  .networkSignedOut {
    border: 1px solid var(--line-soft);
    border-radius: 16px;
    background: var(--surface-2);
    box-shadow: var(--shadow-soft);
  }

  .networkSidebar {
    position: sticky;
    top: 112px;
    align-self: start;
    display: grid;
    gap: 8px;
    padding: 16px;
  }

  .networkSidebar h1 {
    font-size: clamp(1.5rem, 2.4vw, 2rem);
    margin-bottom: 8px;
  }

  .networkSidebar h1,
  .networkSection h2 {
    margin: 0;
  }

  .networkNavItem,
  .networkSectionHead button,
  .primaryNetworkButton,
  .softNetworkButton {
    min-height: 40px;
    border: 0;
    border-radius: 12px;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
  }

  .networkNavItem {
    position: relative;
    width: 100%;
    min-height: 46px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 12px;
    background: transparent;
    color: var(--text-primary);
    text-align: left;
  }

  .networkNavItem span,
  .primaryNetworkButton,
  .softNetworkButton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .networkNavItem > span {
    min-width: 0;
    justify-content: flex-start;
    color: inherit;
    font-size: 0.94rem;
  }

  .networkNavItem svg {
    width: 19px;
    height: 19px;
    flex: 0 0 auto;
  }

  .networkNavItem strong {
    position: static;
    min-width: 26px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    background: color-mix(in srgb, var(--brand-600) 12%, transparent);
    color: var(--brand-700);
    font-size: 0.78rem;
    line-height: 1;
  }

  .networkNavItem::after {
    display: none;
  }

  .networkNavItem.active {
    background: linear-gradient(135deg, color-mix(in srgb, var(--brand-600) 14%, transparent), color-mix(in srgb, var(--brand-500) 8%, transparent));
    color: var(--brand-700);
    box-shadow: inset 3px 0 0 var(--brand-600);
  }

  .networkContent {
    display: grid;
    gap: 14px;
  }

  .networkSection,
  .networkSignedOut {
    display: grid;
    gap: 14px;
    padding: 16px;
  }

  .networkStats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .networkStats button {
    min-width: 0;
    height: 86px;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 10px;
    align-content: center;
    align-items: center;
    border: 1px solid var(--line-soft);
    border-radius: 16px;
    background: var(--surface-2);
    color: var(--text-primary);
    padding: 12px;
    text-align: left;
    cursor: pointer;
    box-shadow: 0 14px 34px rgba(15, 23, 42, 0.07);
  }

  .networkStats button svg {
    grid-row: span 2;
    width: 34px;
    height: 34px;
    padding: 8px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--brand-600) 10%, transparent);
    color: var(--brand-600);
  }

  .networkStats strong {
    font-size: 1.3rem;
    line-height: 1;
  }

  .networkStats span {
    color: var(--text-muted);
    font-size: 0.78rem;
    font-weight: 850;
  }

  .networkSignedOut {
    grid-column: 1 / -1;
    justify-self: center;
    align-self: start;
    width: min(100%, 560px);
    min-height: 0;
    margin: 36px auto;
    padding: 28px;
    grid-template-rows: auto auto;
  }

  .networkSignedOut .primaryNetworkButton {
    width: fit-content;
    min-width: 150px;
    justify-self: start;
    min-height: 44px;
  }

  .signedOutCopy {
    display: grid;
    gap: 10px;
  }

  .signedOutCopy span {
    width: fit-content;
    padding: 6px 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--brand-600) 12%, transparent);
    color: var(--brand-700);
    font-size: 0.78rem;
    font-weight: 900;
    text-transform: uppercase;
  }

  .signedOutCopy h1 {
    max-width: 430px;
    margin: 0;
    font-size: clamp(2rem, 5vw, 3.4rem);
    line-height: 1.05;
    color: var(--text-primary);
  }

  .signedOutCopy p {
    max-width: 460px;
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.65;
  }

  .networkSectionHead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .networkSectionHead button {
    background: transparent;
    color: var(--brand-700);
    width: 38px;
    padding: 0;
    overflow: hidden;
    white-space: nowrap;
  }

  .networkCardGrid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
  }

  .networkProfileCard {
    display: grid;
    gap: 9px;
    min-width: 0;
    padding: 12px;
    border: 1px solid var(--line-soft);
    border-radius: 14px;
    background: var(--surface-3);
  }

  .networkAvatar {
    width: 72px;
    height: 72px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 999px;
    background: color-mix(in srgb, var(--brand-600) 16%, transparent);
    color: var(--brand-700);
    font-weight: 900;
  }

  .networkAvatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .networkProfileCard strong,
  .networkListRow strong {
    overflow-wrap: anywhere;
  }

  .networkProfileCard span,
  .networkProfileCard small,
  .networkListRow span,
  .networkInfoGrid span {
    color: var(--text-secondary);
  }

  .primaryNetworkButton {
    background: var(--brand-600);
    color: #ffffff;
    text-decoration: none;
    padding: 0 12px;
  }

  .softNetworkButton {
    background: var(--panel-inset);
    color: var(--text-primary);
    padding: 0 12px;
  }

  .softNetworkButton.active {
    background: color-mix(in srgb, #22c55e 18%, transparent);
    color: #16a34a;
  }

  .networkList {
    display: grid;
    gap: 10px;
  }

  .networkListRow {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    padding: 12px;
    border: 1px solid var(--line-soft);
    border-radius: 14px;
    background: var(--surface-3);
  }

  .networkListRow > div {
    min-width: 0;
    display: grid;
    gap: 3px;
  }

  .networkListRow a {
    color: var(--brand-700);
    font-weight: 800;
    text-decoration: none;
  }

  .networkEventIcon {
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    background: color-mix(in srgb, var(--brand-600) 14%, transparent);
    color: var(--brand-700);
  }

  .networkInfoGrid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .networkInfoGrid article,
  .networkEmpty {
    display: grid;
    gap: 6px;
    padding: 14px;
    border-radius: 14px;
    background: var(--panel-inset);
  }

  .networkEmpty {
    min-height: 92px;
    place-items: center;
    align-content: center;
    color: var(--text-muted);
    font-weight: 850;
  }

  .networkEmpty svg {
    color: var(--brand-600);
  }

  .networkNotice {
    padding: 12px 14px;
    color: var(--brand-700);
    font-weight: 800;
  }

  @media (max-width: 900px) {
    .networkPage {
      grid-template-columns: 1fr;
      padding: 12px;
    }

    .networkSidebar {
      position: static;
    }

    .networkListRow {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .networkListRow a,
    .networkListRow button {
      grid-column: 1 / -1;
    }

    .networkInfoGrid {
      grid-template-columns: 1fr;
    }

    .networkStats {
      grid-template-columns: 1fr;
    }
  }
`;
