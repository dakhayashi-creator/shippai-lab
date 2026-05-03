import { createClient } from '@/lib/supabase';
import { AnalyticsClient } from '@/components/AnalyticsClient';
import type { Case, UserPost } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '失敗分析 | Shippai Lab',
  description: '失敗事例の統計・可視化・AI分析・レポート出力',
};

export const revalidate = 60;

export default async function AnalyticsPage() {
  const supabase = createClient();

  const [{ data: casesRaw }, { data: postsRaw }] = await Promise.all([
    supabase.from('cases').select('id, title, industry, difficulty, root_causes, framework_analysis').order('created_at'),
    supabase.from('user_posts').select('id, category, likes_count, created_at'),
  ]);

  const cases = (casesRaw ?? []) as unknown as Case[];
  const posts = (postsRaw ?? []) as unknown as UserPost[];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">失敗分析ダッシュボード</h1>
        <p className="text-sm text-gray-500">失敗事例の統計・パターン分析・AI洞察・レポート出力</p>
      </div>
      <AnalyticsClient cases={cases} posts={posts} />
    </main>
  );
}
