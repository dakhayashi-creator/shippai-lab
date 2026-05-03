'use client';

import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { FileText } from 'lucide-react';
import type { Case, UserPost, PostCategory } from '@/types';

// ── 型 ──────────────────────────────────────────────────────────

interface Pattern      { rank: number; pattern: string; count: number; description: string }
interface Issue        { issue: string; description: string; industries: string[] }
interface Recommendation { title: string; body: string }

interface LocalResult {
  top5_patterns: Pattern[];
  structural_issues: Issue[];
  recommendations: Recommendation[];
  common_keywords: { keyword: string; industries: string[]; crossCount: number }[];
}

// ── 定数 ────────────────────────────────────────────────────────

const BAR_COLOR = '#6366f1';
const DIFF_LABELS: Record<string, string> = { easy: '初級', medium: '中級', hard: '上級' };
const DIFF_COLORS: Record<string, string> = { easy: '#10b981', medium: '#f59e0b', hard: '#f43f5e' };
const CAT_COLORS: Record<PostCategory, string> = {
  仕事: '#6366f1', 恋愛: '#f43f5e', 日常: '#10b981', その他: '#9ca3af',
};

const ROOT_CAUSE_DESCRIPTIONS: Record<string, string> = {
  情報共有不足:           '重要情報が組織内で伝達されず、判断ミスや見落としを引き起こすパターン',
  確認プロセスの欠如:     '実行前の確認・検証が省略または形骸化し、エラーが見逃されるパターン',
  リスク管理の欠如:       '潜在リスクの識別・評価・対策が不十分なまま進行するパターン',
  組織文化:               '沈黙・忖度・権威服従など問題を顕在化させにくい組織風土によるパターン',
  コミュニケーション不足: '関係者間の対話・報告・連携が不足し問題が拡大するパターン',
  意思決定の遅延:         '問題の早期認識後も適切な判断・行動が遅れ被害が拡大するパターン',
  ヒューマンエラー:       '疲労・焦り・思い込みなど人的要因による操作ミスや判断誤りのパターン',
  技術的負債:             '古いシステムや未対処問題の累積が予期しない障害を引き起こすパターン',
  標準化不足:             '手順・基準の文書化が不十分で個人依存の実務となるパターン',
  システム設計不備:       'UI・仕様の設計上の欠陥がヒューマンエラーを誘発するパターン',
  文化的差異の無視:       '異文化・商慣習への理解不足が海外展開の失敗を招くパターン',
  品質管理の問題:         '製品・サービスの品質確認プロセスが不十分なまま提供されるパターン',
  需要予測の失敗:         '市場・顧客ニーズの読み誤りが在庫・投資の失敗につながるパターン',
  コスト超過:             '予算管理の甘さや想定外リスクにより費用が著しく膨らむパターン',
  セキュリティ管理の欠如: '脆弱性対処の遅れや認証管理の不備が情報漏洩を招くパターン',
  工程管理の欠如:         'スケジュール・進捗管理が不十分で遅延・品質低下が起きるパターン',
};

// ── ローカル分析 ─────────────────────────────────────────────────

