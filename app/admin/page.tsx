'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { Trash2, Lock, LogIn } from 'lucide-react';
import type { UserPost, PostCategory, Watchlist } from '@/types';

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD ?? '';

const CATEGORY_STYLES: Record<PostCategory, string> = {
  仕事: 'bg-blue-50 text-blue-700',
  恋愛: 'bg-rose-50 text-rose-700',
  日常: 'bg-green-50 text-green-700',
  その他: 'bg-gray-100 text-gray-600',
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [posts, setPosts] = useState<UserPost[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  const supabase = createClient();

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from('user_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setPosts(data as UserPost[]);
    setIsLoading(false);
  }, [supabase]);

  const loadWatchlists = useCallback(async () => {
    setWatchlistLoading(true);
    const { data } = await supabase
      .from('watchlists')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setWatchlists(data as Watchlist[]);
    setWatchlistLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (authed) {
      loadPosts();
      loadWatchlists();
    }
  }, [authed, loadPosts, loadWatchlists]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthed(true);
      setAuthError('');
    } else {
      setAuthError('パスワードが違います');
    }
  };

  const handleDelete = async (post: UserPost) => {
    if (!confirm(`「${post.title}」を削除しますか？この操作は取り消せません。`)) return;
    setDeletingId(post.id);
    setDeleteError('');

    // Storage のメディアファイルを削除
    if (post.media_urls && post.media_urls.length > 0) {
      const baseUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/failure-media/`;
      const paths = post.media_urls.map(url => url.replace(baseUrl, ''));
      const { error: storageError } = await supabase.storage
        .from('failure-media')
        .remove(paths);
      if (storageError) {
        console.warn('Storage delete warning:', storageError.message);
      }
    }

    // DB レコード削除
    const { error } = await supabase
      .from('user_posts')
      .delete()
      .eq('id', post.id);

    if (error) {
      setDeleteError(`削除に失敗しました: ${error.message}`);
    } else {
      setPosts(prev => prev.filter(p => p.id !== post.id));
    }
    setDeletingId(null);
  };

  if (!authed) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-sm mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Lock size={18} className="text-gray-700" />
            <h1 className="text-lg font-bold text-gray-900">管理者ログイン</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">パスワード</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="管理者パスワードを入力"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                autoFocus
              />
            </div>
            {authError && <p className="text-xs text-rose-500">{authError}</p>}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors"
            >
              <LogIn size={15} />
              ログイン
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-bold text-gray-900">管理者パネル</h1>
        <button
          onClick={() => setAuthed(false)}
          className="text-xs text-gray-400 hover:text-gray-700 transition-colors"
        >
          ログアウト
        </button>
      </div>

      {/* 業界フォロー登録者一覧 */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            業界フォロー登録者
            <span className="ml-2 text-sm font-normal text-gray-500">（{watchlists.length}件）</span>
          </h2>
          <button
            onClick={loadWatchlists}
            className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          >
            更新
          </button>
        </div>

        {watchlistLoading ? (
          <div className="text-center py-10 text-sm text-gray-400">読み込み中…</div>
        ) : watchlists.length === 0 ? (
          <div className="text-center py-10 text-sm text-gray-400">登録者がいません</div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-[1fr_auto_auto] text-xs font-semibold text-gray-400 uppercase tracking-widest px-5 py-3 border-b border-gray-50 gap-4">
              <span>メールアドレス</span>
              <span>登録業界</span>
              <span>登録日</span>
            </div>
            <div className="divide-y divide-gray-50">
              {watchlists.map(w => (
                <div key={w.id} className="grid grid-cols-[1fr_auto_auto] px-5 py-3 gap-4 items-center hover:bg-gray-50 transition-colors">
                  <span className="text-sm text-gray-800 truncate">{w.email}</span>
                  <div className="flex gap-1 flex-wrap justify-end">
                    {(w.industries ?? []).map(ind => (
                      <span key={ind} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{ind}</span>
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{formatDate(w.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* コミュニティ投稿管理 */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">
            コミュニティ投稿管理
            <span className="ml-2 text-sm font-normal text-gray-500">
              （{posts.length}件）
            </span>
          </h2>
          <button
            onClick={loadPosts}
            className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          >
            更新
          </button>
        </div>

        {deleteError && (
          <div className="mb-4 p-3 bg-rose-50 text-rose-700 text-sm rounded-xl">
            {deleteError}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-20 text-sm text-gray-400">読み込み中…</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-sm text-gray-400">投稿がありません</div>
        ) : (
          <div className="space-y-3">
            {posts.map(post => (
              <div
                key={post.id}
                className="bg-white border border-gray-100 rounded-2xl p-4 hover:border-gray-200 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_STYLES[post.category as PostCategory] ?? 'bg-gray-100 text-gray-600'}`}>
                        {post.category}
                      </span>
                      <span className="text-xs text-gray-600 font-medium">{post.nickname}</span>
                      <span className="text-xs text-gray-400">{formatDate(post.created_at)}</span>
                      {post.media_urls && post.media_urls.length > 0 && (
                        <span className="text-xs text-blue-500">
                          📎 {post.media_urls.length}件のメディア
                        </span>
                      )}
                      <span className="text-xs text-gray-400">❤️ {post.likes_count}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-1 leading-snug truncate">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                      {post.content}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(post)}
                    disabled={deletingId === post.id}
                    className="shrink-0 flex items-center gap-1.5 text-xs px-3 py-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors disabled:opacity-50"
                    aria-label="削除"
                  >
                    <Trash2 size={13} />
                    {deletingId === post.id ? '削除中…' : '削除'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
