# Tracki

Fondations techniques d'une application de suivi de musculation et de nutrition.

## Prérequis

- Node.js 20.19+, 22.13+ ou 24+ (versions paires ; requis notamment par ESLint)
- npm

## Développement local

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npx tsc --noEmit
npm run build
npm start
```

`npm start` lance la version de production après le build. Aucune variable d'environnement n'est requise à ce stade ; `.env.example` sert de point de départ pour les futures configurations locales.

## Organisation

- `src/app` : routes et layout de l'App Router.
- `src/styles` : styles globaux et couleurs de base.
- `src/components`, `src/lib`, `src/hooks` et `src/types` : emplacements prévus pour les composants, utilitaires, hooks et types, à créer lorsque leur contenu sera nécessaire.

L'alias `@/*` pointe vers `src/*`. L'application utilise la configuration Next.js standard et peut être importée sur Vercel sans configuration de déploiement supplémentaire. Aucun service n'est configuré.