function computeLocalAnalysis(cases: Case[]): LocalResult {
  const tagCount: Record<string, number> = {};
  const tagIndustries: Record<string, Set<string>> = {};

  cases.forEach(c => {
    (c.root_causes ?? []).forEach(tag => {
      tagCount[tag] = (tagCount[tag] ?? 0) + 1;
      if (!tagIndustries[tag]) tagIndustries[tag] = new Set();
      tagIndustries[tag].add(c.industry);
    });
  });

  const top5_patterns: Pattern[] = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, count], i) => ({
      rank: i + 1,
      pattern: tag,
      count,
      description: ROOT_CAUSE_DESCRIPTIONS[tag] ?? `${count}件のケースで確認された失敗要因`,
    }));

  const structural_issues: Issue[] = Object.entries(tagIndustries)
    .filter(([, inds]) => inds.size >= 2)
    .sort((a, b) => b[1].size - a[1].size)
    .slice(0, 4)
    .map(([tag, inds]) => ({
      issue: tag,
      description: ROOT_CAUSE_DESCRIPTIONS[tag] ?? '複数業種に共通する構造的問題',
      industries: [...inds],
    }));

  const common_keywords = Object.entries(tagIndustries)
    .filter(([, inds]) => inds.size >= 2)
    .map(([keyword, inds]) => ({ keyword, industries: [...inds], crossCount: inds.size }))
    .sort((a, b) => b.crossCount - a.crossCount);

  const topTag = top5_patterns[0]?.pattern ?? '';
  const recommendations: Recommendation[] = [
    {
      title: `${topTag}への組織的対処`,
      body: `最頻出の失敗要因「${topTag}」は${top5_patterns[0]?.count ?? 0}件で確認されています。定期的なレビューサイクルと情報流通の仕組みを設計し、個人の注意力に頼らない構造を作ることが先決です。`,
    },
    {
      title: '業種横断の共通パターンに着目した予防策',
      body: `「${structural_issues.slice(0, 2).map(i => i.issue).join('」「')}」は複数業種に共通します。業界の枠を超えたベストプラクティスの参照や他業種事例の定期インプットが、自社特有の盲点を補う有効な手段です。`,
    },
    {
      title: '失敗の早期検知・エスカレーション文化の醸成',
      body: `組織文化・意思決定の遅延が上位に入っていることは、問題を早期に表面化させる心理的安全性の不足を示しています。インシデントを罰せず学びに変えるレトロスペクティブの定期実施を推奨します。`,
    },
  ];

  return { top5_patterns, structural_issues, recommendations, common_keywords };
}

// ── 集計ヘルパー ─────────────────────────────────────────────────

function countBy<T>(arr: T[], key: (item: T) => string) {
  const map: Record<string, number> = {};
  arr.forEach(item => { const k = key(item); map[k] = (map[k] ?? 0) + 1; });
  return Object.entries(map).map(([name, count]) => ({ name, count }));
}

