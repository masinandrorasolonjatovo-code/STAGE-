# Communium

Communium est une plateforme web full-stack pour profils professionnels, reseau, publications, messagerie, notifications, abonnements et administration.

## Technologies

- Frontend : Next.js / React
- Backend : Node.js / Express
- Base de donnees : PostgreSQL
- Cache : Redis
- Service IA : FastAPI
- Authentification : Clerk
- Docker

## Structure

```txt
communium/
  frontend/          Application Next.js
  backend/           API Express
  ai-service/        Service IA
  database/          Initialisation PostgreSQL
  scripts/           Scripts utiles
  docker-compose.yml
  .env.example
```

## Installation rapide

### 1. Cloner le projet

```bash
git clone LIEN_DU_REPOSITORY
cd communium
```

### 2. Creer le fichier d'environnement

Sur Windows :

```bash
copy .env.example .env.local
```

Sur macOS / Linux :

```bash
cp .env.example .env.local
```

Remplir ensuite les variables Clerk, paiement et email si necessaire.

### 3. Lancer avec Docker

```bash
docker compose up --build
```

### 4. Ouvrir le projet

Frontend :

```txt
http://localhost:3000/fr
```

Backend :

```txt
http://localhost:5000
```

Service IA :

```txt
http://localhost:8000
```

## Lancer en arriere-plan

```bash
docker compose up -d --build
```

Verifier les services :

```bash
docker compose ps
```

Voir les logs :

```bash
docker compose logs --tail=80 frontend
docker compose logs --tail=80 backend
```

## GitHub

Initialiser Git :

```bash
git init
git add .
git commit -m "Initial commit - Communium project"
git branch -M main
```

Ajouter le repository GitHub :

```bash
git remote add origin https://github.com/TON-COMPTE/communium.git
git push -u origin main
```

Apres chaque modification :

```bash
git status
git add .
git commit -m "Amelioration du projet"
git push
```

## Fichiers a ne jamais envoyer

Les fichiers secrets sont ignores par `.gitignore` :

```txt
.env
.env.local
node_modules/
.next/
dist/
build/
coverage/
```

Ne mets jamais tes vraies cles Clerk, Stripe, CMI, Resend ou mots de passe dans GitHub.

## Auteur

RASOLONJATOVO Masinandro Jean Jacques
