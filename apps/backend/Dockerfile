FROM oven/bun:1.3.14

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile \
  && cd packages/db \
  && bun run generate

ENV NODE_ENV=production

WORKDIR /app/apps/backend

EXPOSE 10000

CMD ["bun", "run", "start"]
