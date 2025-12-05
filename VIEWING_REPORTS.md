# How to View AI Agent Reports

## Where Reports Are Stored

AI agent reports are saved to your database in the `verificationNotes` field of the `products` table.

## How to View Reports

### Option 1: On Your Website (Easiest!) ✅

**I just created a product detail page for you!**

1. Go to your products page: `http://localhost:3000/products`
2. Click **"View Report"** on any product
3. You'll see the full AI-generated report!

The report shows:
- ✅ Product name and company
- ✅ Key features
- ✅ Use cases
- ✅ **Full AI Analysis Report** (the complete report from Gemini)
- ✅ Verification standards
- ✅ Certifications

**URL Format:** `/products/[product-slug]`

### Option 2: Command Line (When Running Agent)

When you run the agent script, it prints the report to the console:

```bash
docker-compose run --rm web pnpm agent:analyze https://example.com/product
```

You'll see:
```
✅ Analysis Complete!

📊 Report Summary:
──────────────────────────────────────────────────
Product: Skydio X2D
Company: Skydio

Summary: [AI-generated summary]

Key Highlights:
  1. Feature 1
  2. Feature 2
  ...

Full Report:
[Complete AI report here]
```

### Option 3: API Endpoint

```bash
POST /api/agents/analyze
{
  "url": "https://example.com/product"
}
```

Returns JSON with the full report.

### Option 4: Database (Prisma Studio)

```bash
docker-compose run --rm web pnpm db:studio
```

Then:
1. Open http://localhost:5555
2. Click on "products" table
3. Find your product
4. Look at the `verification_notes` column - that's the AI report!

### Option 5: Direct Database Query

The report is stored in:
- Table: `products`
- Column: `verification_notes`
- Also in: `description` (summary)
- Also in: `key_features` (extracted highlights)
- Also in: `use_cases` (extracted use cases)

## What Gets Saved

When the agent analyzes a product, it saves:

1. **Full Report** → `verification_notes` field
2. **Summary** → `description` field
3. **Key Highlights** → `key_features` array
4. **Use Cases** → `use_cases` array
5. **Verification Standards** → `verification_standards` array

## Viewing on Website

**I created a product detail page at:**
- `/products/[slug]` - Shows full product with AI report

**To access:**
1. Go to `/products` (products list)
2. Click "View Report" on any product
3. See the full AI analysis!

## Example URLs

- Products list: `http://localhost:3000/products`
- Product detail: `http://localhost:3000/products/skydio-x2d`
- API endpoint: `http://localhost:3000/api/agents/analyze`

