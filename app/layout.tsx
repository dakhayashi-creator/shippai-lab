import type { Metadata } from 'next';
import './globals.css';
import { NavLinks } from '@/components/NavLinks';
import { SearchBar } from '@/components/SearchBar';

export const metadata: Metadata = {
  title: 'Shippai Lab | 失敗から学ぶ推理型学習',
  description: '実際の失敗事例を読み、根本原因を推理して、解説から深く学ぶプラットフォーム',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full flex flex-col bg-white text-gray-900 antialiased">
        <header className="border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur-sm z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <a href="/" className="text-base font-bold text-gray-900 tracking-tight hover:opacity-70 transition-opacity">
              Shippai Lab
            </a>
            <div className="flex items-center gap-1">
              <NavLinks />
              <div className="w-px h-4 bg-gray-200 mx-1 hidden sm:block" />
              <SearchBar />
            </div>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-gray-100 py-6 mt-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-xs text-gray-400">
            © 2024 Shippai Lab — すべての失敗事例はフィクションです
          </div>
        </footer>
      </body>
    </html>
  );
}
