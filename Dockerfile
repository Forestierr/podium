# BULD
FROM node:22.18.0 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production
ENV SKIP_ENV_VALIDATION=true
RUN npm run build

# PRODUCTION
FROM node:22.18.0
WORKDIR /app
ENV NODE_ENV=production
ENV SKIP_ENV_VALIDATION=true
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package*.json ./
EXPOSE 3000
CMD ["npm", "run", "start"]