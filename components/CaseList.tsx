'use client';

import { useState } from 'react';
import type { Case, Difficulty, Industry } from '@/types';
import { FilterBar } from './FilterBar';
import { CaseCard } from './CaseCard';

export function CaseList({ cases }: { cases: Case[] }) {
  const [industry, setIndustry] = useState<Industry | 'all'>('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');

  const filtered = cases.filter(c => {
    if (industry !== 'all' && c.industry !== industry) return false;
    if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
    return true;
  });

  return (
    <div>
      <FilterBar
        selectedIndustry={industry}
        selectedDifficulty={difficulty}
        onIndustryChange={setIndustry}
        onDifficultyChange={setDifficulty}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-400 col-span-full text-center py-16">
            該当するケースが見つかりません
          </p>
        ) : (
          filtered.map(c => <CaseCard key={c.id} case={c} />)
        )}
      </div>

      {filtered.length > 0 && (
        <p className="mt-5 text-xs text-gray-400 text-right">{filtered.length}件のケース</p>
      )}
    </div>
  );
}
