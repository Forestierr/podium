<p align="center">
  <img src="public/icon-text.svg" alt="Podium Logo" width="400"/>
</p>

# Podium

**[Accéder à Podium (podium.rob1forest.com)](https://podium.rob1forest.com)**

Ce projet s’inscrit dans le cadre de notre formation à [l'HEIG-VD](https://heig-vd.ch) et consiste à concevoir un système moderne de gestion de la notation compatible avec les règlements de la [FSG](https://stv-fsg.ch) et de [GymVaud](https://gymvaud.ch). Aujourd’hui, la notation lors de nombreux concours repose encore sur des méthodes papier, ce qui entraîne des limites en termes de rapidité, de fiabilité et d’accessibilité des résultats. Notre objectif est donc de proposer une solution numérique intuitive qui simplifie le travail des juges, améliore la transparence pour les spectateurs et facilite l’organisation des compétitions.

La documentation du projet se trouve sur le [wiki](https://github.com/Forestierr/podium/wiki/Podium). 
Si vous souhaiter y contribuer, il est fortement recommender de lire la partie sur [l'organisation du project](https://github.com/Forestierr/podium/wiki/Sp%C3%A9cifications-et-organisation-du-projet) (process de travail, infrastructure) ainsi que le README.

## Développement

### 1. Installer les dépendances
Installez [Node.js](https://nodejs.org/), puis :
```bash
npm install
```

### 2. Configurer Convex

1. Créez un compte sur [Convex](https://www.convex.dev/) (ou utilisez une instance existante).
2. Générez un secret :  
   ```bash
   npx auth secret --raw
   ```

Copiez la valeur générée et ajoutez-la :

* dans `.env.local`

  ```env
  CONVEX_AUTH_ADAPTER_SECRET=valeur-générée-ici
  ```
* dans Convex

  ```bash
  npx convex env set CONVEX_AUTH_ADAPTER_SECRET valeur-générée-ici
  ```
3. Faites la même chose qu'à l'étape 2, mais le nom de la variable est `AUTH_SECRET`, et **pas besoin de set cette valeur dans le backend Convex**
4. Exécutez le script de génération des clés :

   ```bash
   node generateKeys.mjs
   ```

   * Copiez la **clé privée** dans `.env.local` (`CONVEX_AUTH_PRIVATE_KEY`).
   * Copiez la **clé publique (JWKS)** dans les paramètres de déploiement Convex.
5. Lancez le développement :

   ```bash
   npm run dev
   ```

   Convex configurera automatiquement `NEXT_PUBLIC_CONVEX_URL` et `CONVEX_DEPLOYMENT`.

---

## Variables d'environnement

| Variable                     | Emplacement (dev/prod)  | Valeur / Description    |
| ---------------------------- | ----------------------- | ----------------------- |
| `SMPTP_HOST`                 | `.env(.local)`          | Host du server SMTP     |
| `SMTP_PORT`                  | `.env(.local)`          |                         |
| `SMTP_USER`                  | `.env(.local)`          | Nom d'utilisateur       |
| `SMPTP_PASSWORD`             | `.env(.local)`          | Mot de passe            |
| `AUTH_SECRET`                | `.env(.local)`          | `npx auth secret --raw` |
| `NEXT_PUBLIC_CONVEX_URL`     | `.env(.local)`          | URL du backend Convex   |
| `CONVEX_AUTH_ADAPTER_SECRET` | `.env(.local)` + Convex | `npx auth secret --raw` |
| `CONVEX_AUTH_PRIVATE_KEY`    | `.env(.local)`          | Clé privée générée      |
| `JWKS`                       | Convex (backend)        | Clé publique (JWKS)     |

ℹ️ En **développement**, utilisez `.env.local`.
En **production**, configurez directement les variables dans votre hébergeur (ou `.env`).

### Exemple minimal de `.env.local`

```env
NEXT_PUBLIC_CONVEX_URL=https://example.convex.cloud
CONVEX_AUTH_ADAPTER_SECRET=your-secret-here
CONVEX_AUTH_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
```

---

## Déploiement

Le déploiement de notre application sur un serveur cloud repose sur Docker et Docker Compose. L’objectif est d’automatiser la mise en production afin de garantir un environnement stable et reproductible. L’application est packagée dans une image Docker, publiée sur un registre GitHub Container Registry (GHCR). Sur le serveur cloud (Azure VM dans notre cas), nous utilisons Docker Compose pour définir et orchestrer les différents services. Enfin, l’intégration avec GitHub Actions permet de déclencher automatiquement un déploiement dès qu’une nouvelle version est poussée, garantissant une mise à jour fluide et continue.

Pour correctement éxecuter le workflow de déploiement, il faut configurer les secrets suivants:
* `GH_TOKEN`: Un token GitHub qui a les permissions d'écriture/lecture sur GHCR.
* `SSH_PRIVATE_KEY`: Générer une clé SSH, dont la clé public sera sur dans les `autorized_keys` sur la machine remote, et la clé privée dans un secret.
* `AZURE_VM_IP`: L'hostname
* `AZURE_VM_USER`: L'utilisateur avec lequel vous souhaiter vous connecter.

> [!IMPORTANT]  
> Avant de déployer pour la première fois l'application, il faut s'assurer que la machine remote est connectée au GitHub Container Registry. La procédure à suivre est indiquée dans la [documentation GitHub](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry#authenticating-with-a-personal-access-token-classic). Il est possible de réutiliser `GH_TOKEN` à cet effet.


### Docker Compose

Copiez le fichier [docker-compose.yml](docker-compose.yml) ainsi que le fichier [.env.example](.env.example) en le renomant `.env`, sur votre serveur.

Vous pourrez ensuite lancer les services avec la commande :  
`docker stack deploy -c docker-compose.yml podium`

Et vérifier leurs fonctionnements avec :  
`docker service ls`

Vous devriez voir deux services lancer, podium_podium et podium_traefik.

```bash
ID             NAME             MODE         REPLICAS   IMAGE                              PORTS
h0ztaxowjjva   podium_podium    replicated   2/2        ghcr.io/forestierr/podium:latest
k6k8ky2223rd   podium_traefik   replicated   1/1        traefik:v3.5                       *:80->80/tcp, *:443->443/tcp
```

_Nous lançons notre application avec deux répliques afin d'éviter toute coupure lors de la mise à jour. Vous pouvez modifier ces paramètres dans le fichier docker-compose.yml (replicas: 2)_

Pour l’arrêter :  
`docker stack rm podium`

### Accéder à l’application

Allez sur : 
http://<IP_PUBLIC_DE_LA_VM>:80

---

## Tests

Le projet dispose d'une suite de tests complète, divisée en tests d'intégration (Vitest) et tests de bout en bout (E2E, Cypress).

### 1. Tests d'intégration (Convex & Logic)

Ces tests vérifient la logique métier du backend Convex et les fonctions utilitaires.

```bash
# Lancer tous les tests Vitest
npm run test
```

### 2. Tests de bout en bout (E2E) avec Cypress

Les tests E2E simulent le parcours réel des utilisateurs (administrateurs, juges, spectateurs).

#### Configuration requise

Avant de lancer les tests E2E pour la première fois, vous devez configurer les variables d'environnement de Cypress :

1. Copiez le fichier d'exemple :
   ```bash
   # Sur Windows (PowerShell) :
   cp cypress.env.json.example cypress.env.json
   ```
2. Remplissez `cypress.env.json` avec les mêmes valeurs que votre `.env.local` (notamment les secrets Convex pour le seeding des données).

#### Exécution

```bash
# Lancer les tests E2E en mode "headless"
npm run test:e2e

# Ouvrir l'interface interactive de Cypress
npx cypress open
```

## Auteurs

- [a2va](https://github.com/A2va)
- [forestierr](https://github.com/Forestierr)
- [mehdibenz0](https://github.com/mehdibenz0)

