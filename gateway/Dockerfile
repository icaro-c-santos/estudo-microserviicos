FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json yarn.lock* package-lock.json* ./
RUN npm ci || yarn install --frozen-lockfile

COPY . .
RUN npm run build || yarn build

FROM node:20-alpine AS production

WORKDIR /app

COPY package.json yarn.lock* package-lock.json* ./
RUN npm ci --only=production || yarn install --frozen-lockfile --production

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]


