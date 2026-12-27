# BlowWish AI 🎂

> **A portfolio-grade interactive birthday experience** — blow out candles with your microphone, trigger confetti, hear music, leave guestbook messages, and score points!

## Demo

![Home page, creation form, opening the gift and blowing out the candles](docs/demo/demo.gif)

Recorded locally with sample names.

## ✨ Features

| Feature | Tech |
|---|---|
| 🎙️ **Real blow detection** | Web Audio API + Meyda (RMS analysis) |
| 🤖 **AI birthday messages** | OpenAI GPT-4o-mini (graceful offline fallback) |
| 🎨 **4 animated themes** | CSS custom properties + Framer Motion |
| 🎵 **Custom music** | Preset tracks or user-uploaded audio → Supabase Storage |
| 🎊 **Confetti burst** | canvas-confetti |
| 💌 **Guestbook** | Supabase Realtime table |
| ⭐ **Scoring system** | Blow duration → score, stored in `scores` table |
| 🔗 **Shareable magic links** | UUID-based routes, Supabase DB fallback to query params |

## 🚀 Getting Started

### 1 · Clone & install
```bash
git clone https://github.com/soummarin/Happy_birthday
cd Happy_birthday
npm install
```

### 2 · Set up environment variables
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your keys (see file for comments).

### 3 · Set up Supabase
Run the SQL in [`lib/schema.js`](lib/schema.js) in your Supabase SQL Editor.

### 4 · Run dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🗂️ Project Structure

```
app/
  page.js              ← Landing page
  create/page.js       ← 3-step wish creator (Info → Theme → Music)
  wish/[id]/page.js    ← Interactive birthday experience
  api/
    generate-message/route.js ← OpenAI API route

components/
  cake/
    BirthdayCake.js    ← SVG cake with animated candles
    Candle.js          ← Individual candle + flame + smoke
  audio/
    BlowDetector.js    ← Mic toggle + intensity visualizer
  guestbook/
    Guestbook.js       ← Modal with realtime messages

hooks/
  useBlowDetection.js  ← Custom hook: Meyda + RMS blow detection

lib/
  supabase.js          ← Supabase client
  schema.js            ← SQL schema reference
```

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 + custom CSS (glassmorphism, animations)
- **Animation**: Framer Motion
- **Audio**: Meyda (RMS feature extraction via Web Audio API)
- **Database & Storage**: Supabase (PostgreSQL + Storage)
- **AI**: OpenAI GPT-4o-mini
- **Confetti**: canvas-confetti

## 📦 Deploy

Recommended: **Vercel** (zero-config Next.js deploy)

Add your environment variables in the Vercel project dashboard.

---

> Built as a portfolio project to showcase full-stack Next.js, real-time audio processing, AI integration, and polished UI/UX.
