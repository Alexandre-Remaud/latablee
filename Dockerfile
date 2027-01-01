FROM node:24-trixie-slim AS build
ENV CYPRESS_INSTALL_BINARY=0
RUN npm install -g pnpm@10
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN pnpm install --frozen-lockfile
COPY . .
RUN VITE_API_URL=/api pnpm build
RUN pnpm --filter backend deploy --prod --legacy /backend

FROM node:24-trixie-slim
ENV NODE_ENV=production PORT=5000 FRONTEND_DIR=/app/frontend TZ=Europe/Paris
COPY --from=build /backend/node_modules /app/backend/node_modules
COPY --from=build /backend/package.json /app/backend/
COPY --from=build /app/backend/dist /app/backend/dist
COPY --from=build /app/frontend/dist /app/frontend
# The photos go to the `uploads` folder of the working directory
RUN mkdir /data && chown node:node /data
WORKDIR /data
USER node
# Given by /api/health, to know which version is live
ARG VERSION=dev
ENV APP_VERSION=$VERSION
EXPOSE 5000
CMD ["node", "/app/backend/dist/main.js"]
