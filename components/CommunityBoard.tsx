'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Heart, Upload, X, Play, ImageIcon } from 'lucide-react';
import type { UserPost, PostCategory } from '@/types';

const CATEGORIES: PostCategory[] = ['仕事', '恋愛', '日常', 'その他'];

const CATEGORY_STYLES: Record<PostCategory, string> = {
  仕事: 'bg-blue-50 text-blue-700',
  恋愛: 'bg-rose-50 text-rose-700',
  日常: 'bg-green-50 text-green-700',
  その他: 'bg-gray-100 text-gray-600',
};

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_FILES = 3;

function getOrCreateSessionId(): string {
  const KEY = 'shippai_session_id';
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'たった今';
  if (mins < 60) return `${mins}分前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}時間前`;
  return `${Math.floor(hours / 24)}日前`;
}

interface MediaFile {
  file: File;
  previewUrl: string;
  type: 'image' | 'video';
}

function MediaPreviewGrid({ mediaUrls, mediaTypes }: { mediaUrls: string[]; mediaTypes: string[] }) {
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);

  if (!mediaUrls || mediaUrls.length === 0) return null;

  const count = mediaUrls.length;
  const gridClass =
    count === 1 ? 'grid-cols-1' :
    count === 2 ? 'grid-cols-2' :
    'grid-cols-2';

  return (
    <div className={`grid ${gridClass} gap-1.5 mt-3 rounded-xl overflow-hidden`}>
      {mediaUrls.map((url, i) => {
        const isVideo = mediaTypes[i]?.startsWith('video/');
        if (isVideo) {
          return (
            <div key={i} className="relative bg-black rounded-xl overflow-hidden aspect-video">
              {playingIdx === i ? (
                <video
                  src={url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                  onEnded={() => setPlayingIdx(null)}
                />
              ) : (
                <>
                  <video src={url} className="w-full h-full object-cover opacity-70" preload="metadata" />
                  <button
                    onClick={() => setPlayingIdx(i)}
                    className="absolute inset-0 flex items-center justify-center"
                    aria-label="動画を再生"
                  >
                    <span className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-md">
                      <Play size={20} className="text-gray-900 ml-1" fill="currentColor" />
                    </span>
                  </button>
                </>
              )}
            </div>
          );
        }
        return (
          <div key={i} className={`rounded-xl overflow-hidden ${count === 3 && i === 2 ? 'col-span-2' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`添付画像${i + 1}`} className="w-full h-40 object-cover" loading="lazy" />
          </div>
        );
      })}
    </div>
  );
}

export function CommunityBoard() {
  const supabase = useRef(createClient()).current;

  const [posts, setPosts] = useState<UserPost[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<PostCategory | 'all'>('all');
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [nickname, setNickname] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<PostCategory>('仕事');
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadProgress, setUploadProgress] = useState('');

  const sessionIdRef = useRef('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const loadPosts = useCallback(async () => {
    const { data } = await supabase
      .from('user_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setPosts(data as UserPost[]);
  }, [supabase]);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    sessionIdRef.current = sid;

    loadPosts();

    supabase
      .from('post_likes')
      .select('post_id')
      .eq('session_id', sid)
      .then(({ data }) => {
        if (data) setLikedIds(new Set(data.map((d) => d.post_id)));
      });

    const channel = supabase
      .channel('community-posts')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_posts' },
        loadPosts
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase, loadPosts]);

  const validateAndAddFiles = (files: FileList | File[]) => {
    const arr = Array.from(files);
    const newFiles: MediaFile[] = [];
    const errors: string[] = [];

    for (const file of arr) {
      if (mediaFiles.length + newFiles.length >= MAX_FILES) {
        errors.push(`最大${MAX_FILES}ファイルまでです`);
        break;
      }
      if (IMAGE_TYPES.includes(file.type)) {
        if (file.size > MAX_IMAGE_SIZE) {
          errors.push(`${file.name}: 画像は5MB以下にしてください`);
          continue;
        }
        newFiles.push({ file, previewUrl: URL.createObjectURL(file), type: 'image' });
      } else if (VIDEO_TYPES.includes(file.type)) {
        if (file.size > MAX_VIDEO_SIZE) {
          errors.push(`${file.name}: 動画は50MB以下にしてください`);
          continue;
        }
        newFiles.push({ file, previewUrl: URL.createObjectURL(file), type: 'video' });
      } else {
        errors.push(`${file.name}: 非対応のファイル形式です`);
      }
    }

    if (errors.length > 0) setFormError(errors.join(' / '));
    if (newFiles.length > 0) setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const removeMediaFile = (idx: number) => {
    setMediaFiles(prev => {
      URL.revokeObjectURL(prev[idx].previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!dropZoneRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setFormError('');
    validateAndAddFiles(e.dataTransfer.files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormError('');
      validateAndAddFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !title.trim()) {
      setFormError('ニックネームとタイトルを入力してください');
      return;
    }
    if (content.trim().length < 10) {
      setFormError('本文を10文字以上入力してください');
      return;
    }
    setIsSubmitting(true);
    setFormError('');

    const uploadedUrls: string[] = [];
    const uploadedTypes: string[] = [];

    for (let i = 0; i < mediaFiles.length; i++) {
      const mf = mediaFiles[i];
      const ext = mf.file.name.split('.').pop() ?? 'bin';
      const path = `${Date.now()}_${crypto.randomUUID()}.${ext}`;
      setUploadProgress(`ファイルをアップロード中… (${i + 1}/${mediaFiles.length})`);

      const { data, error } = await supabase.storage
        .from('failure-media')
        .upload(path, mf.file, { contentType: mf.file.type });

      if (error || !data) {
        setFormError('ファイルのアップロードに失敗しました');
        setIsSubmitting(false);
        setUploadProgress('');
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('failure-media')
        .getPublicUrl(data.path);

      uploadedUrls.push(publicUrl);
      uploadedTypes.push(mf.file.type);
    }

    setUploadProgress('');

    const { error } = await supabase.from('user_posts').insert({
      nickname: nickname.trim(),
      title: title.trim(),
      content: content.trim(),
      category,
      media_urls: uploadedUrls,
      media_types: uploadedTypes,
    });

    if (error) {
      setFormError('投稿に失敗しました。もう一度お試しください。');
    } else {
      setNickname('');
      setTitle('');
      setContent('');
      setCategory('仕事');
      mediaFiles.forEach(mf => URL.revokeObjectURL(mf.previewUrl));
      setMediaFiles([]);
      setShowForm(false);
      await loadPosts();
    }
    setIsSubmitting(false);
  };

  const toggleLike = async (postId: string) => {
    const sid = sessionIdRef.current;
    if (!sid) return;
    const isLiked = likedIds.has(postId);

    if (isLiked) {
      setLikedIds(prev => { const n = new Set(prev); n.delete(postId); return n; });
      setPosts(prev =>
        prev.map(p => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count - 1) } : p)
      );
      await supabase.from('post_likes').delete()
        .eq('post_id', postId)
        .eq('session_id', sid);
    } else {
      setLikedIds(prev => new Set(prev).add(postId));
      setPosts(prev =>
        prev.map(p => p.id === postId ? { ...p, likes_count: p.likes_count + 1 } : p)
      );
      await supabase.from('post_likes').insert({ post_id: postId, session_id: sid });
    }
  };

  const filtered = filter === 'all' ? posts : posts.filter(p => p.category === filter);

  return (
    <div>
      {/* フィルター & 投稿ボタン */}
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {(['all', ...CATEGORIES] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                filter === cat
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat === 'all' ? 'すべて' : cat}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="text-sm px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-700 transition-colors shrink-0"
        >
          {showForm ? 'キャンセル' : '+ 投稿する'}
        </button>
      </div>

      {/* 投稿フォーム */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-2xl p-6 mb-6 space-y-4 animate-fade-in">
          <h2 className="text-sm font-semibold text-gray-900">失敗を投稿する</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">ニックネーム</label>
              <input
                type="text"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                maxLength={30}
                placeholder="例：匿名の会社員"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">カテゴリ</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as PostCategory)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">タイトル</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={100}
              placeholder="例：プレゼン直前にPCが壊れた話"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">本文（10文字以上）</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={4}
              placeholder="どんな失敗をして、何を学びましたか？"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none leading-relaxed"
            />
          </div>

          {/* メディアアップロードエリア */}
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">
              画像・動画（任意、最大{MAX_FILES}ファイル）
            </label>
            <div
              ref={dropZoneRef}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => mediaFiles.length < MAX_FILES && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-gray-900 bg-gray-100'
                  : mediaFiles.length >= MAX_FILES
                  ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                  : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
              }`}
            >
              <Upload size={20} className="mx-auto mb-1.5 text-gray-400" />
              <p className="text-xs text-gray-500">
                {mediaFiles.length >= MAX_FILES
                  ? `最大${MAX_FILES}ファイルに達しました`
                  : 'ドラッグ&ドロップ、またはクリックしてファイルを選択'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                画像 jpg/png/gif/webp (最大5MB) · 動画 mp4/mov (最大50MB)
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept={[...IMAGE_TYPES, ...VIDEO_TYPES].join(',')}
              multiple
              className="hidden"
              onChange={handleFileInput}
            />

            {/* プレビュー */}
            {mediaFiles.length > 0 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {mediaFiles.map((mf, i) => (
                  <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 group">
                    {mf.type === 'image' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={mf.previewUrl} alt="プレビュー" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-800">
                        <Play size={20} className="text-white" fill="white" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={ev => { ev.stopPropagation(); removeMediaFile(i); }}
                      className="absolute top-0.5 right-0.5 w-5 h-5 bg-gray-900/70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="削除"
                    >
                      <X size={10} className="text-white" />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/40 px-1 py-0.5">
                      {mf.type === 'image'
                        ? <ImageIcon size={8} className="text-white mx-auto" />
                        : <Play size={8} className="text-white mx-auto" />
                      }
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formError && <p className="text-xs text-rose-500">{formError}</p>}
          {uploadProgress && <p className="text-xs text-blue-500">{uploadProgress}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gray-900 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? (uploadProgress || '投稿中…') : '投稿する'}
          </button>
        </form>
      )}

      {/* 投稿一覧 */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-sm text-gray-400">
          {posts.length === 0
            ? 'まだ投稿がありません。最初に投稿してみましょう！'
            : '該当するカテゴリの投稿がありません'}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(post => (
            <article key={post.id} className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-gray-200 transition-colors">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_STYLES[post.category as PostCategory]}`}>
                  {post.category}
                </span>
                <span className="text-xs text-gray-600 font-medium">{post.nickname}</span>
                <span className="text-xs text-gray-300">·</span>
                <span className="text-xs text-gray-400">{formatRelativeTime(post.created_at)}</span>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-2 leading-snug">{post.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{post.content}</p>
              <MediaPreviewGrid
                mediaUrls={post.media_urls ?? []}
                mediaTypes={post.media_types ?? []}
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-1.5 text-sm transition-colors ${
                    likedIds.has(post.id)
                      ? 'text-rose-500'
                      : 'text-gray-400 hover:text-rose-400'
                  }`}
                  aria-label={likedIds.has(post.id) ? 'いいね取り消し' : 'いいね'}
                >
                  <Heart
                    size={16}
                    className={likedIds.has(post.id) ? 'fill-current' : ''}
                  />
                  <span>{post.likes_count}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
