# AI Agent Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
docker-compose run --rm web pnpm install
```

This installs:
- `@google/generative-ai` - For AI analysis (FREE!)
- `playwright` - For web scraping

### 2. Get FREE Google Gemini API Key

1. Go to https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key
5. Add to your `.env` file:

```env
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-pro  # Default (free tier)
```

**🎉 FREE!** No credit card required!

### 3. Test the Agent

```bash
# Analyze a product
docker-compose run --rm web pnpm agent:analyze https://www.skydio.com/skydio-x2d
```

## Architecture

**Integrated in same project** - No separate app needed!

```
src/agents/
├── product-agent.ts    # Main orchestrator
├── web-scraper.ts      # Web scraping
├── report-writer.ts     # AI report generation
└── types.ts            # TypeScript types
```

## How It Works

1. **You provide a product URL**
2. **Agent scrapes the website** (Playwright)
3. **AI analyzes the data** (OpenAI GPT-4)
4. **Generates comprehensive report**
5. **Saves to database** (optional)

## Usage Examples

### Command Line

```bash
docker-compose run --rm web pnpm agent:analyze <url>
```

### API Endpoint

```bash
POST /api/agents/analyze
{
  "url": "https://example.com/product",
  "config": {
    "model": "gpt-4"
  }
}
```

### Programmatic

```typescript
import { ProductAgent } from '@/agents/product-agent';

const agent = new ProductAgent({
  openaiApiKey: process.env.OPENAI_API_KEY!,
});

const report = await agent.analyzeProduct('https://...');
```

## Cost

- **Google Gemini**: **FREE** for reasonable usage! 🎉
- Free tier: 60 requests per minute
- No credit card required

## What It Does

✅ Scrapes product pages  
✅ Extracts product information  
✅ Uses AI to analyze and write reports  
✅ Identifies verification standards  
✅ Saves to database  
✅ Returns comprehensive report  

## Next Steps

1. Add your OpenAI API key
2. Test with a product URL
3. Review the generated reports
4. Manually verify before publishing

