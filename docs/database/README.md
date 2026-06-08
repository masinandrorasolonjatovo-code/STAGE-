# Database - Communium

Derniere mise a jour: 2026-05-30

Ce dossier contient l'initialisation de la base de donnees PostgreSQL utilisee par Communium.

## Fichier principal

```txt
database/init.sql
```

Ce fichier est monte dans Docker par `docker-compose.yml`:

```yaml
volumes:
  - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql
```

Quand le conteneur PostgreSQL demarre pour la premiere fois, ce script initialise la base `communium`.

## Base utilisee

Configuration Docker actuelle:

```txt
POSTGRES_DB=communium
POSTGRES_USER=user
POSTGRES_PASSWORD=1234
PORT=5432
```

URL dans Docker:

```txt
postgres://user:1234@db:5432/communium
```

URL locale type:

```txt
postgresql://user:password@localhost:5432/communium
```

## Relation avec le backend

Le backend ne depend pas seulement de `init.sql`. Au demarrage, plusieurs modules verifient ou preparent aussi leurs schemas:

```txt
backend/src/profileModule.js       ensureProfileSchema()
backend/src/homeModule.js          ensureHomeSchema()
backend/src/messagesModule.js      ensureMessagesSchema()
backend/src/settingsModule.js      ensureSettingsSchema()
backend/src/governanceModule.js    ensureGovernanceSchema()
backend/src/onboardingModule.js    ensureOnboardingSchema()
```

Ces fonctions sont appelees depuis:

```txt
backend/server.js
```

## Donnees principales du site

La base sert a stocker notamment:

- utilisateurs et profils;
- confidentialite du profil;
- publications;
- commentaires;
- sauvegardes;
- connexions reseau;
- conversations et messages;
- notifications;
- parametres utilisateur;
- abonnements;
- paiements;
- factures;
- demandes de verification KYC/KYB;
- rapports et donnees admin.

## Lancement avec Docker

Depuis la racine du projet:

```bash
docker compose up --build
```

Le service `db` lance PostgreSQL et expose:

```txt
localhost:5432
```

## Attention

- Ne pas supprimer le volume PostgreSQL sans sauvegarde si tu veux garder les donnees.
- Ne pas modifier `init.sql` sans verifier les modules backend qui ont aussi leurs propres fonctions `ensure...Schema`.
- Apres une modification importante de schema, verifier le backend avec:

```bash
cd backend
npm run dev
```

et verifier le frontend avec:

```bash
cd frontend
npm run build
```

