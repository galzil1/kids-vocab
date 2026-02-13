# Kids Vocab

A small web app for kids to learn English vocabulary. Parents add 5–10 words per week; kids see word cards and hear pronunciation (text-to-speech).

## Setup

1. **Create a Supabase project** (or use an existing one) at [supabase.com](https://supabase.com).

2. **Run the SQL migration**  
   In the Supabase SQL Editor, run the contents of `supabase-vocabulary.sql` (in this folder). This creates:
   - `vocabulary_words` table
   - `family_codes` table
   - RLS policies
   - `get_words_by_family_code(code)` function for the learn link

3. **Environment variables**  
   Copy `.env.local.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL` – from Supabase project settings
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` – from Supabase project settings

4. **Run the app**
   ```bash
   npm install
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Usage

- **Parent:** Sign up / sign in at **Parent sign in**, then go to **My words** (`/words`) to add words (word, optional definition, example, week). Use **Get learn link** to copy a link for kids.
- **Kids:** Open **Learn words** (`/learn`) or the link with `?code=XXX`. Use **Listen** to hear the word, and the arrows to move between words and weeks.

## Tech

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- Supabase (auth + Postgres)
- Web Speech API for TTS (no API key)
