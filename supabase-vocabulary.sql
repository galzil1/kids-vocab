-- Vocabulary app: words table + RLS
-- Run in Supabase SQL Editor (new project or existing)

-- Words table (parent adds words; kid view reads by user or family code)
CREATE TABLE IF NOT EXISTS vocabulary_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  definition TEXT,
  example TEXT,
  week_start DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vocabulary_words_user_id ON vocabulary_words(user_id);
CREATE INDEX IF NOT EXISTS idx_vocabulary_words_week_start ON vocabulary_words(user_id, week_start);

ALTER TABLE vocabulary_words ENABLE ROW LEVEL SECURITY;

-- Users can only see and manage their own words
CREATE POLICY "Users can view own words"
  ON vocabulary_words FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own words"
  ON vocabulary_words FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own words"
  ON vocabulary_words FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own words"
  ON vocabulary_words FOR DELETE
  USING (auth.uid() = user_id);

-- Family codes: short code -> user_id so kids can load words without logging in
CREATE TABLE IF NOT EXISTS family_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_family_codes_code ON family_codes(code);
CREATE INDEX IF NOT EXISTS idx_family_codes_user_id ON family_codes(user_id);

ALTER TABLE family_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own family codes"
  ON family_codes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own family codes"
  ON family_codes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own family codes"
  ON family_codes FOR DELETE
  USING (auth.uid() = user_id);

-- Allow anonymous read of vocabulary_words by family code (via service role or a public RPC)
-- For client-only we need a way to resolve code -> user_id and then read that user's words.
-- Option: create a Postgres function that returns words for a given code (runs with definer rights to bypass RLS for this read).
CREATE OR REPLACE FUNCTION get_words_by_family_code(code_param TEXT)
RETURNS SETOF vocabulary_words
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.*
  FROM vocabulary_words v
  JOIN family_codes f ON f.user_id = v.user_id
  WHERE f.code = code_param
  ORDER BY v.week_start DESC, v.created_at ASC;
$$;

-- Grant execute to anon so learn page can call it with ?code=XXX
GRANT EXECUTE ON FUNCTION get_words_by_family_code(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION get_words_by_family_code(TEXT) TO authenticated;
