'use client';

import type { Difficulty, Industry } from '@/types';
import { DIFFICULTY_LABELS, INDUSTRIES } from '@/types';

interface Props {
  selectedIndustry: Industry | 'all';
  selectedDifficulty: Difficulty | 'all';
  onIndustryChange: (v: Industry | 'all') => void;
  onDifficultyChange: (v: Difficulty | 'all') => void;
}

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-100 ${
        active
          ? 'bg-gray-900 text-white border-gray-900'
          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
      }`}
    >
      {label}
    </button>
  );
}

export function FilterBar({
  selectedIndustry,
  selectedDifficulty,
  onIndustryChange,
  onDifficultyChange,
}: Props) {
  const difficulties: (Difficulty | 'all')[] = ['all', 'easy', 'medium', 'hard'];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 w-8 shrink-0">業種</span>
        <Chip label="すべて" active={selectedIndustry === 'all'} onClick={() => onIndustryChange('all')} />
        {INDUSTRIES.map(ind => (
          <Chip key={ind} label={ind} active={selectedIndustry === ind} onClick={() => onIndustryChange(ind)} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 w-8 shrink-0">難易度</span>
        {difficulties.map(diff => (
          <Chip
            key={diff}
            label={diff === 'all' ? 'すべて' : DIFFICULTY_LABELS[diff]}
            active={selectedDifficulty === diff}
            onClick={() => onDifficultyChange(diff)}
          />
        ))}
      </div>
    </div>
  );
}
