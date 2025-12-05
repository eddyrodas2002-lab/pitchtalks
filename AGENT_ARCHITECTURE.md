# AI Agent Architecture

## Recommended Structure: Integrated (Same Project)

**Why integrated:**
- ✅ Share database connection (Prisma)
- ✅ Share types and interfaces
- ✅ Easier to deploy
- ✅ Can expose as API endpoints
- ✅ Single codebase to maintain

## Folder Structure

```
american-made/
├── src/
│   ├── agents/              # AI Agent code
│   │   ├── product-agent.ts # Main agent
│   │   ├── web-scraper.ts  # Web scraping utilities
│   │   ├── report-writer.ts # AI report generation
│   │   └── types.ts        # Agent-specific types
│   ├── api/                # Existing API
│   └── app/                # Next.js app
├── scripts/                # Collection scripts
└── agents/                 # Standalone agent scripts (optional)
```

## Agent Capabilities

1. **Web Scraping**
   - Visit product pages
   - Extract structured data
   - Handle dynamic content (Playwright)

2. **AI Analysis**
   - Analyze product information
   - Generate comprehensive reports
   - Extract key features, use cases, certifications

3. **Data Storage**
   - Save to database via Prisma
   - Create products, companies
   - Link verification standards

4. **Report Generation**
   - Write detailed product reports
   - Summarize key information
   - Format for display

## Technology Stack

- **AI**: OpenAI API (GPT-4) or Anthropic Claude
- **Web Scraping**: Playwright or Puppeteer
- **Database**: Prisma (already set up)
- **Language**: TypeScript

## Workflow

1. Agent receives product URL
2. Scrapes website for product information
3. Uses AI to analyze and extract structured data
4. Generates comprehensive report
5. Saves to database
6. Returns report for review

