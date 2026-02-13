'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { getWeekStart, formatWeekLabel } from '@/lib/date-utils';
import type { VocabularyWord } from '@/types';

interface AddWordFormProps {
  onSubmit: (word: string, definition: string | null, example: string | null, weekStart: string) => Promise<void>;
  editing?: VocabularyWord | null;
  onCancel?: () => void;
}

export default function AddWordForm({
  onSubmit,
  editing = null,
  onCancel,
}: AddWordFormProps) {
  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [weekStart, setWeekStart] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editing) {
      setWord(editing.word);
      setDefinition(editing.definition || '');
      setExample(editing.example || '');
      setWeekStart(editing.week_start);
    } else {
      setWord('');
      setDefinition('');
      setExample('');
      setWeekStart(getWeekStart());
    }
  }, [editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim()) return;
    setLoading(true);
    try {
      await onSubmit(
        word.trim(),
        definition.trim() || null,
        example.trim() || null,
        weekStart
      );
      if (!editing) {
        setWord('');
        setDefinition('');
        setExample('');
        setWeekStart(getWeekStart());
      }
    } finally {
      setLoading(false);
    }
  };

  const thisWeek = getWeekStart();
  const nextWeek = new Date(thisWeek);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekStr = nextWeek.toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="word" className="block text-sm font-medium text-slate-300 mb-1">
          Word *
        </label>
        <input
          id="word"
          type="text"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="e.g. curious"
          className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
          required
        />
      </div>
      <div>
        <label htmlFor="definition" className="block text-sm font-medium text-slate-300 mb-1">
          Definition (optional)
        </label>
        <input
          id="definition"
          type="text"
          value={definition}
          onChange={(e) => setDefinition(e.target.value)}
          placeholder="e.g. wanting to know more"
          className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>
      <div>
        <label htmlFor="example" className="block text-sm font-medium text-slate-300 mb-1">
          Example sentence (optional)
        </label>
        <input
          id="example"
          type="text"
          value={example}
          onChange={(e) => setExample(e.target.value)}
          placeholder="e.g. The cat was curious about the box."
          className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>
      <div>
        <label htmlFor="week" className="block text-sm font-medium text-slate-300 mb-1">
          Week
        </label>
        <select
          id="week"
          value={weekStart}
          onChange={(e) => setWeekStart(e.target.value)}
          className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value={thisWeek}>This week ({formatWeekLabel(thisWeek)})</option>
          <option value={nextWeekStr}>Next week ({formatWeekLabel(nextWeekStr)})</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2.5 bg-amber-500 text-slate-900 font-semibold rounded-lg hover:bg-amber-400 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
          {editing ? 'Update' : 'Add word'}
        </button>
        {editing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
