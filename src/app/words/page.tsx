'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import AddWordForm from '@/components/AddWordForm';
import { formatWeekLabel } from '@/lib/date-utils';
import type { VocabularyWord } from '@/types';
import {
  BookOpen,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Volume2,
  Link2,
  Copy,
  Check,
} from 'lucide-react';
import { speak } from '@/lib/speech';

function randomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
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

export default function WordsPage() {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<VocabularyWord | null>(null);
  const [showForm, setShowForm] = useState(true);
  const [familyCode, setFamilyCode] = useState<string | null>(null);
  const [familyCodeLoading, setFamilyCodeLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const loadFamilyCode = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('family_codes')
      .select('code')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();
    if (data?.code) setFamilyCode(data.code);
  };

  const createFamilyCode = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setFamilyCodeLoading(true);
    let code = familyCode;
    if (!code) {
      code = randomCode();
      const { error } = await supabase.from('family_codes').insert({
        user_id: user.id,
        code,
      });
      if (error) {
        if (error.code === '23505') {
          await loadFamilyCode();
        }
      } else {
        setFamilyCode(code);
      }
    }
    setFamilyCodeLoading(false);
  };

  const loadWords = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push('/login');
      return;
    }
    const { data, error } = await supabase
      .from('vocabulary_words')
      .select('*')
      .eq('user_id', user.id)
      .order('week_start', { ascending: false })
      .order('created_at', { ascending: true });
    if (error) {
      console.error(error);
      setWords([]);
    } else {
      setWords(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadWords();
    loadFamilyCode();
  }, []);

  const handleAdd = async (
    word: string,
    definition: string | null,
    example: string | null,
    weekStart: string
  ) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from('vocabulary_words').insert({
      user_id: user.id,
      word,
      definition,
      example,
      week_start: weekStart,
    });
    if (!error) await loadWords();
  };

  const handleUpdate = async (
    word: string,
    definition: string | null,
    example: string | null,
    weekStart: string
  ) => {
    if (!editing) return;
    const { error } = await supabase
      .from('vocabulary_words')
      .update({ word, definition, example, week_start: weekStart })
      .eq('id', editing.id);
    if (!error) {
      await loadWords();
      setEditing(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this word?')) return;
    await supabase.from('vocabulary_words').delete().eq('id', id);
    await loadWords();
    if (editing?.id === id) setEditing(null);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const byWeek = groupByWeek(words);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="sticky top-0 z-10 bg-slate-900/95 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-white font-bold"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-slate-900" />
          </div>
          <span>Kids Vocab</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/learn"
            className="px-3 py-2 text-sm text-slate-300 hover:text-white"
          >
            Learn
          </Link>
          <button
            onClick={handleSignOut}
            className="p-2 text-slate-400 hover:text-white rounded-lg"
            title="Sign out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-white">My words</h1>
          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              setEditing(null);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400"
          >
            <Plus className="w-5 h-5" />
            Add word
          </button>
        </div>

        {showForm && (
          <div className="mb-8 p-4 bg-slate-800 rounded-xl border border-slate-700">
            <AddWordForm
              onSubmit={editing ? handleUpdate : handleAdd}
              editing={editing}
              onCancel={editing ? () => setEditing(null) : undefined}
            />
          </div>
        )}

        <div className="mb-8 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
          <h2 className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
            <Link2 className="w-4 h-4" />
            Share with kids
          </h2>
          <p className="text-slate-400 text-sm mb-3">
            Open this link on the kid&apos;s device so they can learn without signing in.
          </p>
          {familyCode ? (
            <div className="flex flex-wrap items-center gap-2">
              <code className="px-3 py-2 bg-slate-700 rounded-lg text-amber-400 text-sm break-all">
                {typeof window !== 'undefined'
                  ? `${window.location.origin}/learn?code=${familyCode}`
                  : `/learn?code=${familyCode}`}
              </code>
              <button
                type="button"
                onClick={async () => {
                  const url =
                    typeof window !== 'undefined'
                      ? `${window.location.origin}/learn?code=${familyCode}`
                      : '';
                  if (url && navigator.clipboard) {
                    await navigator.clipboard.writeText(url);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }
                }}
                className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 text-sm"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={createFamilyCode}
              disabled={familyCodeLoading}
              className="px-4 py-2 bg-amber-500/20 text-amber-400 font-medium rounded-lg hover:bg-amber-500/30 disabled:opacity-50"
            >
              {familyCodeLoading ? 'Creating...' : 'Get learn link'}
            </button>
          )}
        </div>

        {words.length === 0 && (
          <p className="text-slate-400 text-center py-8">
            No words yet. Add a word to get started!
          </p>
        )}

        <div className="space-y-8">
          {Array.from(byWeek.entries()).map(([weekStart, weekWords]) => (
            <section key={weekStart}>
              <h2 className="text-sm font-medium text-amber-400/90 mb-3">
                {formatWeekLabel(weekStart)}
              </h2>
              <ul className="space-y-2">
                {weekWords.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-center gap-3 p-4 bg-slate-800 rounded-xl border border-slate-700"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-lg text-white capitalize">
                        {w.word}
                      </p>
                      {w.definition && (
                        <p className="text-sm text-slate-400 mt-0.5">
                          {w.definition}
                        </p>
                      )}
                      {w.example && (
                        <p className="text-sm text-slate-500 mt-0.5 italic">
                          &ldquo;{w.example}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speak(w.word, w.example)}
                        className="p-2 text-amber-400 hover:bg-amber-500/20 rounded-lg"
                        title="Listen"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(w);
                          setShowForm(true);
                        }}
                        className="p-2 text-slate-400 hover:bg-slate-700 rounded-lg"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(w.id)}
                        className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
