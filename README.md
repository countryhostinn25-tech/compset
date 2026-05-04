# Country Host Inn — Compset Intelligence Dashboard

A self-hosted competitive set tracking dashboard for Country Host Inn, Franklin VA.

## What's Included

- **Overview** — Live ARI / MPI / RGI indices vs your compset
- **Rates & Occupancy** — 14-day history with trend charts
- **Reviews** — Star ratings comparison across all 5 hotels
- **Rate Plan** — Full 365-day BAR (Best Available Rate) calendar with seasonal logic
- **Forecast** — Day-of-week + seasonal occupancy forecast (14/30/60/90 days)
- **Events** — Regional events feed (Ticketmaster API + manual entries)
- **STR Report** — Upload and parse your weekly STAR reports from STR/CoStar
- **Strategy Notes** — Track competitor moves, promo ideas, observations
- **Webhook / API** — REST endpoints for PMS integration

## Your Compset

| Hotel | Rooms | Address |
|---|---|---|
| Country Host Inn (you) | 48 | 1467 Carrsville Hwy, Franklin |
| Quality Inn & Suites | 77 | 1620 Armory Dr, Franklin |
| Super 8 by Wyndham | 50 | 1599 Armory Dr, Franklin |
| EconoLodge | 50 | 1660 Armory Dr, Franklin |
| Courtland Inn | 30 | 23615 Jerusalem Rd, Courtland |

---

## Deploy to Vercel (FREE — 5 minutes)

### Step 1: Push to GitHub

```bash
cd country-host-inn-compset
git init
git add .
git commit -m "Initial compset dashboard"
gh repo create chi-compset --private --source=. --push
```

(Or upload the folder via github.com → New Repository → Upload files)

### Step 2: Import to Vercel

1. Go to [vercel.com](https://vercel.com), sign up (free)
2. Click **Add New → Project**
3. Import your GitHub repo
4. Click **Deploy** (no config changes needed)
5. You'll get a URL like `chi-compset.vercel.app` in ~60 seconds

### Step 3: Custom Domain (optional)

In Vercel → Settings → Domains, add `compset.countryhostinn.com` and follow DNS instructions.

---

## Environment Variables (set in Vercel → Settings → Environment Variables)

| Variable | What it does | Where to get it |
|---|---|---|
| `WEBHOOK_API_KEY` | Secures `/api/webhook` and `/api/rates` | Generate any long random string |
| `TICKETMASTER_API_KEY` | Enables live events feed | Free at [developer.ticketmaster.com](https://developer.ticketmaster.com/) |

After adding env vars, click **Redeploy** in Vercel.

---

## Daily Workflow (For Your Revenue Manager)

**Every morning, 5–10 minutes:**

1. Open the dashboard URL
2. Click **Log Today** in Overview tab
3. Check competitor rates on Booking.com / Expedia (open them in tabs)
4. Enter today's rate and occupancy estimate for each hotel
5. Save

**Weekly (Mondays):**

- Update star ratings if changed (Reviews tab — currently hardcoded; manual edit in `lib/types.ts`)
- Add upcoming regional events
- Review Strategy notes from past week

**Monthly:**

- Upload STR STAR Report (when subscribed)
- Review forecast accuracy
- Adjust BAR rates in Rate Plan

---

## How to Get the Best Out of This Tool

### What's free and works today:
- ✅ Manual rate tracking (browser localStorage saves everything)
- ✅ Trend charts and indices
- ✅ Forecast based on your own historical data
- ✅ Ticketmaster events (need free API key)
- ✅ STR report upload and parsing

### What requires paid subscriptions:
- ❌ **Live competitor rates** — need OTA Insight (~$200/mo) or RateGain
- ❌ **STR STAR Report** — ~$300–600/mo direct from STR/CoStar
- ❌ **Live channel manager data** — depends on your PMS

### What I recommend (in priority order):

1. **Start free** — Use this dashboard with daily manual entry for 90 days. Build a baseline.
2. **Subscribe to STR** ($300–500/mo) when you have budget — biggest single insight gain.
3. **Identify your PMS** — book a demo with Cloudbeds, RoomKeyPMS, or Hotelogix if you don't have one. Modern PMS often includes basic rate-shopping.
4. **Skip rate-shopping tools** until ADR > $90 and occupancy > 70% consistently.

---

## API Endpoints

All endpoints documented inside the app under the **Webhook / API** tab.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/webhook` | POST | Receive bulk daily data from PMS |
| `/api/rates` | GET, POST | Per-hotel rate updates |
| `/api/events` | GET | Fetch nearby events (Ticketmaster) |
| `/api/forecast` | POST | 30-day occupancy forecast |

### Persistence

API endpoints are **stateless** on the free tier. The dashboard saves your data in browser localStorage — fine for a single revenue manager workstation. To enable team-wide persistence:

- **Vercel KV** (Redis, free tier): one-click from Vercel dashboard
- **Upstash Redis** (free 10k cmds/day)
- **Supabase** (free Postgres) for unlimited history

A developer can wire any of these in about 30 minutes.

---

## File Structure

```
country-host-inn-compset/
├── app/
│   ├── api/
│   │   ├── webhook/route.ts      # PMS integration endpoint
│   │   ├── rates/route.ts         # Rate CRUD
│   │   ├── events/route.ts        # Ticketmaster proxy
│   │   └── forecast/route.ts      # Forecasting model
│   ├── components/
│   │   ├── Overview.tsx           # KPI cards + snapshot
│   │   ├── MetricTable.tsx        # Rate/occupancy tracker
│   │   ├── Reviews.tsx            # Rating bars
│   │   ├── RatePlan.tsx           # 365-day BAR calendar
│   │   ├── Forecast.tsx           # Predicted occupancy heatmap
│   │   ├── Events.tsx             # Regional events feed
│   │   ├── STRPanel.tsx           # STAR report uploader
│   │   ├── Strategy.tsx           # Notes log
│   │   ├── WebhookDocs.tsx        # API documentation
│   │   ├── EditModal.tsx          # Daily entry form
│   │   ├── Header.tsx
│   │   └── Tabs.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                   # Main dashboard
├── lib/
│   ├── types.ts                   # Hotel data + interfaces
│   ├── storage.ts                 # localStorage helpers
│   └── utils.ts                   # Date utilities + forecast logic
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## Honest Limitations

I want you to know what this tool **cannot** do:

1. **It cannot fetch live competitor rates automatically.** Hotel rates aren't in any free API. Anyone scraping Booking/Expedia is violating their terms and will get blocked. You enter rates manually, or pay for OTA Insight/RateGain.

2. **It cannot give you "every second" live data.** Even paid tools refresh every 4–24 hours. Hotel pricing doesn't move that fast — daily snapshots are industry standard.

3. **The forecast is a baseline, not a black box.** It's a day-of-week × seasonality model. Add events manually for accuracy. After 60+ days of data, it gets quite good for a 42-room property.

4. **STR data is not free.** This dashboard reads STAR reports you upload — you must subscribe to STR/CoStar separately.

5. **PMS integration requires your PMS vendor's cooperation.** When you identify your PMS, the webhook endpoint is ready — but a developer needs to write the connector on your PMS side.

---

## Support

This is your tool — built specifically for Country Host Inn. The code is yours. Modify, extend, or hand to a developer to enhance.

Built with Next.js 14, React 18, Tailwind CSS, and lucide-react icons.
