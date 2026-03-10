# Prisma Setup

## 1) Install dependencies

```bash
npm install
```

## 2) Create env file

Copy `.env.example` to `.env` and set your real `DATABASE_URL`.

Example:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fast_crew_backend?schema=public"
```

## 3) Generate Prisma Client

```bash
npm run prisma:generate
```

## 4) Create first migration

```bash
npm run prisma:migrate:dev -- --name init
```

## 5) Optional DB browser

```bash
npm run prisma:studio
```

## Notes

- Prisma schema: `prisma/schema.prisma`
- NestJS Prisma service: `src/infrastructure/persistence/prisma/prisma.service.ts`
- Prisma module: `src/infrastructure/persistence/prisma/prisma.module.ts`
