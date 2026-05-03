import { createClient } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { CaseDetail } from '@/components/CaseDetail';
import type { Case, Difficulty, Industry } from '@/types';
import { DIFFICULTY_LABELS } from '@/types';

interface Props {
  params: Promise<{ id: string }>;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  easy: 'bg-emerald-50 text-emerald-700',
  medium: 'bg-amber-50 text-amber-700',
  hard: 'bg-rose-50 text-rose-700',
};

const INDUSTRY_STYLES: Record<Industry, string> = {
  IT: 'bg-blue-50 text-blue-700',
  製造: 'bg-orange-50 text-orange-700',
  金融: 'bg-purple-50 text-purple-700',
  医療: 'bg-teal-50 text-teal-700',
  小売: 'bg-pink-50 text-pink-700',
  建設: 'bg-yellow-50 text-yellow-700',
  芸能: 'bg-fuchsia-50 text-fuchsia-700',
  海外: 'bg-cyan-50 text-cyan-700',
  日常:     'bg-lime-50 text-lime-700',
  ベンチャー: 'bg-violet-50 text-violet-700',
};

export default async function CasePage({ params }: Props) {
  const { id } = await params;

  const supabase = createClient();
  const { data } = await supabase
    .from('cases')
    .select('*')
    .eq('id', id)
    .single();

  if (!data) notFound();

  const caseItem = data as unknown as Case;
  const industry = caseItem.industry as Industry;
  const difficulty = caseItem.difficulty as Difficulty;

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mb-8 transition-colors"
      >
        ← ケース一覧
      </Link>

      {caseItem.image_url && (
        <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-gray-100 mb-8">
          <Image
            src={caseItem.image_url}
            alt={caseItem.title}
            fill
            className="object-cover"
            sizes="(max-width: 672px) 100vw, 672px"
            priority
          />
        </div>
      )}

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${INDUSTRY_STYLES[industry] ?? 'bg-gray-100 text-gray-600'}`}>
            {industry}
          </span>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${DIFFICULTY_STYLES[difficulty]}`}>
            {DIFFICULTY_LABELS[difficulty]}
          </span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">{caseItem.title}</h1>
      </div>

      <CaseDetail caseItem={caseItem} />
    </main>
  );
}
