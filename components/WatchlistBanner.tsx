'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Mail, Check } from 'lucide-react';
import { INDUSTRIES } from '@/types';

const INDUSTRY_LIST = INDUSTRIES.filter(i => i !== '日常');

export function WatchlistBanner() {
  const supabase = useRef(createClient()).current;

  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('watchlists')
      .select('id', { count: 'exact', head: true })
      .then(({ count: c }) => { if (c !== null) setCount(c); });
  }, [supabase]);

  const toggleIndustry = (ind: string) => {
    setSelected(prev =>
      prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('有効なメールアドレスを入力してください');
      return;
    }
    if (selected.length === 0) {
      setError('業界を1つ以上選択してください');
      return;
    }
    setIsSubmitting(true);
    setError('');

    const { error: dbError } = await supabase.from('watchlists').insert({
      email: email.trim(),
      industries: selected,
    });

    if (dbError) {
      setError('登録に失敗しました。もう一度お試しください。');
    } else {
      setDone(true);
      setCount(prev => (prev ?? 0) + 1);
    }
    setIsSubmitting(false);
  };

  if (done) {
    return (
      <div className="bg-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Check size={16} className="text-white" />
          </div>
          <p className="text-sm font-medium">ありがとうございます！毎週月曜にお届けします</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-indigo-600 to-indigo-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-start gap-3 mb-4">
          <Mail size={18} className="text-indigo-200 mt-0.5 shrink-0" />
          <div>
            <p className="text-white font-semibold text-sm leading-snug">
              気になる業界の失敗事例を毎週メールでお届けします
            </p>
            {count !== null && count > 0 && (
              <p className="text-indigo-200 text-xs mt-0.5">現在 {count.toLocaleString()} 人が登録中</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* 業界チェックボックス */}
          <div className="flex flex-wrap gap-2">
            {INDUSTRY_LIST.map(ind => (
              <button
                key={ind}
                type="button"
                onClick={() => toggleIndustry(ind)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  selected.includes(ind)
                    ? 'bg-white text-indigo-700 border-white font-medium'
                    : 'bg-transparent text-indigo-100 border-indigo-300 hover:border-white hover:text-white'
                }`}
              >
                {selected.includes(ind) && <span className="mr-1">✓</span>}
                {ind}
              </button>
            ))}
          </div>

          {/* メール入力 + 登録ボタン */}
          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              placeholder="your@email.com"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl text-sm bg-white/10 border border-indigo-300 text-white placeholder-indigo-300 focus:outline-none focus:bg-white/20 focus:border-white transition-colors"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="shrink-0 px-5 py-2 bg-white text-indigo-700 text-sm font-semibold rounded-xl hover:bg-indigo-50 transition-colors disabled:opacity-60"
            >
              {isSubmitting ? '登録中…' : '登録する'}
            </button>
          </div>

          {error && <p className="text-xs text-indigo-200">{error}</p>}
        </form>
      </div>
    </div>
  );
}
