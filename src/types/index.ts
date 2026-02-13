export interface VocabularyWord {
  id: string;
  user_id: string;
  word: string;
  definition: string | null;
  example: string | null;
  week_start: string; // ISO date (e.g. Sunday of the week)
  created_at: string;
}
