# Mise sur GitHub

Ce projet est pret a etre envoye sur GitHub.

## 1. Installer Git

Dans ton terminal, cette commande doit marcher :

```bash
git --version
```

Si elle ne marche pas, installe Git for Windows :

```txt
https://git-scm.com/download/win
```

Puis redemarre VS Code.

## 2. Repository GitHub

Ce projet contient deja un remote GitHub configure :

```txt
https://github.com/masinandrorasolonjatovo-code/communium.git
```

Si tu veux utiliser ce repository, passe directement a l'etape 3.

Si tu veux creer un autre repository, va sur GitHub :

1. Clique sur `New repository`
2. Nom : `communium`
3. Choisis `Public` ou `Private`
4. Ne coche pas README, gitignore ou license
5. Clique sur `Create repository`

GitHub va donner un lien comme :

```txt
https://github.com/TON-COMPTE/communium.git
```

## 3. Envoyer le projet

Dans le dossier principal du projet :

```bash
git add .
git commit -m "Initial commit - Communium project"
git branch -M main
git push -u origin main
```

Si `git remote add origin` est necessaire pour un nouveau repository :

```bash
git remote add origin https://github.com/TON-COMPTE/communium.git
```

Si Git dit que `origin` existe deja, utilise plutot :

```bash
git remote set-url origin https://github.com/TON-COMPTE/communium.git
```

## 4. Apres chaque modification

```bash
git status
git add .
git commit -m "Amelioration du projet"
git push
```

## 5. Donner le projet a quelqu'un

Tu lui donnes le lien GitHub :

```txt
https://github.com/TON-COMPTE/communium
```

La personne lance :

```bash
git clone https://github.com/TON-COMPTE/communium.git
cd communium
copy .env.example .env.local
docker compose up --build
```

Puis elle ouvre :

```txt
http://localhost:3000/fr
```

## Important

Ne jamais envoyer :

```txt
.env
.env.local
backend/.env
node_modules/
backend/uploads/
.next/
```
