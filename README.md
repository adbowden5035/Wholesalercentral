# 🌟 Cosmic Growth Platform

A comprehensive personal growth and spiritual guidance platform that combines Astrology, Human Design, and Gene Keys to provide personalized insights and AI-powered guidance.

## ✨ Features

### 🎯 Soul Blueprint Codex
- Personalized spiritual blueprints using birth data
- Combines **Astrology** (Sun/Moon/Rising signs)
- **Human Design** (Type/Strategy/Authority)
- **Gene Keys** interpretations
- Sacred Manifesto, Pillars of Power, Growth Practices, and Affirmations

### 🌙 Daily Cosmic Insights
- Personalized daily guidance based on your cosmic profile
- Theme, guidance, energy focus, and affirmations
- Challenges and opportunities
- Automatically generated and cached using OpenAI

### 💬 AI Cosmic Chat Assistant
- Conversational AI that knows your complete cosmic profile
- Personalized spiritual guidance and coaching
- Context-aware based on your astrological and Human Design data

### 📓 Journaling System
- Consciousness-level tracking
- Dream journaling with lucidity levels
- Mood scoring and sleep quality tracking
- AI-generated insights and integration opportunities
- Framework alignment (Hold the Gold, Trust Your Process, Do the Work, Greatness Check-In)

### 💳 Payment & Access
- Stripe integration for blueprint purchases
- Promo code system
- Order management

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage + RLS)
- **AI**: OpenAI API (GPT-4 for chat and content generation)
- **Payments**: Stripe
- **Maps**: Mapbox (location and timezone handling)
- **Hosting**: Vercel (frontend) + Supabase (backend)

## 🚀 Getting Started

### Prerequisites

Before you begin, make sure you have:
- Node.js 18+ installed
- A Supabase account (free tier works!)
- An OpenAI API key
- A Stripe account (test mode is fine)
- A Mapbox account

### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd Wholesalercentral
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Supabase

