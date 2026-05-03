'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { Search, X } from 'lucide-react';
import Link from 'next/link';
import type { Industry, Difficulty } from '@/types';

interface CaseResult {
  id: string;
  title: string;
  industry: Industry;
  difficulty: Difficulty;
}

interface PostResult {
  id: string;
  nickname: string;
  title: string;
  category: string;
}

export function SearchBar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [caseResults, setCaseResults] = useState<CaseResult[]>([]);
  const [postResults, setPostResults] = useState<PostResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = useRef(createClient()).current;

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setCaseResults([]);
    setPostResults([]);
  }, []);

  // キーボードショートカット
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(v => !v);
      }
    };
    document.addEventListener('keydown', handle);
    return () => document.removeEventListener('keydown', handle);
  }, [close]);

  // パネル開閉時のフォーカス制御
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  // デバウンス検索（300ms）
  useEffect(() => {
    const kw = query.trim();
    if (!kw) {
      setCaseResults([]);
      setPostResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const [{ data: cases }, { data: posts }] = await Promise.all([
        supabase
          .from('cases')
          .select('id,title,industry,difficulty')
          .or(`title.ilike.%${kw}%,intro.ilike.%${kw}%,explanation.ilike.%${kw}%`)
          .limit(6),
        supabase
          .from('user_posts')
          .select('id,nickname,title,category')
          .or(`title.ilike.%${kw}%,content.ilike.%${kw}%`)
          .limit(6),
      ]);
      setCaseResults((cases ?? []) as CaseResult[]);
      setPostResults((posts ?? []) as PostResult[]);
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, supabase]);

  const hasResults = caseResults.length > 0 || postResults.length > 0;
  const showEmpty = query.trim().length > 0 && !loading && !hasResults;
  const totalCount = caseResults.length + postResults.length;

  return (
    <>
      {/* 検索アイコンボタン */}
      <button
        onClick={() => setOpen(true)}
        className="p-2 text-gray-400 hover:text-gray-700 transition-colors rounded-lg hover:bg-gray-100"
        aria-label="検索"
        title="検索（Ctrl+K）"
      >
        <Search size={16} />
      </button>

      {/* 検索オーバーレイ */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] px-4">
          {/* 背景 */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={close}
          />

          {/* 検索パネル */}
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
            {/* 入力行 */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
              <Search size={15} className="text-gray-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="ケース・みんなの失敗を検索..."
                className="flex-1 text-sm text-gray-900 placeholder-gray-300 outline-none"
              />
              {query ? (
                <button
                  onClick={() => setQuery('')}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={14} />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center gap-1 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono">
                  Esc
                </kbd>
              )}
            </div>

            {/* 結果エリア */}
            <div className="max-h-[60vh] overflow-y-auto">
              {/* 入力前プレースホルダー */}
              {!query.trim() && (
                <p className="text-xs text-gray-400 text-center py-10">
                  キーワードを入力してください
                </p>
              )}

              {/* ローディング */}
              {loading && (
                <p className="text-xs text-gray-400 text-center py-10">検索中...</p>
              )}

              {/* 0件 */}
              {showEmpty && (
                <p className="text-sm text-gray-400 text-center py-12">
                  該当する失敗が見つかりませんでした
                </p>
              )}

              {/* ケース結果 */}
              {!loading && caseResults.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 px-4 pt-4 pb-2 uppercase tracking-widest">
                    ケース
                  </p>
                  {caseResults.map(c => (
                    <Link
                      key={c.id}
                      href={`/cases/${c.id}`}
                      onClick={close}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {c.industry}
                      </span>
                      <span className="text-sm text-gray-800 line-clamp-1 flex-1">{c.title}</span>
                    </Link>
                  ))}
                </div>
              )}

              {/* みんなの失敗 結果 */}
              {!loading && postResults.length > 0 && (
                <div className={caseResults.length > 0 ? 'border-t border-gray-50' : ''}>
                  <p className="text-xs font-semibold text-gray-400 px-4 pt-4 pb-2 uppercase tracking-widest">
                    みんなの失敗
                  </p>
                  {postResults.map(p => (
                    <Link
                      key={p.id}
                      href="/community"
                      onClick={close}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 shrink-0 mt-0.5">
                        {p.category}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm text-gray-800 line-clamp-1">{p.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{p.nickname}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* 件数フッター */}
              {!loading && hasResults && (
                <div className="px-4 py-3 border-t border-gray-50">
                  <p className="text-xs text-gray-400 text-center">
                    {totalCount}件の結果
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
