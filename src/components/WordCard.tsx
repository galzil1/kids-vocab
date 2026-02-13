'use client';

import { Volume2 } from 'lucide-react';
import { speak } from '@/lib/speech';
import type { VocabularyWord } from '@/types';

interface WordCardProps {
  word: VocabularyWord;
  onListen?: () => void;
}

export default function WordCard({ word, onListen }: WordCardProps) {
  const handleListen = () => {
    speak(word.word, word.example);
    onListen?.();
  };

  return (
    <div className="bg-slate-800 rounded-2xl border-2 border-slate-700 p-8 text-center shadow-lg">
      <p className="text-3xl sm:text-4xl font-bold text-white capitalize mb-4">
        {word.word}
      </p>
      {word.definition && (
        <p className="text-lg text-slate-300 mb-3">{word.definition}</p>
      )}
      {word.example && (
        <p className="text-slate-400 italic mb-6">&ldquo;{word.example}&rdquo;</p>
      )}
      <button
        type="button"
        onClick={handleListen}
        className="inline-flex items-center gap-2 px-6 py-4 bg-amber-500 text-slate-900 font-bold rounded-xl hover:bg-amber-400 active:scale-95 transition-transform text-lg"
        aria-label="Listen to pronunciation"
      >
        <Volume2 className="w-6 h-6" />
        Listen
      </button>
    </div>
  );
}
