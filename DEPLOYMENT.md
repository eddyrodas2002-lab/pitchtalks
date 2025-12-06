# Deployment Guide for Socket.io Game Server

## The Problem

Vercel is a **serverless platform** that doesn't support persistent WebSocket connections. Your `server.js` file with Socket.io won't work on Vercel because:

- Vercel only runs serverless functions (API routes)
- Socket.io requires a persistent Node.js server
- WebSockets need a long-lived connection

## 💰 Free Options Available!

**See `REALTIME_OPTIONS.md` for a full comparison of free real-time services!**

**Quick summary:**
- ✅ **Supabase Realtime**: 2M messages/month FREE (you already use Supabase!) ⭐ BEST OPTION
- ✅ **Railway**: $5 credit/month FREE (500 hours)
- ✅ **Render**: Free forever (but spins down after inactivity)
- ✅ **Pusher**: 200K messages/day FREE
- ✅ **Ably**: 3M messages/month FREE

**🎯 Recommendation:** Since you already use Supabase for your database, **Supabase Realtime is the easiest and cheapest option!** 
- No new service to set up
- Works perfectly with Vercel
- 2M messages/month is more than enough for your game
- See `REALTIME_OPTIONS.md` for details

**If you want to keep Socket.io:** Use Railway (free tier) or Render (free but spins down).

## Solution: Separate Socket.io Server

If you want to keep using Socket.io, deploy your Socket.io server separately on a platform that supports persistent connections, then point your Vercel app to it.

Deploy your Socket.io server separately on a platform that supports persistent connections, then point your Vercel app to it.

### Option 1: Railway (Recommended - FREE Tier Available!)

1. **Create a Railway account**: https://railway.app (FREE - $5 credit/month)
2. **Create a new project** and connect your GitHub repo
3. **Add a new service** and select "Empty Service"
4. **Set the start command**: `node socket-server.js`
5. **Set environment variables**:
   - `PORT=3001` (Railway will auto-assign, but set a default)
   - `CORS_ORIGIN=https://your-vercel-app.vercel.app` (your Vercel URL)
6. **Deploy!** Railway will give you a URL like `https://your-app.up.railway.app`
7. **Update your Vercel environment variable**:
   - `NEXT_PUBLIC_SOCKET_URL=https://your-app.up.railway.app`

**Cost:** FREE! Railway gives you $5 credit/month, which is enough for ~500 hours of a small Socket.io server (20+ days of 24/7 uptime).

### Option 2: Render (FREE Forever, But Spins Down)

1. **Create a Render account**: https://render.com (FREE forever)
2. **Create a new Web Service**
3. **Connect your GitHub repo**
4. **Settings**:
   - **Build Command**: (leave empty or `npm install`)
   - **Start Command**: `node socket-server.js`
   - **Environment**: Node
5. **Add environment variables**:
   - `CORS_ORIGIN=https://your-vercel-app.vercel.app`
6. **Deploy!** Render will give you a URL
7. **Update your Vercel environment variable**:
   - `NEXT_PUBLIC_SOCKET_URL=https://your-app.onrender.com`

**Cost:** FREE forever! But note: Render spins down after 15 minutes of inactivity, so the first connection after inactivity takes 30-60 seconds to wake up. Not ideal for real-time games.

### Option 3: Fly.io

1. **Install Fly CLI**: `npm install -g @fly/cli`
2. **Login**: `fly auth login`
3. **Create app**: `fly launch` (in your project directory)
4. **Create `fly.toml`**:
```toml
app = "your-app-name"
primary_region = "iad"

[build]

[http_service]
  internal_port = 3001
  force_https = true
  auto_stop_machines = false
  auto_start_machines = true
  min_machines_running = 1

[[services]]
  protocol = "tcp"
  internal_port = 3001
```

5. **Deploy**: `fly deploy`
6. **Set secrets**: `fly secrets set CORS_ORIGIN=https://your-vercel-app.vercel.app`
7. **Update Vercel**: `NEXT_PUBLIC_SOCKET_URL=https://your-app.fly.dev`

## Update Your Vercel App

1. Go to your Vercel project settings
2. Add environment variable:
   - **Key**: `NEXT_PUBLIC_SOCKET_URL`
   - **Value**: Your Socket.io server URL (from Railway/Render/Fly.io)
3. Redeploy your Vercel app

## Local Development

For local development, your `socketClient.ts` will automatically use `window.location.origin` if `NEXT_PUBLIC_SOCKET_URL` is not set, which will work with your local `server.js`.

## Testing

1. Start your local Socket.io server: `node socket-server.js`
2. Set `NEXT_PUBLIC_SOCKET_URL=http://localhost:3001` in your `.env.local`
3. Start your Next.js app: `npm run dev`
4. Test the connection!

## Production Checklist

- [ ] Socket.io server deployed on Railway/Render/Fly.io
- [ ] `CORS_ORIGIN` set to your Vercel URL
- [ ] `NEXT_PUBLIC_SOCKET_URL` set in Vercel environment variables
- [ ] Test connection in production
- [ ] Monitor Socket.io server logs

