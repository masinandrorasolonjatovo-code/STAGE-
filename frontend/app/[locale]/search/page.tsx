'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import SiteFooter from '@/components/SiteFooter';
import { localizeHref } from '@/components/locale-path';
import { defaultLocale, isLocale, type Locale } from '@/i18n.config';

const backendOrigin = process.env.NEXT_PUBLIC_BACKEND_URL || '';
const apiRoot = backendOrigin ? `${backendOrigin}/api` : '/api';

interface SearchProfile {
  id: number;
  fullName?: string;
  firstName?: string | null;
  lastName?: string | null;
  currentJobTitle?: string | null;
  currentCompany?: string | null;
  profilePictureUrl?: string | null;
  publicProfileUrl?: string | null;
}

interface SearchPost {
  id: number;
  body?: string;
  type?: string;
  author?: {
    fullName?: string;
    username?: string;
  };
}

interface SearchResult {
  profiles: SearchProfile[];
  posts: SearchPost[];
  companies: Array<{ name: string; members: number }>;
  opportunities: Array<{ id: number; title: string; subtitle?: string | null; meta?: string | null }>;
}

function profileName(profile: SearchProfile) {
  return profile.fullName || [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Membre Communium';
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

function profileInitials(profile: SearchProfile) {
  return profileName(profile)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CM';
}

export default function SearchPage() {
  const params = useParams<{ locale?: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale: Locale = isLocale(params?.locale) ? params.locale : defaultLocale;
  const isFrench = locale === 'fr';
  const query = searchParams.get('q')?.trim() || '';
  const [result, setResult] = useState<SearchResult>({ profiles: [], posts: [], companies: [], opportunities: [] });
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState(query);

  useEffect(() => {
    setSearchText(query);
  }, [query]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchText.trim();
    router.push(nextQuery ? localizeHref(locale, `/search?q=${encodeURIComponent(nextQuery)}`) : localizeHref(locale, '/search'));
  }

  useEffect(() => {
    let cancelled = false;
    async function runSearch() {
      if (!query) {
        setResult({ profiles: [], posts: [], companies: [], opportunities: [] });
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${apiRoot}/search?q=${encodeURIComponent(query)}`, { cache: 'no-store' });
        const body = await response.json();
        if (!cancelled && response.ok && body.success) {
          setResult({
            profiles: body.profiles || [],
            posts: body.posts || [],
            companies: body.companies || [],
            opportunities: body.opportunities || [],
          });
        }
      } catch {
        if (!cancelled) {
          setResult({ profiles: [], posts: [], companies: [], opportunities: [] });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void runSearch();
    return () => {
      cancelled = true;
    };
  }, [query]);

  const total = useMemo(
    () => result.profiles.length + result.posts.length + result.companies.length + result.opportunities.length,
    [result],
  );

  return (
    <>
      <main className="searchPage">
        <section className="searchShell">
          <div className="searchHead">
            <span className="eyebrow">{isFrench ? 'Recherche' : 'Search'}</span>
            <h1>{query ? `${isFrench ? 'Resultats pour' : 'Results for'} "${query}"` : isFrench ? 'Rechercher dans Communium' : 'Search Communium'}</h1>
            <p>{isFrench ? 'Profils, entreprises, competences, publications et opportunites.' : 'Profiles, companies, skills, posts and opportunities.'}</p>
          </div>

          <form className="searchForm" onSubmit={handleSearchSubmit} role="search" aria-label={isFrench ? 'Recherche Communium' : 'Communium search'}>
            <Search size={19} strokeWidth={2.3} />
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder={isFrench ? 'Nom, secteur, entreprise, competence...' : 'Name, sector, company, skill...'}
              autoComplete="off"
            />
            <button type="submit">{isFrench ? 'Rechercher' : 'Search'}</button>
          </form>

          {loading ? <div className="searchEmpty">{isFrench ? 'Recherche en cours...' : 'Searching...'}</div> : null}
          {!loading && query && total === 0 ? (
            <div className="searchEmpty">
              <Search size={20} />
              <strong>{isFrench ? 'Aucun resultat' : 'No results'}</strong>
              <span>
                {isFrench
                  ? 'Aucun resultat reel n est encore enregistre pour cette recherche. Essayez un nom, un secteur ou une competence.'
                  : 'No real result is saved for this search yet. Try a name, sector or skill.'}
              </span>
            </div>
          ) : null}

          <div className="resultGrid">
            {result.profiles.length ? (
              <article className="resultCard">
                <h2>{isFrench ? 'Profils' : 'Profiles'}</h2>
                {result.profiles.map((profile) => (
                  <Link key={profile.id} href={localizeHref(locale, `/u/${profile.publicProfileUrl || profile.id}`)} className="resultRow">
                    <span className="resultAvatar">
                      {assetUrl(profile.profilePictureUrl) ? <img src={assetUrl(profile.profilePictureUrl)} alt={profileName(profile)} /> : <span>{profileInitials(profile)}</span>}
                    </span>
                    <span className="resultCopy">
                      <strong>{profileName(profile)}</strong>
                      <span>{[profile.currentJobTitle, profile.currentCompany].filter(Boolean).join(' @ ') || (isFrench ? 'Profil professionnel' : 'Professional profile')}</span>
                    </span>
                  </Link>
                ))}
              </article>
            ) : null}

            {result.posts.length ? (
              <article className="resultCard">
                <h2>{isFrench ? 'Publications' : 'Posts'}</h2>
                {result.posts.map((post) => (
                  <Link key={post.id} href={localizeHref(locale, `/feed?post=${post.id}`)} className="resultRow">
                    <strong>{post.author?.fullName || post.author?.username || 'Communium'}</strong>
                    <span>{post.body || post.type || 'Publication'}</span>
                  </Link>
                ))}
              </article>
            ) : null}

            {result.companies.length ? (
              <article className="resultCard">
                <h2>{isFrench ? 'Entreprises' : 'Companies'}</h2>
                {result.companies.map((company) => (
                  <div key={company.name} className="resultRow">
                    <strong>{company.name}</strong>
                    <span>{company.members} {isFrench ? 'membre(s)' : 'member(s)'}</span>
                  </div>
                ))}
              </article>
            ) : null}

            {result.opportunities.length ? (
              <article className="resultCard">
                <h2>{isFrench ? 'Evenements' : 'Events'}</h2>
                {result.opportunities.map((event) => (
                  <Link key={event.id} href={localizeHref(locale, '/feed')} className="resultRow">
                    <strong>{event.title}</strong>
                    <span>{event.subtitle || event.meta || (isFrench ? 'Evenement Communium' : 'Communium event')}</span>
                  </Link>
                ))}
              </article>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
      <style jsx>{`
        .searchPage {
          min-height: 100vh;
          padding: 18px;
          background:
            linear-gradient(120deg, rgba(219, 234, 254, 0.72), rgba(240, 253, 250, 0.62)),
            #f6f8fb;
          color: #07122f;
        }

        .searchShell {
          max-width: 1120px;
          margin: 0 auto;
          display: grid;
          gap: 18px;
        }

        .searchHead,
        .searchForm,
        .resultCard,
        .searchEmpty {
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 22px;
          background: rgba(255, 255, 255, 0.86);
          box-shadow: 0 18px 44px rgba(15, 23, 42, 0.08);
          padding: 22px;
        }

        .searchForm {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
        }

        .searchForm svg {
          color: #0050d8;
        }

        .searchForm input {
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: #07122f;
          font-size: 1rem;
          font-weight: 700;
        }

        .searchForm input::placeholder {
          color: #64748b;
        }

        .searchForm button {
          border: 0;
          border-radius: 14px;
          background: #0b57d0;
          color: #fff;
          min-height: 42px;
          padding: 0 18px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 14px 28px rgba(37, 99, 235, 0.2);
        }

        .searchForm button:hover,
        .searchForm button:focus-visible {
          background: #0847ac;
          outline: none;
        }

        .eyebrow {
          color: #0050d8;
          font-size: 0.72rem;
          font-weight: 900;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        h1,
        h2,
        p {
          margin: 0;
        }

        h1 {
          margin-top: 8px;
          font-size: clamp(2rem, 4vw, 3.5rem);
          line-height: 1;
        }

        .resultGrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .resultCard {
          display: grid;
          gap: 12px;
        }

        .resultRow {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 12px 0;
          border-top: 1px solid rgba(148, 163, 184, 0.2);
          color: inherit;
          text-decoration: none;
        }

        .resultAvatar {
          width: 44px;
          height: 44px;
          flex: 0 0 44px;
          border-radius: 999px;
          display: inline-grid;
          place-items: center;
          overflow: hidden;
          background: linear-gradient(135deg, #1d4ed8, #0f172a);
          color: #fff;
          font-weight: 900;
          border: 1px solid rgba(148, 163, 184, 0.24);
        }

        .resultAvatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .resultCopy {
          min-width: 0;
          display: grid;
          gap: 4px;
        }

        .resultRow span,
        .searchHead p,
        .searchEmpty span {
          color: #475569;
        }

        .searchEmpty {
          display: grid;
          gap: 8px;
          justify-items: start;
        }

        @media (max-width: 760px) {
          .resultGrid {
            grid-template-columns: 1fr;
          }

          .searchForm {
            grid-template-columns: auto minmax(0, 1fr);
          }

          .searchForm button {
            grid-column: 1 / -1;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
