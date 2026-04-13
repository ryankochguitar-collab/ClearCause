# ClearClause — Complete Launch Package

## What's in this package

```
clearclause/
├── src/
│   ├── App.jsx          ← Main app (all 4 screens)
│   ├── main.jsx         ← React entry point
│   └── index.css        ← All styles
├── social-engine/
│   └── SocialEngine.jsx ← Script generator tool (your own use)
├── docs/
│   └── LAUNCH_PLAYBOOK.md
├── index.html
├── vite.config.js
└── package.json
```

---

## Step 1 — Run it locally

```bash
npm install
npm run dev
```
Open http://localhost:5173

---

## Step 2 — Add your API key (backend required)

The app calls the Anthropic API directly from the browser for demo purposes.
For production, you MUST route calls through your own backend to protect your key.

**Quick backend option (Node.js / Express):**

```js
// server.js
import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
app.use(express.json())
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

app.post('/api/analyze', async (req, res) => {
  const { contractText, industry } = req.body
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{ role: 'user', content: req.body.prompt }]
  })
  res.json(msg)
})

app.listen(3001)
```

Then change the fetch URL in App.jsx from `https://api.anthropic.com/v1/messages`
to `http://localhost:3001/api/analyze` (or your deployed URL).

---

## Step 3 — Deploy to production (free)

### Option A: Vercel (recommended, ~5 min)
1. Push to GitHub
2. Go to vercel.com → Import your repo
3. Add `ANTHROPIC_API_KEY` in Environment Variables
4. Deploy → you get a live URL instantly

### Option B: Netlify
Same process — drag the `dist/` folder after running `npm run build`

---

## Step 4 — Add a paywall with Stripe

**Recommended model:** 3 free analyses → $12/month unlimited

1. Create a Stripe account at stripe.com
2. Install: `npm install stripe @stripe/stripe-js`
3. Add a usage counter in localStorage
4. After 3 uses, redirect to your Stripe payment link
5. On successful payment, store a token in localStorage or your DB

**Stripe docs:** https://stripe.com/docs/payments/quickstart

---

## Step 5 — Marketing with the Social Engine

Open `social-engine/SocialEngine.jsx` in your browser as an artifact or deploy it
separately as a private tool for your own use.

Use it to generate:
- TikTok / Reels scripts (post 3–5x/week to start)
- LinkedIn thought leadership videos
- YouTube Shorts

**AI video tools to pair with your scripts (no face required):**
- **HeyGen** — paste your script, AI avatar reads it on camera
- **Pictory** — turns scripts into auto-edited videos with stock footage
- **Synthesia** — professional AI presenter videos
- **CapCut** — free, auto-captions, great for TikTok

**Posting cadence for growth:**
- Week 1–4: 4 posts/week, test hooks and angles
- Week 5+: double down on what gets views, cut the rest
- Always link ClearClause in bio

---

## Step 6 — Pricing strategy

| Tier | Price | What they get |
|------|-------|---------------|
| Free | $0 | 3 analyses/month |
| Pro | $12/mo | Unlimited analyses + all industries |
| Team | $39/mo | Up to 5 users (sell to small law firms, HR teams) |

---

## Revenue projection (conservative)

| Month | Users | Paying (5%) | Revenue |
|-------|-------|-------------|---------|
| 1 | 200 | 10 | $120 |
| 3 | 800 | 40 | $480 |
| 6 | 2,500 | 125 | $1,500 |
| 12 | 8,000 | 400 | $4,800/mo |

---

## Legal note

Always display: *"ClearClause is not a law firm and does not provide legal advice."*
This protects you from liability. Consider adding Terms of Service before launching.

---

Built with React + Vite + Anthropic Claude API
