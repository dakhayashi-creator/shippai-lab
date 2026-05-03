import { createClient } from '@/lib/supabase';
import { CaseList } from '@/components/CaseList';
import { WatchlistBanner } from '@/components/WatchlistBanner';
import type { Case } from '@/types';
import { ArrowDown } from 'lucide-react';

export const revalidate = 60;

export default async function Home() {
  const supabase = createClient();

  const [{ data, error }, { count: guessCount }] = await Promise.all([
    supabase.from('cases').select('*').order('created_at', { ascending: true }),
    supabase.from('guesses').select('id', { count: 'exact', head: true }),
  ]);

  if (error) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-sm text-rose-500 font-medium">Supabase の接続に失敗しました</p>
        <p className="mt-2 text-xs text-gray-400">
          .env.local に NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY を設定してください
        </p>
        <pre className="mt-4 text-xs text-gray-500 bg-gray-50 p-4 rounded-xl text-left inline-block max-w-full overflow-x-auto">
          {error.message}
        </pre>
      </main>
    );
  }

  const cases = (data ?? []) as unknown as Case[];
  const uniqueIndustries = new Set(cases.map(c => c.industry)).size;

  return (
    <>
      {/* ── ヒーローセクション ── */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-14 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-[0.15em] text-violet-500 uppercase mb-5">
            Failure Case Studies
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-[1.15] mb-5">
            失敗から学ぶ、<br />次の一手を磨く
          </h1>
          <p className="text-[15px] text-gray-500 leading-relaxed mb-8 max-w-lg mx-auto">
            実在する企業・事件の失敗事例を推理しながら、<br className="hidden sm:block" />
            意思決定力を鍛える学習プラットフォーム
          </p>
          <a
            href="#cases"
            className="inline-flex items-center gap-2 bg-gray-900 text-white px-7 py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors"
          >
            ケースを見る
            <ArrowDown size={14} />
          </a>
        </div>
      </section>

      {/* ── 統計バー ── */}
      <div className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-3 divide-x divide-gray-200">
          {[
            { label: 'ケース数',       value: cases.length,      unit: '件' },
            { label: '累計推理投稿数', value: guessCount ?? 0,   unit: '件' },
            { label: 'カテゴリ',       value: uniqueIndustries,   unit: '業種' },
          ].map(s => (
            <div key={s.label} className="text-center px-2">
              <div className="text-2xl font-bold text-gray-900">
                {s.value.toLocaleString()}<span className="text-sm font-medium ml-0.5 text-gray-500">{s.unit}</span>
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 業界フォロー登録バナー ── */}
      <WatchlistBanner />

      {/* ── ケース一覧 ── */}
      <main id="cases" className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <CaseList cases={cases} />
      </main>
    </>
  );
}
