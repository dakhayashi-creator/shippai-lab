import Image from 'next/image';
import Link from 'next/link';
import type { Case, Difficulty, Industry } from '@/types';
import { DIFFICULTY_LABELS } from '@/types';

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  easy:   'bg-emerald-500/90 text-white',
  medium: 'bg-amber-500/90 text-white',
  hard:   'bg-rose-500/90 text-white',
};

const INDUSTRY_STYLES: Record<Industry, string> = {
  IT:       'bg-blue-500/90 text-white',
  製造:     'bg-orange-500/90 text-white',
  金融:     'bg-purple-500/90 text-white',
  医療:     'bg-teal-500/90 text-white',
  小売:     'bg-pink-500/90 text-white',
  建設:     'bg-yellow-500/90 text-white',
  芸能:     'bg-fuchsia-500/90 text-white',
  海外:     'bg-cyan-500/90 text-white',
  日常:     'bg-lime-500/90 text-white',
  ベンチャー: 'bg-violet-500/90 text-white',
};

// 画像がない場合の業種別グラデーション
const INDUSTRY_GRAD: Record<Industry, string> = {
  IT:   'from-blue-900 to-blue-700',
  製造: 'from-orange-900 to-orange-700',
  金融: 'from-purple-900 to-purple-700',
  医療: 'from-teal-900 to-teal-700',
  小売: 'from-pink-900 to-pink-700',
  建設: 'from-yellow-900 to-yellow-700',
  芸能: 'from-fuchsia-900 to-fuchsia-700',
  海外: 'from-cyan-900 to-cyan-700',
  日常:     'from-lime-900 to-lime-700',
  ベンチャー: 'from-violet-900 to-violet-700',
};

export function CaseCard({ case: c }: { case: Case }) {
  const grad = INDUSTRY_GRAD[c.industry as Industry] ?? 'from-gray-800 to-gray-600';

  return (
    <Link href={`/cases/${c.id}`} className="group block h-full">
      <article className="bg-white border border-gray-100 rounded-2xl overflow-hidden
        hover:border-gray-200 hover:shadow-xl hover:shadow-gray-100/80
        hover:scale-[1.02] transition-all duration-200 cursor-pointer h-full flex flex-col">

        {/* 画像エリア（16:9） */}
        <div className="relative w-full aspect-video overflow-hidden">
          {c.image_url ? (
            <Image
              src={c.image_url}
              alt={c.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${grad} flex items-center justify-center`}>
              <span className="text-white/20 text-6xl font-bold select-none">
                {c.industry.slice(0, 1)}
              </span>
            </div>
          )}
          {/* 下グラデーション */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          {/* バッジ（画像上オーバーレイ） */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm ${INDUSTRY_STYLES[c.industry as Industry] ?? 'bg-gray-700/80 text-white'}`}>
              {c.industry}
            </span>
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm ${DIFFICULTY_STYLES[c.difficulty as Difficulty]}`}>
              {DIFFICULTY_LABELS[c.difficulty as Difficulty]}
            </span>
          </div>
        </div>

        {/* テキストエリア */}
        <div className="p-5 flex flex-col flex-1">
          <h2 className="text-sm font-semibold text-gray-900 leading-snug flex-1 mb-3">
            {c.title}
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
            {c.intro}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-violet-500 font-medium group-hover:text-violet-700 transition-colors">
              推理する
            </span>
            <span className="text-xs text-gray-300 group-hover:text-gray-400 transition-colors">→</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
