# Internationalisation (i18n) - Communium Frontend

Derniere mise a jour: 2026-05-30

## Langues supportees

Langues visibles et verifiees dans le site:

- **Francais** (`fr`) - langue par defaut
- **English** (`en`)
- **Espanol** (`es`)

Les dossiers `ar`, `de`, `zh`, `ja`, `pt` et `ru` existent encore dans `messages/`, mais ces langues ne sont pas exposees dans le selecteur tant que toutes les pages ne sont pas relues.

## Structure des fichiers

```txt
frontend/
  messages/
    fr/common.json
    en/common.json
    es/common.json
    ar/common.json
    de/common.json
    zh/common.json
    ja/common.json
    pt/common.json
    ru/common.json
  i18n.config.ts
  i18n/request.ts
  proxy.ts
  app/[locale]/layout.tsx
```

## Configuration actuelle

```ts
export const locales = ['en', 'fr', 'ar', 'es', 'de', 'zh', 'ja', 'pt', 'ru'] as const;
export const supportedLocales = ['fr', 'en', 'es'] as const;
export const defaultLocale = 'fr';
```

`locales` liste les codes connus par l'application. `supportedLocales` liste les langues réellement accessibles. Le proxy redirige les langues connues mais non supportees vers `/fr`.

## Selection de langue

Le composant `components/LanguageSwitcher.tsx` lit la locale depuis l'URL et reconstruit la meme route avec la langue choisie.

Routes visibles:

```txt
/fr/...
/en/...
/es/...
```

Exemple:

```txt
/fr/dashboard -> /en/dashboard
```

## Utilisation dans le code

Composant client:

```tsx
'use client';

import { useTranslations } from 'next-intl';

export default function Component() {
  const t = useTranslations();
  return <h1>{t('common.welcome')}</h1>;
}
```

Composant serveur:

```tsx
import { getTranslations } from 'next-intl/server';

export default async function ServerComponent() {
  const t = await getTranslations();
  return <h1>{t('common.welcome')}</h1>;
}
```

## Ajouter une langue visible

1. Completer `messages/{locale}/common.json`.
2. Relire les textes codés dans les composants qui utilisent `tr(locale, fr, en, ar)`.
3. Corriger les textes illisibles ou encodes de travers.
4. Ajouter le code dans `supportedLocales`.
5. Tester `/{locale}`, `/{locale}/auth/sign-in`, `/{locale}/dashboard` et `/{locale}/admin`.

## Points de vigilance

- Ne pas exposer une langue tant que les pages principales ne sont pas lisibles.
- Garder `defaultLocale` sur `fr`.
- Pour une langue RTL, ajouter le code dans `rtlLocales`.
- Eviter les textes dupliques dans les composants quand une cle `messages/*/common.json` peut etre utilisee.
