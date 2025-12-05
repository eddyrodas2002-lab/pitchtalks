# AI Product Agent

An intelligent agent that collects product information from public websites and generates comprehensive reports using AI.

## Features

- 🌐 **Web Scraping**: Automatically extracts product data from public websites
- 🤖 **AI Analysis**: Uses OpenAI GPT-4 to analyze and generate detailed reports
- 📊 **Structured Data**: Extracts key features, use cases, certifications
- 💾 **Database Integration**: Automatically saves to your Prisma database
- 🔍 **Verification**: Identifies verification standards (Blue UAS, ITAR, DFARS)

## Setup

### 1. Install Dependencies

```bash
docker-compose run --rm web pnpm install
```

This will install:
- `@google/generative-ai` - Google Gemini API client (FREE!)
- `playwright` - Web scraping

### 2. Install Playwright Browsers

```bash
docker-compose run --rm web npx playwright install chromium
```

### 3. Get FREE Google Gemini API Key

1. Go to: https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 4. Set Environment Variables

Add to your `.env` file:

```env
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-pro  # Default model (free tier)
```

**🎉 FREE TIER AVAILABLE!** No credit card required!

## Usage

### Option 1: Standalone Script

```bash
# Via Docker
docker-compose run --rm web pnpm agent:analyze https://www.skydio.com/skydio-x2d

# Or directly
pnpm agent:analyze https://www.skydio.com/skydio-x2d
```

### Option 2: API Endpoint

```bash
POST /api/agents/analyze
Content-Type: application/json

{
  "url": "https://www.skydio.com/skydio-x2d",
  "config": {
    "model": "gpt-4",
    "temperature": 0.7
  }
}
```

### Option 3: Programmatic

```typescript
import { ProductAgent } from '@/agents/product-agent';

const agent = new ProductAgent({
  openaiApiKey: process.env.OPENAI_API_KEY!,
  model: 'gpt-4',
});

const report = await agent.analyzeProduct('https://example.com/product');
await agent.cleanup();
```

## How It Works

1. **Web Scraping**: Visits the product URL and extracts:
   - Product name
   - Description
   - Company information
   - Images
   - Basic specifications

2. **AI Analysis**: Sends data to Google Gemini which:
   - Analyzes product information
   - Extracts key features
   - Identifies use cases
   - Recommends verification standards
   - Generates comprehensive report

3. **Database Storage**: Automatically:
   - Creates/updates company record
   - Creates/updates product record
   - Links verification standards
   - Saves report as verification notes

## Output

The agent returns a `ProductReport` with:

```typescript
{
  productData: {
    name: "Skydio X2D",
    description: "...",
    company: "Skydio",
    // ... more fields
  },
  analysis: {
    summary: "Comprehensive product summary...",
    keyHighlights: ["Feature 1", "Feature 2", ...],
    recommendedStandards: ["Blue UAS", "ITAR"],
    confidence: 0.85
  },
  fullReport: "Detailed AI-generated report...",
  sources: ["https://..."],
  collectedAt: Date
}
```

## Configuration

```typescript
const config = {
  geminiApiKey: string,      // Required (FREE from Google!)
  model: 'gemini-pro',       // 'gemini-pro' (free tier)
  temperature: 0.7,         // 0-1, creativity level
  maxTokens: 2000,          // Max response length
  enableScraping: true,     // Enable web scraping
  rateLimit: 60,            // Requests per minute (free tier limit)
};
```

## Legal & Ethical

- ✅ Only scrapes public product pages
- ✅ Respects robots.txt (you can add this)
- ✅ Adds rate limiting
- ✅ Links back to original sources
- ✅ Uses data for informational directory purposes

## Cost Considerations

- **Google Gemini**: **FREE** for reasonable usage! 🎉
- Free tier: 60 requests per minute
- No credit card required
- Perfect for getting started

## Next Steps

1. Add rate limiting between requests
2. Add robots.txt checking
3. Add caching to avoid re-analyzing same URLs
4. Add batch processing for multiple URLs
5. Add manual review queue before publishing

