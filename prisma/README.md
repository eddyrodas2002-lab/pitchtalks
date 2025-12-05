# Prisma Database Files

This directory contains all Prisma-related files for database management.

## Files

- `schema.prisma` - Database schema definition
- `seed.ts` - Database seeding script (populates initial data)
- `migrations/` - Database migration files (created when running `prisma migrate`)

## Usage

### Generate Prisma Client
```bash
pnpm db:generate
```

### Push Schema to Database
```bash
pnpm db:push
```

### Create Migration
```bash
pnpm db:migrate
```

### Seed Database
```bash
pnpm db:seed
```

### Open Prisma Studio
```bash
pnpm db:studio
```

## Schema Overview

- **Categories** - Product categories (Electronics, Aerospace, etc.)
- **Companies** - Manufacturer information
- **Products** - Product listings with verification
- **VerificationStandards** - Standards like Blue UAS, ITAR, DFARS
- **Guidelines** - Public guidelines content

## Connection

Database connection is configured via `DATABASE_URL` in `.env` file.

See `PRISMA_SETUP.md` in the root directory for detailed setup instructions.


