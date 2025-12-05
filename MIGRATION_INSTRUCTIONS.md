# How to Create Database Tables

The connection pooler doesn't support schema changes. You need to use the **direct connection** to create tables.

## Option 1: Run SQL Directly in Supabase (Easiest)

1. Go to your Supabase Dashboard
2. Click "SQL Editor" in the left sidebar
3. Copy the contents of `database-schema.sql`
4. Paste and click "Run"
5. Tables will be created immediately

## Option 2: Use Direct Connection for Migration

1. In your `.env` file, temporarily change `DATABASE_URL` to the **direct connection** (port 5432)
   - Get it from: Supabase Dashboard → Settings → Database → Connection string → Direct connection
   
2. Run the migration:
   ```bash
   docker-compose run --rm web pnpm db:migrate --name init
   ```

3. Switch `DATABASE_URL` back to the **pooler connection** (port 6543)

4. Restart the container:
   ```bash
   docker-compose restart web
   ```

## Option 3: Use Prisma db push with Direct Connection

1. Temporarily use direct connection in `.env`
2. Run: `docker-compose run --rm web pnpm db:push`
3. Switch back to pooler
4. Restart container

## After Tables Are Created

Run the seed to populate data:
```bash
docker-compose run --rm web pnpm db:seed
```


