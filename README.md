# ⚖️ AppealFighter — Deployment Guide

## What You Built

A production-ready SaaS app that generates AI-powered insurance denial appeal letters.
Users pay $19 via Stripe and instantly receive a personalized appeal letter.

**Tech stack:** Next.js 14 → Vercel (free hosting) + Stripe (payments) + Anthropic Claude API (AI)

---

## Step 1 — Get Your API Keys (15 minutes)

### A. Anthropic API Key
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Click **API Keys** → **Create Key**
4. Copy it — starts with `sk-ant-...`

### B. Stripe Keys
1. Go to https://dashboard.stripe.com
2. Sign up for a free account (takes 5 min, need bank account for payouts)
3. In the Dashboard go to **Developers → API Keys**
4. Copy your **Secret key** (`sk_live_...`) and **Publishable key** (`pk_live_...`)
5. **Important:** Complete your Stripe account activation to receive payouts

---

## Step 2 — Deploy to Vercel (10 minutes)

### Option A: Deploy via GitHub (Recommended)
1. Create a free account at https://github.com and https://vercel.com
2. Create a new GitHub repo and upload all files from this folder
3. In Vercel: click **Add New Project** → import your GitHub repo
4. Vercel auto-detects Next.js — just click **Deploy**
5. Add your environment variables (see Step 3)

### Option B: Deploy via Vercel CLI
```bash
npm install -g vercel
cd appeal-fighter
vercel
```
Follow the prompts. It will give you a live URL in under 2 minutes.

---

## Step 3 — Set Environment Variables in Vercel

In your Vercel project dashboard → **Settings → Environment Variables**, add:

| Variable | Value |
|----------|-------|
| `ANTHROPIC_API_KEY` | Your Anthropic key (`sk-ant-...`) |
| `STRIPE_SECRET_KEY` | Your Stripe secret key (`sk_live_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Your Stripe publishable key (`pk_live_...`) |
| `NEXT_PUBLIC_BASE_URL` | Your Vercel URL e.g. `https://appealfighter.vercel.app` |

After adding variables, click **Redeploy** to apply them.

---

## Step 4 — Get a Custom Domain (Optional but recommended)

1. Buy `appealfighter.com` (or similar) on Namecheap/GoDaddy — ~$12/year
2. In Vercel: **Settings → Domains → Add Domain**
3. Follow DNS instructions (takes 5–30 min to propagate)
4. Update `NEXT_PUBLIC_BASE_URL` to your custom domain

---

## Step 5 — Test End-to-End

1. Visit your live URL
2. Fill the form with test data
3. Use Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC
4. Verify you land on the success page with a generated letter
5. Switch Stripe to **Live mode** when ready to charge real customers

---

## You're Live. Start Marketing.

See `BUSINESS_ANALYSIS.md` for the complete $100k roadmap.

---

## Cost Structure (Monthly)

| Service | Cost |
|---------|------|
| Vercel hosting | Free |
| Anthropic API (per letter) | ~$0.10–0.15 |
| Stripe fees (per $19 sale) | ~$0.85 |
| **Net profit per sale** | **~$18** |

At 175 sales/day = $3,150/day = **$94,500/month**

---

## Support

If users have issues generating their letter, they can email `support@[yourdomain].com`.
You can manually generate their letter by running the API locally with their data.
