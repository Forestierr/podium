# Utilise une image Node.js officielle comme base
FROM node:22.18.0

# Définit le répertoire de travail dans le conteneur
WORKDIR /app

# Copie les fichiers package.json et package-lock.json
COPY package*.json ./

# Installe les dépendances
RUN npm ci

# Copie le reste des fichiers de l'application
COPY . .

# Définit les variables d'environnement nécessaires
ENV NODE_ENV=production
ENV SKIP_ENV_VALIDATION=true

# Construit l'application
RUN npm run build

# Expose le port 80
EXPOSE 80

# Commande par défaut pour démarrer l'application
CMD ["npm", "start"]
