# Communium API - Postman

Derniere mise a jour : 2026-06-03

Ce dossier contient les fichiers a importer dans Postman pour tester le backend Communium local.

## Fichiers

- `Communium API.postman_collection.json` : collection des routes backend.
- `Communium Local.postman_environment.json` : environnement local avec `backendUrl`, compte de test et variables utiles.

## Import dans Postman

1. Ouvrir Postman.
2. Cliquer sur `Import`.
3. Importer les deux fichiers JSON de ce dossier.
4. Selectionner l'environnement `Communium Local`.
5. Verifier que Docker tourne :

```powershell
docker compose ps
```

6. Tester d'abord :

```text
00 - Health / Health check
```

## Backend local

Le backend est disponible ici :

```text
http://localhost:5000
```

La route de verification rapide :

```text
GET {{backendUrl}}/health
```

## Authentification locale

En local, beaucoup de routes connectees acceptent des headers de developpement.
La collection les ajoute deja sur les routes concernees :

```text
x-user-id: {{userId}}
x-user-email: {{userEmail}}
x-user-name: {{userName}}
x-user-username: {{username}}
x-user-role: {{role}}
x-user-account-type: {{accountType}}
```

Si tu veux tester avec un vrai token Clerk, renseigne `clerkBearerToken` dans l'environnement et ajoute ce header sur la requete voulue :

```text
Authorization: Bearer {{clerkBearerToken}}
```

## Compte admin local

L'email admin de test est deja configure dans l'environnement :

```text
masinandrorasolonnjatovo@gmail.com
```

Les routes admin utilisent cet email avec les headers locaux. Si une route admin renvoie `403`, verifier :

- que `x-user-email` vaut bien `masinandrorasolonnjatovo@gmail.com`;
- que `ADMIN_2FA_REQUIRED` n'est pas force a `true` dans `.env.local`;
- que le backend Docker est healthy.

## Variables importantes

- `postId` : a remplacer par l'id d'une publication existante pour tester like, save et comments.
- `conversationId` : a remplir apres creation ou recuperation d'une conversation.
- `messageId` : a remplir apres l'envoi d'un message.
- `verificationId` : a remplir depuis `Admin verifications`.
- `partnerId` et `reportId` : a remplir apres creation ou lecture des ressources correspondantes.

## Uploads

Les routes d'upload sont en `form-data`.
Dans Postman, choisis un fichier dans la colonne `Value` :

- `profilePicture` pour `/api/profile/profile-picture`;
- `bannerImage` pour `/api/profile/cover`;
- `file` pour `/api/posts`;
- `files` pour `/api/messages/upload`.

Postman doit laisser le `Content-Type` automatique pour les requetes `form-data`.
