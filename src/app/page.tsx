import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
      <div className="w-20 h-20 rounded-2xl bg-amber-500 flex items-center justify-center mb-6">
        <BookOpen className="w-10 h-10 text-slate-900" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">Kids Vocab</h1>
      <p className="text-slate-400 text-center mb-8 max-w-sm">
        Learn English words in a fun way. Listen, read, and practice.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
        <Link
          href="/learn"
          className="flex-1 py-4 px-6 bg-amber-500 text-slate-900 font-bold rounded-xl hover:bg-amber-400 text-center"
        >
          Learn words
        </Link>
        <Link
          href="/login"
          className="flex-1 py-4 px-6 border border-slate-600 text-slate-300 font-medium rounded-xl hover:bg-slate-800 text-center"
        >
          Parent sign in
        </Link>
      </div>
    </div>
  );
}
