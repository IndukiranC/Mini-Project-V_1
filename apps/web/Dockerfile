FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
COPY apps/web/package.json ./apps/web/
COPY packages/i18n ./packages/i18n

RUN npm install

COPY apps/web ./apps/web

WORKDIR /app/apps/web
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/apps/web/.next ./.next
COPY --from=builder /app/apps/web/public ./public
COPY --from=builder /app/apps/web/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
CMD ["npm", "start"]
