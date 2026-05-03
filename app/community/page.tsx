import type { Metadata } from 'next';
import { CommunityBoard } from '@/components/CommunityBoard';

export const metadata: Metadata = {
  title: 'みんなの失敗 | Shippai Lab',
  description: '失敗を共有して、みんなで学び合うコミュニティ',
};

export default function CommunityPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">みんなの失敗</h1>
        <p className="mt-1.5 text-sm text-gray-500">
          あなたの失敗を共有して、みんなで学び合おう
        </p>
      </div>
      <CommunityBoard />
    </main>
  );
}
