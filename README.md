# Podium

Ce projet s’inscrit dans le cadre de notre formation à [l'HEIG-VD](https://heig-vd.ch) et consiste à concevoir un système moderne de gestion de la notation pour [GymVaud](https://gymvaud.ch). Aujourd’hui, la notation lors des concours repose encore sur des méthodes papier, ce qui entraîne des limites en termes de rapidité, de fiabilité et d’accessibilité des résultats. Notre objectif est donc de proposer une solution numérique intuitive qui simplifie le travail des juges, améliore la transparence pour les spectateurs et facilite l’organisation des compétitions.


La documentation du projet se trouve sur le [wiki](https://github.com/Forestierr/podium/wiki/Podium)

## Développement

## Installation des logiciels/dépendances

Installez [nodejs](https://nodejs.org/), puis les dépandances avec `npm install`

# Setup de Convex

Créez un compte sur [convex](https://www.convex.dev/) ou utiliser votre propre instance.
Puis modifier le fichier .env.local (créez le si besoin) pour ajouter  `CONVEX_AUTH_ADAPTER_SECRET` avec la valeur produite par `npx auth secret --raw`. Ensuite renseignez la même valeur pour convex `npx convex env set CONVEX_AUTH_ADAPTER_SECRET somevalue` 

Puis éxcutez le script de génération des clés avec 
```
node generateKeys.mjs
```

La première variable d'environnement est la clé privée (CONVEX_AUTH_PRIVATE_KEY="-----BEGIN PRIVATE KEY--—…). Configurez votre serveur Next.js avec cette variable (collez-la dans votre fichier .env.local).

La seconde est la clé publique incluse dans un jeu de clés Web JSON (JWKS='{"keys”…). Configurez votre backend Convex avec cette variable (collez-la dans les paramètres de votre déploiement Convex).


Puis vous pouvez lancer le dévelopement, convex va vous demander de vous loguer et va automatiquement set `NEXT_PUBLIC_CONVEX_URL` et `CONVEX_DEPLOYMENT`.

Puis vous pouvez run
```
npm run dev
```


## Déploiement

TODO