function rootCauseRanking(cases: Case[]) {
  const map: Record<string, number> = {};
  cases.forEach(c => (c.root_causes ?? []).forEach(tag => { map[tag] = (map[tag] ?? 0) + 1; }));
  return Object.entries(map)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

// ── レポートHTML生成 ─────────────────────────────────────────────

function generateReportHtml(
  cases: Case[],
  posts: UserPost[],
  result: LocalResult,
  industryData: { name: string; count: number }[],
  rootData: { tag: string; count: number }[],
) {
  const now = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' });
  const totalLikes = posts.reduce((s, p) => s + p.likes_count, 0);

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<title>Shippai Lab 失敗分析レポート</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Hiragino Sans', sans-serif; color: #111; padding: 40px; font-size: 14px; line-height: 1.7; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  h2 { font-size: 16px; border-bottom: 2px solid #6366f1; padding-bottom: 6px; margin: 32px 0 16px; color: #4338ca; }
  .meta { color: #666; font-size: 12px; margin-bottom: 32px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
  .kpi { background: #f5f3ff; border-radius: 12px; padding: 16px; text-align: center; }
  .kpi .num { font-size: 28px; font-weight: bold; color: #6366f1; }
  .kpi .label { font-size: 11px; color: #666; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th, td { border: 1px solid #e5e7eb; padding: 8px 12px; text-align: left; font-size: 12px; }
  th { background: #f9fafb; font-weight: 600; }
  ul { padding-left: 20px; }
  li { margin-bottom: 8px; }
  .bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .bar-label { width: 80px; font-size: 12px; color: #444; text-align: right; }
  .bar-track { flex: 1; background: #e5e7eb; border-radius: 4px; height: 14px; }
  .bar-fill { background: #6366f1; border-radius: 4px; height: 14px; }
  .bar-val { width: 30px; font-size: 12px; color: #444; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
<h1>Shippai Lab 失敗分析レポート</h1>
<p class="meta">生成日：${now} ／ ケース総数：${cases.length}件 ／ コミュニティ投稿：${posts.length}件</p>

<h2>KPI サマリー</h2>
<div class="kpi-grid">
  <div class="kpi"><div class="num">${cases.length}</div><div class="label">ケース総数</div></div>
  <div class="kpi"><div class="num">${posts.length}</div><div class="label">コミュニティ投稿</div></div>
  <div class="kpi"><div class="num">${totalLikes}</div><div class="label">いいね総数</div></div>
  <div class="kpi"><div class="num">${new Set(cases.map(c => c.industry)).size}</div><div class="label">対象業種数</div></div>
</div>

<h2>業種別ケース数</h2>
${industryData.map(d => {
  const pct = Math.round((d.count / cases.length) * 100);
  return `<div class="bar-row"><div class="bar-label">${d.name}</div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><div class="bar-val">${d.count}件</div></div>`;
}).join('')}

<h2>根本原因タグ TOP8</h2>
<table>
  <thead><tr><th>タグ</th><th>件数</th></tr></thead>
  <tbody>${rootData.map(d => `<tr><td>${d.tag}</td><td>${d.count}</td></tr>`).join('')}</tbody>
</table>

<h2>失敗パターン TOP5</h2>
<table>
  <thead><tr><th>順位</th><th>パターン</th><th>件数</th><th>説明</th></tr></thead>
  <tbody>${result.top5_patterns.map(p => `<tr><td>${p.rank}</td><td>${p.pattern}</td><td>${p.count}件</td><td>${p.description}</td></tr>`).join('')}</tbody>
</table>

<h2>業種横断の構造的問題</h2>
<ul>${result.structural_issues.map(i => `<li><strong>${i.issue}</strong>：${i.description}（対象業種：${i.industries.join('、')}）</li>`).join('')}</ul>

<h2>経営への提言</h2>
<ul>${result.recommendations.map(r => `<li><strong>${r.title}</strong>：${r.body}</li>`).join('')}</ul>

<script>window.print();</script>
</body>
</html>`;
}

// ── メインコンポーネント ─────────────────────────────────────────

interface Props {
  cases: Case[];
  posts: UserPost[];
}

export function AnalyticsClient({ cases, posts }: Props) {
  const result = useMemo(() => computeLocalAnalysis(cases), [cases]);
  const industryData = useMemo(() => countBy(cases, c => c.industry).sort((a, b) => b.count - a.count), [cases]);
  const diffData = useMemo(() => countBy(cases, c => c.difficulty).map(d => ({
    ...d,
    label: DIFF_LABELS[d.name] ?? d.name,
    fill: DIFF_COLORS[d.name] ?? '#9ca3af',
  })), [cases]);
  const rootData = useMemo(() => rootCauseRanking(cases), [cases]);
  const catData = useMemo(() => countBy(posts, p => p.category), [posts]);
  const totalLikes = posts.reduce((s, p) => s + p.likes_count, 0);

  const openReport = () => {
    const html = generateReportHtml(cases, posts, result, industryData, rootData);
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); }
  };

  return (
    <div className="space-y-16">

      {/* ── セクション1: 統計・可視化 ── */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-6">失敗パターンの統計</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'ケース総数', value: cases.length, unit: '件' },
            { label: 'コミュニティ投稿', value: posts.length, unit: '件' },
            { label: 'いいね総数', value: totalLikes, unit: '' },
            { label: '対象業種', value: new Set(cases.map(c => c.industry)).size, unit: '種' },
          ].map(k => (
            <div key={k.label} className="bg-indigo-50 rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-indigo-600">{k.value}<span className="text-base ml-0.5">{k.unit}</span></div>
              <div className="text-xs text-gray-500 mt-1">{k.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">業種別ケース数</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={industryData} layout="vertical" margin={{ left: 8, right: 16 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="count" fill={BAR_COLOR} radius={[0, 6, 6, 0]} label={{ position: 'right', fontSize: 11 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">難易度分布</p>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={diffData} dataKey="count" nameKey="label"
                  cx="50%" cy="50%" outerRadius={80}
                  label={({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`}
                  labelLine={false}
                >
                  {diffData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-8">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">根本原因タグ 頻出ランキング</p>
          <div className="space-y-2">
            {rootData.map((d, i) => {
              const pct = Math.round((d.count / cases.length) * 100);
              return (
                <div key={d.tag} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-5 text-right">{i + 1}</span>
                  <span className="text-sm text-gray-700 w-36 truncate">{d.tag}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full bg-indigo-400 transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-500 w-16 text-right">{d.count}件 / {pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {posts.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">コミュニティ投稿 カテゴリ分布</p>
            <div className="grid grid-cols-2 gap-3">
              {catData.map(d => {
                const pct = Math.round((d.count / posts.length) * 100);
                const color = CAT_COLORS[d.name as PostCategory] ?? '#9ca3af';
                return (
                  <div key={d.name} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                    <span className="text-sm text-gray-700 flex-1">{d.name}</span>
                    <span className="text-sm font-semibold" style={{ color }}>{d.count}件</span>
                    <span className="text-xs text-gray-400">({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ── セクション2: 失敗パターン分析 ── */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-6">失敗パターン分析</h2>

        <div className="space-y-6">
          {/* TOP5パターン */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">最も多い失敗パターン TOP5</p>
            <div className="space-y-3">
              {result.top5_patterns.map(p => (
                <div key={p.rank} className="flex gap-4 items-start">
                  <div className="w-7 h-7 shrink-0 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">{p.rank}</div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-gray-900">{p.pattern}</span>
                      <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{p.count}件</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{p.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 業種横断の構造的問題 */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">業種横断の構造的問題</p>
            <div className="space-y-3">
              {result.structural_issues.map((issue, i) => (
                <div key={i} className="bg-amber-50 rounded-xl px-4 py-3">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-amber-900">{issue.issue}</span>
                    <div className="flex gap-1 flex-wrap justify-end">
                      {issue.industries.map(ind => (
                        <span key={ind} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{ind}</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">{issue.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 共通キーワード */}
          {result.common_keywords.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-2xl p-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">ケース間の共通キーワード</p>
              <div className="flex flex-wrap gap-2">
                {result.common_keywords.map(kw => (
                  <span
                    key={kw.keyword}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border"
                    style={{
                      background: `hsl(245, ${40 + kw.crossCount * 10}%, ${96 - kw.crossCount * 3}%)`,
                      borderColor: `hsl(245, ${40 + kw.crossCount * 10}%, ${82 - kw.crossCount * 3}%)`,
                      color: `hsl(245, 60%, ${30 + (5 - kw.crossCount) * 5}%)`,
                    }}
                  >
                    {kw.keyword}
                    <span className="opacity-60">{kw.crossCount}業種</span>
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-3">※ 2業種以上に共通して現れる根本原因タグ。濃いほど多業種に共通。</p>
            </div>
          )}

          {/* 経営への提言 */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">経営への提言</p>
            <div className="space-y-3">
              {result.recommendations.map((rec, i) => (
                <div key={i} className="flex gap-3 items-start bg-emerald-50 rounded-xl px-4 py-3">
                  <div className="w-6 h-6 shrink-0 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">{i + 1}</div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-900 mb-0.5">{rec.title}</p>
                    <p className="text-xs text-emerald-800 leading-relaxed">{rec.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── セクション3: レポート出力 ── */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-6">コンサル向けレポート出力</h2>
        <div className="bg-gray-50 rounded-2xl p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-medium text-gray-800 mb-1">HTMLレポートを生成</p>
            <p className="text-xs text-gray-500">
              全ケースサマリー・業種別統計・根本原因TOP8・失敗パターン分析を含むHTMLレポートを新規タブで開きます。
              ブラウザの印刷（Ctrl+P）でPDF出力できます。
            </p>
          </div>
          <button
            onClick={openReport}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors shrink-0"
          >
            <FileText size={15} />
            レポートを生成
          </button>
        </div>

        <div className="mt-6 bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">全ケース一覧</p>
          </div>
          <div className="divide-y divide-gray-50">
            {cases.map(c => (
              <div key={c.id} className="px-6 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                <span className="text-xs text-gray-400 w-12">{c.industry}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  c.difficulty === 'hard'   ? 'bg-rose-50 text-rose-600' :
                  c.difficulty === 'medium' ? 'bg-amber-50 text-amber-600' :
                  'bg-emerald-50 text-emerald-600'
                }`}>
                  {DIFF_LABELS[c.difficulty] ?? c.difficulty}
                </span>
                <span className="text-sm text-gray-800 flex-1 truncate">{c.title}</span>
                <div className="hidden sm:flex gap-1 flex-wrap justify-end max-w-xs">
                  {(c.root_causes ?? []).slice(0, 2).map(tag => (
                    <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
