<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/3fa288a3-fed0-4424-8a12-da39a83e2d14

## Run Locally

**Prerequisites:** Node.js + a Supabase project

1. Install dependencies: `npm install`
2. Follow [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) to create a Supabase project, run the SQL schema (`supabase/schema.sql`), and populate `.env.local`.
3. Configure an LLM gateway in `.env.local`: set `LLM_PROVIDER` to `openrouter` or `kelontongai`, set the matching server-side API key, and set `LLM_MODEL` to a model ID available in that provider account.
4. Run the app: `npm run dev`

## Stack

- **Next.js 15** App Router + TypeScript + Tailwind CSS
- **Supabase** (Postgres + Auth) — see [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md)
- **LLM gateway** — OpenRouter or KelontongAI for the assistant
