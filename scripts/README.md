# Data Collection Scripts

Scripts for collecting product data from public sources.

## Legal Note ⚖️

These scripts collect **publicly available information**:
- Government data (Blue UAS list) - 100% legal
- Public product pages - Legal with attribution
- Always link back to original sources
- Add value through verification

## Available Scripts

### 1. Blue UAS Collector
Collects products from the official Blue UAS approved list.

```bash
# Via Docker
docker-compose run --rm web pnpm collect:blue-uas

# Or directly (if you have pnpm installed)
pnpm collect:blue-uas
```

**What it does:**
- Imports products from Blue UAS official list
- Creates companies if they don't exist
- Marks products as verified (Blue UAS approved)
- Links to company websites

**Setup:**
1. Find the official Blue UAS list source (government website)
2. Update `BLUE_UAS_PRODUCTS` array in `collect-blue-uas.ts` with actual data
3. Run the script

### 2. Public Product Collector
Collects product information from public company websites.

```bash
# Via Docker
docker-compose run --rm web pnpm collect:public

# Or directly
pnpm collect:public
```

**What it does:**
- Scrapes public product pages (with rate limiting)
- Imports product data
- Marks as "pending" for manual verification
- Links back to original source

**Setup:**
1. Implement actual scraping logic in `collectFromPublicSource()`
2. Add list of URLs to collect from
3. Run the script

## Best Practices

1. **Rate Limiting**: Always wait 1-2 seconds between requests
2. **Respect robots.txt**: Check before scraping
3. **Attribution**: Always link back to original source
4. **Manual Review**: Mark collected products as "pending" for verification
5. **Error Handling**: Log errors but continue processing

## Data Sources

### Government/Public Sources (100% Legal)
- ✅ Blue UAS Official List
- ✅ ITAR Registration Database
- ✅ DFARS Compliance Lists
- ✅ Government Contract Databases

### Company Websites (Legal with Attribution)
- ✅ Public product pages
- ✅ Press releases
- ✅ Public specifications
- ✅ Official certifications

## Example Usage

```typescript
// Collect Blue UAS products
import { collectBlueUAS } from './collect-blue-uas';
await collectBlueUAS();

// Import specific product
import { importPublicProduct } from './collect-public-products';
await importPublicProduct({
  companyName: 'Skydio',
  companyWebsite: 'https://www.skydio.com',
  productName: 'X2D',
  productUrl: 'https://www.skydio.com/skydio-x2d',
  description: 'Autonomous drone...',
  category: 'Unmanned Systems',
  verificationStandards: ['blue-uas']
});
```

## Next Steps

1. Find official Blue UAS list source
2. Update collection scripts with actual data sources
3. Implement scraping logic (if needed)
4. Run collection scripts
5. Manually verify collected products
6. Publish verified products

