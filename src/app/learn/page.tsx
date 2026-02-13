'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import WordCard from '@/components/WordCard';
import { formatWeekLabel } from '@/lib/date-utils';
import type { VocabularyWord } from '@/types';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Smile,
} from 'lucide-react';

function LearnEmptyState({
  error,
  hasCode,
  isEmpty,
}: {
  error: string;
  hasCode: boolean;
  isEmpty: boolean;
}) {
  const router = useRouter();
  const [codeInput, setCodeInput] = useState('');

  const message = error
    ? error
    : isEmpty
      ? 'No words yet. Ask your parent to add some words first!'
      : '';

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-6">
        <Smile className="w-10 h-10 text-amber-400" />
      </div>
      <h1 className="text-xl font-bold text-white mb-2">Kids Vocab</h1>
      <p className="text-slate-400 mb-6 max-w-sm">{message}</p>
      {!hasCode && (
        <div className="w-full max-w-xs space-y-3">
          <p className="text-slate-500 text-sm">Or enter your family code:</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const c = codeInput.trim().toUpperCase();
              if (c) router.push(`/learn?code=${encodeURIComponent(c)}`);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="e.g. ABC123"
              className="flex-1 px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-500 text-center font-mono text-lg tracking-widest"
              maxLength={6}
            />
            <button
              type="submit"
              className="px-4 py-3 bg-amber-500 text-slate-900 font-bold rounded-xl hover:bg-amber-400"
            >
              Go
            </button>
          </form>
        </div>
      )}
      {!hasCode && (
        <a
          href="/login"
          className="mt-6 text-slate-500 hover:text-slate-400 text-sm"
        >
          Parent sign in
        </a>
      )}
    </div>
  );
}

function groupByWeek(words: VocabularyWord[]): Map<string, VocabularyWord[]> {
  const map = new Map<string, VocabularyWord[]>();
  const sorted = [...words].sort(
    (a, b) =>
      new Date(b.week_start).getTime() - new Date(a.week_start).getTime()
  );
  for (const w of sorted) {
    const list = map.get(w.week_start) || [];
    list.push(w);
    map.set(w.week_start, list);
  }
  return map;
}

function LearnContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [weekKeys, setWeekKeys] = useState<string[]>([]);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      if (code) {
        const { data, error: rpcError } = await supabase.rpc(
          'get_words_by_family_code',
          { code_param: code }
        );
        if (cancelled) return;
        if (rpcError) {
          setError('Invalid or expired code. Ask your parent for the link.');
          setWords([]);
        } else {
          setWords((data as VocabularyWord[]) || []);
          setError('');
        }
      } else {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (cancelled) return;
        if (!user) {
          setError('Sign in or use a family code to see words.');
          setWords([]);
          setLoading(false);
          return;
        }
        const { data, error: fetchError } = await supabase
          .from('vocabulary_words')
          .select('*')
          .eq('user_id', user.id)
          .order('week_start', { ascending: false })
          .order('created_at', { ascending: true });
        if (cancelled) return;
        if (fetchError) {
          setError('Could not load words.');
          setWords([]);
        } else {
          setWords(data || []);
        }
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [code]);

  useEffect(() => {
    const byWeek = groupByWeek(words);
    const keys = Array.from(byWeek.keys());
    setWeekKeys(keys);
    setSelectedWeekIndex(0);
    setCurrentCardIndex(0);
  }, [words]);

  const byWeek = groupByWeek(words);
  const currentWeekKey = weekKeys[selectedWeekIndex] ?? weekKeys[0];
  const currentWeekWords = (currentWeekKey && byWeek.get(currentWeekKey)) || [];
  const currentWord = currentWeekWords[currentCardIndex] ?? null;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-amber-400 animate-spin mb-4" />
        <p className="text-slate-400">Loading words...</p>
      </div>
    );
  }

  if (error || words.length === 0) {
    return (
      <LearnEmptyState
        error={error}
        hasCode={!!code}
        isEmpty={words.length === 0 && !error}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      <header className="flex items-center justify-center py-4 px-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-slate-900" />
          </div>
          <span className="font-bold text-lg">Learn words</span>
        </div>
      </header>

      {weekKeys.length > 1 && (
        <div className="flex items-center justify-center gap-2 py-3 px-4 border-b border-slate-800">
          <button
            type="button"
            onClick={() => {
              setSelectedWeekIndex((i) => Math.max(0, i - 1));
              setCurrentCardIndex(0);
            }}
            disabled={selectedWeekIndex === 0}
            className="p-2 rounded-full bg-slate-800 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="text-sm font-medium text-amber-400/90 min-w-[180px] text-center">
            {currentWeekKey ? formatWeekLabel(currentWeekKey) : 'This week'}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedWeekIndex((i) =>
                Math.min(weekKeys.length - 1, i + 1)
              );
              setCurrentCardIndex(0);
            }}
            disabled={selectedWeekIndex >= weekKeys.length - 1}
            className="p-2 rounded-full bg-slate-800 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700"
            aria-label="Next week"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      <main className="flex-1 flex flex-col items-center justify-center p-6">
        {currentWord ? (
          <>
            <div className="w-full max-w-md">
              <WordCard word={currentWord} />
            </div>
            <div className="flex items-center gap-4 mt-8">
              <button
                type="button"
                onClick={() =>
                  setCurrentCardIndex((i) => Math.max(0, i - 1))
                }
                disabled={currentCardIndex === 0}
                className="p-4 rounded-2xl bg-slate-800 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 border-2 border-slate-700"
                aria-label="Previous word"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <span className="text-slate-400 font-medium min-w-[4rem] text-center">
                {currentCardIndex + 1} / {currentWeekWords.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentCardIndex((i) =>
                    Math.min(currentWeekWords.length - 1, i + 1)
                  )
                }
                disabled={currentCardIndex >= currentWeekWords.length - 1}
                className="p-4 rounded-2xl bg-slate-800 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 border-2 border-slate-700"
                aria-label="Next word"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </div>
          </>
        ) : (
          <p className="text-slate-400">No words in this week.</p>
        )}
      </main>
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
        </div>
      }
    >
      <LearnContent />
    </Suspense>
  );
}
