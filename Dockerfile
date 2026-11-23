FROM node:22-slim
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
COPY apps/mobile/package.json apps/mobile/
COPY apps/web/package.json apps/web/
COPY packages/config/package.json packages/config/
COPY packages/core/package.json packages/core/
COPY packages/ui/package.json packages/ui/
RUN npm ci

COPY server/package.json server/package-lock.json server/
RUN npm ci --prefix server --legacy-peer-deps

COPY . .

ENV NODE_ENV=production

EXPOSE 8080
CMD ["npx", "tsx", "server/index.ts"]