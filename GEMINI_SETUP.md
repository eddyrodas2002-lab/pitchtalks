# Google Gemini Setup (FREE!)

## Quick Start

### 1. Get Your FREE API Key

1. Go to: **https://makersuite.google.com/app/apikey**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy your API key

**That's it! No credit card needed!** 🎉

### 2. Add to .env

```env
GEMINI_API_KEY=your-api-key-here
GEMINI_MODEL=gemini-pro
```

### 3. Test It

```bash
docker-compose run --rm web pnpm agent:analyze https://www.skydio.com/skydio-x2d
```

## Free Tier Limits

- **60 requests per minute** (plenty for most use cases)
- **No daily limit** mentioned
- **No credit card required**
- **High quality** - Gemini Pro is excellent!

## Why Gemini?

✅ **FREE** - No cost to get started  
✅ **High Quality** - Excellent analysis  
✅ **Easy Setup** - Just need Google account  
✅ **No Credit Card** - Truly free  
✅ **Good Rate Limits** - 60/min is plenty  

## Models Available

- **gemini-pro** - Best for text analysis (default, free)
- **gemini-pro-vision** - Can analyze images too

## Troubleshooting

**"API key not found"**
- Make sure you added `GEMINI_API_KEY` to `.env`
- Restart your Docker container

**"Quota exceeded"**
- You hit the 60 requests/minute limit
- Wait a minute and try again
- Or implement rate limiting in your code

**"Invalid API key"**
- Double-check you copied the full key
- Make sure there are no extra spaces

## Next Steps

1. Get your API key
2. Add to `.env`
3. Start analyzing products!
4. Enjoy free AI analysis! 🚀

