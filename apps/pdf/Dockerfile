# Built from the repository root: docker build -f apps/pdf/Dockerfile .
FROM node:24-bookworm-slim AS build
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/core packages/core
COPY apps/pdf apps/pdf
RUN pnpm install --frozen-lockfile --filter @ats-resume/pdf-service...
RUN pnpm --filter @ats-resume/pdf-service... build
RUN pnpm --filter @ats-resume/pdf-service deploy --legacy --prod /app

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
  ca-certificates \
  fontconfig \
  fonts-liberation \
  libasound2 \
  libatk-bridge2.0-0 \
  libatk1.0-0 \
  libcups2 \
  libdbus-1-3 \
  libdrm2 \
  libgbm1 \
  libnss3 \
  libx11-6 \
  libx11-xcb1 \
  libxcb1 \
  libxcomposite1 \
  libxdamage1 \
  libxext6 \
  libxfixes3 \
  libxrandr2 \
  libxrender1 \
  libxshmfence1 \
  libxss1 \
  libxtst6 \
  && rm -rf /var/lib/apt/lists/*

# The resume asks for Arial. Without a match, Chromium prints in a monospaced font.
RUN fc-match Arial | grep -q "Liberation Sans"

WORKDIR /app
COPY --from=build /app ./

ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "dist/server.js"]
