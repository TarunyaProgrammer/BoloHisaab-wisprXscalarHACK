FROM node:20-alpine
RUN apk add --no-cache openssl
WORKDIR /app

COPY packages/shared ./packages/shared
COPY apps/api/package.json ./apps/api/package.json

WORKDIR /app/apps/api
RUN npm install

COPY apps/api ./

RUN npx prisma generate
RUN mkdir -p /app/apps/api/uploads/invoices

EXPOSE 3001

CMD ["sh", "-c", "npx prisma db push --skip-generate --accept-data-loss && npx tsx prisma/seed.ts && npx tsx src/index.ts"]