1. **Create a new Supabase project** at [supabase.com](https://supabase.com)

2. **Run the database schema**:
   - Go to the SQL Editor in your Supabase dashboard
   - Copy the contents of `supabase/schema.sql`
   - Paste and run it in the SQL Editor

3. **Get your Supabase credentials**:
   - Go to Project Settings > API
   - Copy your project URL
   - Copy your `anon` public key
   - Copy your `service_role` key (keep this secret!)

### Step 4: Set Up OpenAI

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an API key
3. Add credits to your account (recommended: $10-20 to start)

### Step 5: Set Up Stripe

1. Go to [stripe.com](https://stripe.com) and create an account
2. Get your API keys from the Developers section
3. Note: Use test mode keys for development

### Step 6: Set Up Mapbox

1. Go to [mapbox.com](https://mapbox.com) and create an account
2. Get your access token from your account dashboard

### Step 7: Configure Environment Variables

1. Copy the example env file:
```bash
cp .env.example .env
```

2. Fill in your `.env` file with the credentials from above:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-key-here

# Stripe Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-key-here
STRIPE_SECRET_KEY=sk_test_your-key-here
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Mapbox Configuration
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your-mapbox-token-here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 8: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## 📁 Project Structure

```
Wholesalercentral/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # User dashboard
│   ├── blueprint/         # Soul blueprint pages
│   ├── insights/          # Daily insights
│   ├── journal/           # Journaling system
│   ├── chat/              # AI chat assistant
│   └── api/               # API routes
├── components/            # Reusable React components
├── lib/                   # Utility functions and configs
│   ├── supabase/         # Supabase client configs
│   ├── openai/           # OpenAI integration
│   ├── stripe/           # Stripe integration
│   └── astrology/        # Astrology calculations
├── types/                # TypeScript type definitions
├── supabase/             # Database schema and migrations
└── public/               # Static assets
```

## 🎨 Key Features Explained

### Soul Blueprint Generation

The platform uses your birth date, time, and location to calculate:
- **Astrological chart** (Sun, Moon, Rising signs)
- **Human Design chart** (Type, Strategy, Authority, Profile)
- **Gene Keys profile** (Life Purpose, Evolution, Radiance)

Then, OpenAI generates personalized content including:
- Sacred Manifesto (your unique life purpose)
- Pillars of Power (core strengths)
- Growth Practices (recommended practices)
- Daily Affirmations

### Daily Insights

Every day, the system generates personalized insights based on:
- Current astrological transits
- Your personal cosmic profile
- Current moon phase
- Planetary positions

### AI Chat Assistant

The chat assistant has full context of:
- Your complete soul blueprint
- Your recent journal entries
- Your daily insights history
- Framework alignment data

This allows for deeply personalized spiritual guidance.

## 🔐 Security

This app uses Supabase Row Level Security (RLS) to ensure:
- Users can only access their own data
- Authentication is required for all sensitive operations
- API keys are never exposed to the client

## 📊 Database Schema

Key tables:
- `users` - User profiles
- `soul_blueprints` - Generated blueprints
- `daily_insights` - Daily cosmic guidance
- `journal_entries` - User journal entries
- `chat_messages` - AI chat history
- `orders` - Payment records
- `promo_codes` - Discount codes

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add all environment variables
5. Deploy!

Vercel will automatically:
- Build your Next.js app
- Set up SSL
- Provide a production URL
- Enable continuous deployment

## 💡 AI Usage Tips

### Working with Claude Code (Me!)

You can ask me to:
- "Add a new feature to the journal system"
- "Fix the authentication flow"
- "Create a new API endpoint for X"
- "Debug why the daily insights aren't generating"
- "Improve the UI for the blueprint page"

### Using Cursor

1. Download [Cursor](https://cursor.sh)
2. Open this project
3. Use Cmd+K (Mac) or Ctrl+K (Windows) to chat with AI
4. Ask it to explain code, write new features, or fix bugs

### Using v0.dev

1. Go to [v0.dev](https://v0.dev)
2. Describe a UI component you need
3. Copy the generated code into your `components/` folder

## 🎓 Learning Resources

### Understanding the Tech Stack

- **Next.js**: [nextjs.org/learn](https://nextjs.org/learn)
- **React**: [react.dev](https://react.dev)
- **Supabase**: [supabase.com/docs](https://supabase.com/docs)
- **TypeScript**: [typescriptlang.org/docs](https://typescriptlang.org/docs)
- **Tailwind CSS**: [tailwindcss.com/docs](https://tailwindcss.com/docs)

### Spiritual Systems

- **Astrology**: Basic sun, moon, rising sign calculations
- **Human Design**: [jovianarchive.com](https://jovianarchive.com)
- **Gene Keys**: [genekeys.com](https://genekeys.com)

## 🤝 Getting Help

### Common Issues

**"Supabase connection failed"**
- Check your environment variables
- Make sure your Supabase project is active
- Verify the URL and keys are correct

**"OpenAI API error"**
- Check your API key
- Make sure you have credits
- Verify your usage limits

**"Stripe webhook not working"**
- Use Stripe CLI for local testing
- Verify webhook secret
- Check endpoint URL

### Ask AI for Help!

You can literally ask me (Claude) or other AI tools:
- "Why isn't my authentication working?"
- "How do I add a new field to the database?"
- "Can you explain what this code does?"

## 📝 Next Steps

Now that you have the foundation set up, you can:

1. **Test the app locally** - Create an account and explore
2. **Customize the UI** - Update colors, fonts, layouts
3. **Add features** - Implement new spiritual frameworks
4. **Deploy to production** - Share with real users
5. **Iterate based on feedback** - Improve continuously

## 🌟 Vision

This platform is designed to help people:
- Discover their unique gifts and purpose
- Receive daily spiritual guidance
- Track their consciousness evolution
- Connect with their higher self

The goal is to create a tool that genuinely supports spiritual growth and self-actualization.

## 📄 License

MIT License - feel free to use this for your own projects!

---

Built with ❤️ and AI assistance
