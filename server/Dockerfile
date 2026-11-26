# Build context is the repo root so the shared workspace package is available.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY client/package.json client/
RUN npm ci --omit=dev --workspace server --ignore-scripts

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app ./
COPY shared ./shared
COPY server ./server
WORKDIR /app/server
USER node
EXPOSE 4000
CMD ["node", "src/server.js"]
