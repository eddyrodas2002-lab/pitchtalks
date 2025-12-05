# Prisma Setup Instructions

## Step 1: Get Your Database Connection String

1. Go to your Supabase project dashboard
2. Click on "Settings" (gear icon) → "Database"
3. Scroll down to "Connection string" section
4. **Important:** Select "Session mode" (not "Transaction mode") - this uses the Session Pooler which is IPv4 compatible
5. Copy the "URI" connection string
6. Replace `[YOUR-PASSWORD]` with your actual database password

**Session Pooler Format (Recommended - IPv4 compatible):**
```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true
```

**Direct Connection Format (IPv6 only - may not work on all networks):**
```
postgresql://postgres:[PASSWORD]@[PROJECT-REF].supabase.co:5432/postgres
```

**Note:** If you see "Not IPv4 compatible" error, use the Session Pooler connection string (port 6543) instead of the direct connection (port 5432).

## Step 2: Create .env File

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
```

**Or if using the simpler format:**
```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"
```

**Important:** Never commit `.env` to git (it's already in `.gitignore`)

## Step 3: Generate Prisma Client

```bash
docker-compose run --rm web pnpm db:generate
```

## Step 4: Push Schema to Database

This will create all tables in your Supabase database:

```bash
docker-compose run --rm web pnpm db:push
```

## Step 5: Seed the Database

This will add companies, products, and verification standards:

```bash
docker-compose run --rm web pnpm db:seed
```

## Step 6: Verify (Optional)

Open Prisma Studio to view your data:

```bash
docker-compose run --rm web pnpm db:studio
```

Then open http://localhost:5555 in your browser

## Available Commands

- `pnpm db:generate` - Generate Prisma Client
- `pnpm db:push` - Push schema changes to database (no migration files)
- `pnpm db:migrate` - Create migration files (for production)
- `pnpm db:seed` - Run seed script to populate database
- `pnpm db:studio` - Open Prisma Studio (database GUI)

## What Gets Seeded

- **Categories**: Electronics, Hardware, Software, Aerospace, Unmanned Systems, Defense, Communications
- **Verification Standards**: Blue UAS, ITAR Compliant, DFARS Compliant
- **Companies**: Skydio, Parrot, Lockheed Martin, Boeing, Northrop Grumman, Teal Drones
- **Products**: 
  - Blue UAS drones (Skydio X2D, Parrot Anafi USA, Teal Golden Eagle)
  - Aerospace products (F-35, F-15EX, B-21 Raider)
- **Guidelines**: Trust information, verification standards, how we verify

## Next Steps

After seeding, you can:
1. Query products using Prisma in your API routes
2. Display products on your website
3. Add more products through the admin panel (to be built)

