import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="max-w-lg mx-auto px-4 py-24 text-center">
      <p className="text-4xl font-bold text-gray-200">404</p>
      <p className="mt-4 text-base font-semibold text-gray-700">ページが見つかりません</p>
      <p className="mt-2 text-sm text-gray-500">お探しのケースは存在しないか、削除された可能性があります。</p>
      <Link
        href="/"
        className="mt-8 inline-block text-sm text-gray-500 hover:text-gray-800 underline-offset-2 hover:underline transition-colors"
      >
        ← ケース一覧に戻る
      </Link>
    </main>
  );
}
