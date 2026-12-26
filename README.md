# Tracki

Fondations techniques d'une application de suivi de musculation et de nutrition.

## Prérequis et démarrage

- Node.js 22.13+ ou 24+ et npm.
- Un projet Supabase et sa clé publiable.

```bash
npm install
cp .env.example .env.local
```

Renseigner dans `.env.local` l'URL du projet et sa clé **publiable** depuis le tableau de bord Supabase :

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Ces valeurs sont accessibles au navigateur : ne jamais y placer de clé secrète, `service_role` ou mot de passe. Les données sont protégées par les permissions PostgreSQL et les politiques RLS, pas par la clé publiable.

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Pour vérifier et lancer le build de production :

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## Supabase

- `src/lib/supabase/client.ts` et `server.ts` créent les clients navigateur et serveur ; le client serveur est propre à chaque requête.
- `src/proxy.ts` rafraîchit les sessions et transmet les cookies et les en-têtes de cache. Les futures routes protégées doivent vérifier l'identité côté serveur avec `getClaims()` ou `getUser()` et appliquer elles-mêmes l'autorisation ; le proxy ne constitue pas une barrière de sécurité suffisante.
- `/` redirige vers `/login` sans session valide et vers `/home` avec une session authentifiée. `/home` effectue sa propre vérification côté serveur et affiche la page Today.
- `src/app/auth/callback/route.ts` échange le code PKCE contre une session pour les futurs parcours d'authentification. Aucun écran de connexion n'est fourni.
- `src/types/database.ts` est généré depuis le schéma `public`.
- `public.users` contient les informations de l'application et est lié à `auth.users`, qui reste géré par Supabase Auth. Une ligne est créée automatiquement à l'inscription et protégée par RLS : lecture et modification de ses seules données. Les colonnes d'identité et d'horodatage ne sont pas modifiables par les clients.

Les réponses qui écrivent des cookies de session ne doivent pas être mises en cache partagé. Les futures routes qui gèrent l'authentification doivent renvoyer `Cache-Control: private, no-store` ; ne pas utiliser ISR pour les pages personnalisées ou authentifiées.

## Migrations et types

Les migrations SQL sont dans `supabase/migrations/`. La migration initiale a été appliquée au projet Tracki ; ne pas réinitialiser une base existante. Pour les changements suivants, utiliser une CLI Supabase v3 authentifiée et vérifier la cible avant toute application :

```bash
npx supabase migration new nom_du_changement
npx supabase db push --remote=REF_DU_PROJET --dry-run
npx supabase db push --remote=REF_DU_PROJET
npx supabase gen types --remote=REF_DU_PROJET --schema public > src/types/database.ts
```

Vérifier la sortie de chaque commande et les droits nécessaires dans la [documentation Supabase](https://supabase.com/docs/reference/cli/introduction). Ne jamais partager le mot de passe PostgreSQL dans les commandes, les journaux ou le dépôt.

## Vercel et authentification

Avant le déploiement, configurer les deux variables publiques dans les environnements Vercel concernés. Dans Supabase Auth, définir la Site URL de production et autoriser explicitement les URLs de retour locales et de production, notamment `/auth/callback`. L'accès Vercel et ces réglages doivent être vérifiés avant de déployer cette intégration. Google et Apple ne sont pas activés par ce projet ; leurs identifiants et leur configuration seront nécessaires plus tard.

L'alias `@/*` pointe vers `src/*`. Les assets et icônes existants restent inchangés.

### Police de la page Today

Clash Grotesk est téléchargée depuis Fontshare à la première exécution de `npm run dev` ou `npm run build`, puis servie localement par Next.js. `curl` et un accès réseau à Fontshare sont nécessaires lors du premier lancement. Le fichier de police n'est pas inclus dans le dépôt, conformément à la licence jointe dans `src/styles/fonts/CLASH-LICENSE.txt`.
