# Build dependencies and compile the frontend, NestJS backend, and server entry point.
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

COPY backend ./backend
COPY frontend ./frontend
#COPY public ./public
COPY server.ts tsconfig.json vite.config.ts ./
RUN npm run build \
    && npx esbuild server.ts --bundle --platform=node --format=esm --packages=external --outfile=build/server.js

# Install only production dependencies in a clean layer.
FROM node:22-alpine AS production-dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --legacy-peer-deps && npm cache clean --force

# Minimal runtime image with non-root execution.
FROM node:22-alpine AS runtime
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app

COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build/server.js ./server.js
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/backend/dist ./backend/dist
RUN mkdir -p /app/backend/data && chown -R node:node /app/backend/data

USER node
EXPOSE 3000
CMD ["node", "server.js"]
