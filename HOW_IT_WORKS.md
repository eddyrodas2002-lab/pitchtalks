# How the AI Agent Works

## Two Separate Steps

### Step 1: Run the Agent (Analyze & Save)
**This is a one-time action** - you run it to analyze a product and save it to the database.

**Option A: Command Line**
```bash
docker-compose run --rm web pnpm agent:analyze https://www.skydio.com/skydio-x2d
```
- Agent scrapes the website
- AI analyzes the product
- Saves to database
- Done!

**Option B: API POST (if you want to trigger from code)**
```bash
POST /api/agents/analyze
{
  "url": "https://www.skydio.com/skydio-x2d"
}
```
- Same thing, but via API

### Step 2: View on Website (Just Display)
**This is automatic** - the website just reads from the database and displays it.

1. Go to: `http://localhost:3000/products`
2. Click "View Report"
3. See the report!

**No POST needed!** The website just reads what's already in the database.

## The Flow

```
┌─────────────────┐
│  Run Agent      │  ← You do this once (command line or API)
│  (Analyze)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Database       │  ← Agent saves report here
│  (Stored)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Website        │  ← Website just reads and displays
│  (Display)       │     No POST needed!
└─────────────────┘
```

## Summary

- **To analyze a product**: Run the agent (command line or API POST)
- **To view a report**: Just visit the website - it reads from database automatically
- **No POST needed to view** - the website is just displaying what's already saved

## Example Workflow

1. **Analyze a product:**
   ```bash
   docker-compose run --rm web pnpm agent:analyze https://example.com/product
   ```

2. **View on website:**
   - Go to `http://localhost:3000/products`
   - Click "View Report"
   - Done! No POST needed.

The website is **read-only** for viewing - it just displays what the agent already saved to the database.

