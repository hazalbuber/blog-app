FROM oven/bun:1.4.5 AS base
WORKDIR /app

FROM base AS deps
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM deps AS dev
ENV NODE_ENV=development
COPY . .
EXPOSE 4000

CMD ["sh", "-c", "bun run generate && bun run dev"]

FROM deps AS prod
ENV NODE_ENV=production
COPY . .

RUN bun run generate

RUN mkdir -p /app/uploads
EXPOSE 4000
CMD ["bun", "run", "start"]
