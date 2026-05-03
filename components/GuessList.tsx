import type { Guess } from '@/types';

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'たった今';
  if (diffMin < 60) return `${diffMin}分前`;
  if (diffHour < 24) return `${diffHour}時間前`;
  if (diffDay < 7) return `${diffDay}日前`;
  return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function GuessList({ guesses }: { guesses: Guess[] }) {
  const withContent = guesses.filter(g => g.content && g.content.trim().length > 0);

  if (withContent.length === 0) {
    return (
      <div className="text-center py-10 border border-dashed border-gray-200 rounded-xl">
        <p className="text-sm text-gray-400">まだ推理の投稿はありません</p>
        <p className="text-xs text-gray-300 mt-1">最初の投稿者になりましょう！</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        みんなの推理{' '}
        <span className="text-gray-400 font-normal">（{withContent.length}件）</span>
      </h3>
      <div className="space-y-3">
        {withContent.map(g => (
          <div key={g.id} className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{g.content}</p>
            <p className="mt-2 text-xs text-gray-400">{timeAgo(g.created_at)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
