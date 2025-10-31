# 🚀 Quick Setup Guide

Follow these steps to get your Cosmic Growth Platform running locally!

## Prerequisites Checklist

- [ ] Node.js 18+ installed ([download here](https://nodejs.org))
- [ ] Supabase account ([sign up free](https://supabase.com))
- [ ] OpenAI API key ([get one here](https://platform.openai.com))
- [ ] Mapbox account ([sign up free](https://mapbox.com))
- [ ] Stripe account optional for payments ([sign up](https://stripe.com))

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor
3. Copy and paste the entire content of `supabase/schema.sql`
4. Click "Run" to create all tables
5. Go to Project Settings > API to get your keys

### 3. Configure Environment Variables

1. Copy the example file:
```bash
cp .env.example .env
```

2. Fill in your `.env` file:

```env
# Supabase (from Project Settings > API)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# OpenAI (from platform.openai.com)
OPENAI_API_KEY=sk-...

# Mapbox (from mapbox.com/account)
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1...

# Optional: Stripe (for payments)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## 🎉 You're Ready!

1. **Sign up** for a new account
2. **Create your Soul Blueprint** by entering birth data
3. **Explore** the dashboard

## Common Issues & Solutions

### "Supabase connection failed"
- ✅ Check your URL and keys in `.env`
- ✅ Make sure you ran the SQL schema
- ✅ Verify your project is active in Supabase dashboard

### "OpenAI API error"
- ✅ Check your API key
- ✅ Add credits to your OpenAI account
- ✅ Verify you're using a valid key (starts with `sk-`)

### "Location not found"
- ✅ Check Mapbox token is correct
- ✅ Try a different location format (e.g., "New York, USA")

## What's Next?

### Customize Your Platform

1. **Update branding**: Edit colors in `tailwind.config.ts`
2. **Modify UI**: Update components in `app/` and `components/`
3. **Add features**: Create new pages and API routes

### Deploy to Production

1. Push code to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy! 🚀

### Get AI Help

Use AI tools to help you:
- "Add a feature to export blueprint as PDF"
- "Create a settings page for users"
- "Implement email notifications"

---

Need help? The AI (that's me!) is here to assist! Just ask questions or request features.
