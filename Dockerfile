FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci
RUN apt-get update -y \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY . .
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build?sslmode=disable" \
    DATABASE_URL_UNPOOLED="postgresql://build:build@localhost:5432/build?sslmode=disable" \
    npm run db:generate \
    && DATABASE_URL="postgresql://build:build@localhost:5432/build?sslmode=disable" \
    DATABASE_URL_UNPOOLED="postgresql://build:build@localhost:5432/build?sslmode=disable" \
    npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["sh", "-c", "npm run db:deploy && npm start"]
