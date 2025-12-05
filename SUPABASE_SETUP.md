# Supabase Setup Instructions

## Step 1: Create Tables

1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Copy and paste the contents of `database-schema.sql`
4. Click "Run" to execute
5. Verify tables were created in "Table Editor"

## Step 2: Set Up Storage (for PDFs/Documents)

1. Go to "Storage" in the left sidebar
2. Click "Create a new bucket"
3. Name: `product-specs`
4. Make it **Public** (so users can download specs)
5. Click "Create bucket"

## Step 3: Get Your API Keys

1. Go to "Project Settings" (gear icon)
2. Click "API" in the sidebar
3. Copy these values:
   - **Project URL** (you already have this)
   - **anon public** key (for frontend)
   - **service_role** key (keep secret - backend only)

## Step 4: Environment Variables

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

**Important:** 
- `.env.local` is already in `.gitignore` (won't be committed)
- Never commit your service_role key
- Only use anon key in frontend code

## Step 5: Row Level Security (RLS)

For now, we'll set up basic RLS policies:

1. Go to "Authentication" > "Policies"
2. For each table, we'll add policies:
   - **Products**: Public read, admin write
   - **Companies**: Public read, admin write
   - **Categories**: Public read
   - **Verification Standards**: Public read
   - **Guidelines**: Public read, admin write

We'll set this up after installing the Supabase client.

## Next Steps

After setting up the database:
1. Install Supabase client library
2. Create connection utilities
3. Build the frontend to display products
4. Create admin panel for adding/verifying products


