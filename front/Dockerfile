# ---------------------------------------------------------------------------
# Service `front` — Vue 3 + Vite, image Alpine.
# ---------------------------------------------------------------------------

FROM node:22-alpine

WORKDIR /app

# Les dépendances d'abord : cette couche reste en cache tant que
# package.json ne change pas.
COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
