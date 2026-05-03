'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import type { FrameworkAnalysis as FA, Case } from '@/types';
import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';

const M4_LABELS: Record<keyof FA['4m'], string> = {
  man: '人（Man）',
  machine: '設備・機械（Machine）',
  method: '方法（Method）',
  material: '情報・材料（Material）',
};

const M4_COLORS: Record<keyof FA['4m'], string> = {
  man: 'bg-blue-50 border-blue-200 text-blue-900',
  machine: 'bg-amber-50 border-amber-200 text-amber-900',
  method: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  material: 'bg-purple-50 border-purple-200 text-purple-900',
};

interface Props {
  fa: FA;
  allCaseIds: string[];
}

export function FrameworkAnalysisView({ fa, allCaseIds }: Props) {
  const [tab, setTab] = useState<'5whys' | '4m' | 'similar'>('5whys');
  const [similarCases, setSimilarCases] = useState<Pick<Case, 'id' | 'title' | 'industry' | 'difficulty'>[]>([]);

  useEffect(() => {
    if (!fa.similar_cases?.length) return;
    const supabase = createClient();
    supabase
      .from('cases')
      .select('id, title, industry, difficulty')
      .in('id', fa.similar_cases)
      .then(({ data }) => {
        if (data) setSimilarCases(data as Pick<Case, 'id' | 'title' | 'industry' | 'difficulty'>[]);
      });
  }, [fa.similar_cases]);

  return (
    <div className="mt-6">
      {/* タブ */}
      <div className="flex gap-1 mb-4 border-b border-gray-100">
        {(['5whys', '4m', 'similar'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`text-xs px-3 py-2 font-medium transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-indigo-500 text-indigo-700'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            {t === '5whys' ? '5 Whys 分析' : t === '4m' ? '4M 分析' : '類似ケース'}
          </button>
        ))}
      </div>

      {/* 5 Whys */}
      {tab === '5whys' && (
        <div className="space-y-3">
          {fa.whys.map((why, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className="shrink-0 w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                {i + 1}
              </div>
              <div className="flex-1 bg-white border border-gray-100 rounded-xl px-4 py-3">
                <p className="text-sm text-gray-800 leading-relaxed">{why}</p>
              </div>
            </div>
          ))}
          <div className="flex justify-center pt-1">
            <span className="text-xs text-indigo-500 bg-indigo-50 rounded-full px-3 py-1">根本原因に到達</span>
          </div>
        </div>
      )}

      {/* 4M */}
      {tab === '4m' && (
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(M4_LABELS) as Array<keyof FA['4m']>).map(key => (
            <div key={key} className={`border rounded-xl p-4 ${M4_COLORS[key]}`}>
              <p className="text-xs font-bold mb-2">{M4_LABELS[key]}</p>
              <p className="text-xs leading-relaxed opacity-90">{fa['4m'][key]}</p>
            </div>
          ))}
        </div>
      )}

      {/* 類似ケース */}
      {tab === 'similar' && (
        <div className="space-y-2">
          {similarCases.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">読み込み中…</p>
          ) : (
            similarCases.map(c => (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="flex items-center justify-between gap-3 bg-white border border-gray-100 hover:border-gray-200 rounded-xl px-4 py-3 transition-colors group"
              >
                <div>
                  <span className="text-xs text-gray-500 mr-2">{c.industry}</span>
                  <span className="text-sm font-medium text-gray-800 group-hover:text-gray-900">{c.title}</span>
                </div>
                <ExternalLink size={13} className="text-gray-400 shrink-0" />
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
