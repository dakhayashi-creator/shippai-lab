'use client';

import { useState, useEffect, useRef } from 'react';
import type { Case, Guess, Term, Choice, CaseReference } from '@/types';
import { GuessList } from './GuessList';
import { FrameworkAnalysisView } from './FrameworkAnalysis';
import { ExternalLink, Search, Check } from 'lucide-react';

// ── 用語ポップアップ ─────────────────────────────────────────

function TermPopup({ word, desc }: { word: string; desc: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  return (
    <span ref={ref} className="relative inline-block">
      <span
        className="underline decoration-dotted decoration-blue-400 text-blue-700 cursor-help"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={e => { e.stopPropagation(); setOpen(v => !v); }}
      >
        {word}
      </span>
      {open && (
        <span
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 bg-gray-900 text-white text-xs rounded-xl px-3 py-2.5 leading-relaxed shadow-xl pointer-events-none whitespace-normal"
        >
          <span className="font-semibold block mb-1">{word}</span>
          {desc}
          <span className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-[5px] border-x-transparent border-t-[6px] border-t-gray-900" />
        </span>
      )}
    </span>
  );
}

// ── 用語ハイライト処理 ────────────────────────────────────────

function highlightTerms(text: string, terms: Term[]) {
  if (!terms.length) return [text];
  const escaped = terms.map(t => t.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  return text.split(regex).map((part, i) => {
    const term = terms.find(t => t.word === part);
    return term ? <TermPopup key={i} word={term.word} desc={term.desc} /> : part;
  });
}

// ── 序章テキストブロック ──────────────────────────────────────

function LeadTextBlock({ text, terms = [] }: { text: string; terms?: Term[] }) {
  const normalized = text.replace(/\\n/g, '\n');
  const paragraphs = normalized.split(/\n\n+/).filter(p => p.trim());

  return (
    <div>
      {paragraphs.map((para, i) => {
        const trimmed = para.trim();
        if (i === 0) {
          return (
            <p key={i} className="text-[15px] font-medium text-gray-900 leading-[1.9] mb-4">
              {trimmed.split('\n').map((line, j, arr) => (
                <span key={j} className="inline">
                  {highlightTerms(line, terms)}
                  {j < arr.length - 1 && <br />}
                </span>
              ))}
            </p>
          );
        }
        return (
          <p key={i} className="text-[15px] text-gray-700 leading-[1.9] mb-4 last:mb-0">
            {trimmed.split('\n').map((line, j, arr) => (
              <span key={j} className="inline">
                {highlightTerms(line, terms)}
                {j < arr.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

// ── 解説テキストブロック ──────────────────────────────────────

function ExplanationBlock({ text, terms = [] }: { text: string; terms?: Term[] }) {
  const normalized = text.replace(/\\n/g, '\n');
  const paragraphs = normalized.split(/\n\n+/).filter(p => p.trim());
  let isFirstPara = true;

  return (
    <div>
      {paragraphs.map((para, i) => {
        const trimmed = para.trim();
        const lines = trimmed.split('\n');

        // ▶ セクションヘッダー + ・ 箇条書き
        if (lines[0].startsWith('▶ ')) {
          const headerText = lines[0].slice(2);
          const bullets = lines.slice(1).filter(l => l.startsWith('・')).map(l => l.slice(1).trim());
          const isLesson = headerText === '教訓';

          if (isLesson) {
            return (
              <div key={i} className="mt-6">
                <div className="border-l-4 border-amber-400 bg-amber-50 rounded-r-2xl px-5 py-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
                      {headerText}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {bullets.map((bullet, j) => (
                      <div key={j} className="flex items-start gap-2.5">
                        <Search size={13} className="text-amber-500 mt-1 shrink-0" />
                        <p className="text-[15px] text-amber-900 leading-[1.9]">
                          {highlightTerms(bullet, terms)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={i} className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 bg-violet-500 rounded-full shrink-0" />
                <h3 className="text-xs font-bold text-violet-600 uppercase tracking-widest">
                  {headerText}
                </h3>
              </div>
              <div className="space-y-2">
                {bullets.map((bullet, j) => (
                  <div key={j} className="flex items-start gap-2.5 py-2 border-b border-gray-50 last:border-0">
                    <Search size={13} className="text-violet-400 mt-1 shrink-0" />
                    <p className="text-[15px] text-gray-800 leading-[1.9]">
                      {highlightTerms(bullet, terms)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        // 最初の通常段落（リード文）
        if (isFirstPara) {
          isFirstPara = false;
          return (
            <p key={i} className="text-[15px] font-medium text-gray-900 leading-[1.9] mb-4">
              {lines.map((line, j, arr) => (
                <span key={j} className="inline">
                  {highlightTerms(line, terms)}
                  {j < arr.length - 1 && <br />}
                </span>
              ))}
            </p>
          );
        }

        return (
          <p key={i} className="text-[15px] text-gray-800 leading-[1.9] mb-4 last:mb-0">
            {lines.map((line, j, arr) => (
              <span key={j} className="inline">
                {highlightTerms(line, terms)}
                {j < arr.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

// ── 参考資料セクション ────────────────────────────────────────

function ReferencesSection({ refs }: { refs: CaseReference[] }) {
  if (!refs || refs.length === 0) return null;

  return (
    <div className="mt-8">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-4">参考資料</p>
      <div className="space-y-2">
        {refs.map((ref, i) => (
          <a
            key={i}
            href={ref.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-xl px-4 py-3 transition-colors group"
          >
            <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors leading-snug">
              {ref.title}
            </span>
            <ExternalLink size={13} className="text-gray-400 group-hover:text-gray-600 shrink-0 transition-colors" />
          </a>
        ))}
      </div>
    </div>
  );
}

// ── 回答割合バーグラフ ────────────────────────────────────────

function ChoiceResults({
  guesses,
  choices,
  correctChoice,
  myChoice,
}: {
  guesses: Guess[];
  choices: Choice[];
  correctChoice: string;
  myChoice?: string;
}) {
  const total = guesses.filter(g => g.choice).length;

  if (!choices.length) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-5">みんなの回答</p>
      <div className="space-y-4">
        {choices.map(c => {
          const count = guesses.filter(g => g.choice === c.id).length;
          const pct = total ? Math.round((count / total) * 100) : 0;
          const isCorrect = c.id === correctChoice;
          const isMine = c.id === myChoice;
          return (
            <div key={c.id}>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className={`text-xs font-medium leading-tight ${isCorrect ? 'text-emerald-700' : 'text-gray-700'}`}>
                  <span className="font-bold">{c.id}.</span> {c.text}
                  {isCorrect && <span className="ml-1.5 text-emerald-600 font-semibold">✓ 正解</span>}
                  {isMine && <span className="ml-1.5 text-blue-400 font-normal">← あなた</span>}
                </span>
                <span className="text-xs text-gray-400 shrink-0">{total ? `${pct}%` : '—'}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${isCorrect ? 'bg-emerald-400' : 'bg-gray-300'}`}
                  style={{ width: total ? `${pct}%` : '0%' }}
                />
              </div>
            </div>
          );
        })}
      </div>
      {total > 0 ? (
        <p className="text-xs text-gray-400 text-right mt-3">{total}人が選択</p>
      ) : (
        <p className="text-xs text-gray-400 text-center mt-3">まだ回答データがありません</p>
      )}
    </div>
  );
}

// ── 解説 / フレームワーク分析タブ切替 ─────────────────────────

function ExplanationTabSwitcher({
  caseItem,
  terms,
  refs,
}: {
  caseItem: Case;
  terms: Term[];
  refs: CaseReference[];
}) {
  const [tab, setTab] = useState<'explanation' | 'framework'>('explanation');
  const hasFramework = !!caseItem.framework_analysis;

  return (
    <>
      {hasFramework && (
        <div className="flex gap-1 mb-4 border-b border-indigo-100">
          {(['explanation', 'framework'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-xs px-3 py-2 font-medium transition-colors border-b-2 -mb-px ${
                tab === t
                  ? 'border-violet-500 text-violet-700'
                  : 'border-transparent text-indigo-400 hover:text-indigo-600'
              }`}
            >
              {t === 'explanation' ? '解説' : 'フレームワーク分析'}
            </button>
          ))}
        </div>
      )}

      {tab === 'explanation' && (
        <>
          {!hasFramework && (
            <p className="text-xs font-medium text-indigo-500 uppercase tracking-widest mb-4">解説</p>
          )}
          <ExplanationBlock text={caseItem.explanation} terms={terms} />
          <ReferencesSection refs={refs} />
        </>
      )}

      {tab === 'framework' && caseItem.framework_analysis && (
        <FrameworkAnalysisView fa={caseItem.framework_analysis} allCaseIds={[]} />
      )}
    </>
  );
}

// ── メインコンポーネント ──────────────────────────────────────

type Step = 0 | 1 | 2;

const STEPS = ['序章', '推理', '解説'] as const;

interface Props {
  caseItem: Case;
}

export function CaseDetail({ caseItem }: Props) {
  const [step, setStep] = useState<Step>(0);
  const [reasoning, setReasoning] = useState('');
  const [selectedChoice, setSelectedChoice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);

  const storageKey = `shippai_submitted_${caseItem.id}`;
  const choiceKey = `${storageKey}_choice`;

  useEffect(() => {
    if (localStorage.getItem(storageKey)) {
      setAlreadySubmitted(true);
      const saved = localStorage.getItem(choiceKey);
      if (saved) setSelectedChoice(saved);
    }
  }, [storageKey, choiceKey]);

  async function fetchGuesses() {
    const res = await fetch(`/api/guesses/${caseItem.id}`);
    if (res.ok) setGuesses(await res.json());
  }

  async function goToExplanation() {
    await fetchGuesses();
    setStep(2);
  }

  async function handleSubmit() {
    const trimmed = reasoning.trim();
    const textRequired = !hasChoices || !selectedChoice;
    if (textRequired && trimmed.length < 10) {
      setError('10文字以上で入力してください');
      return;
    }

    if (alreadySubmitted) {
      await goToExplanation();
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/guesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          case_id: caseItem.id,
          content: trimmed,
          ...(selectedChoice ? { choice: selectedChoice } : {}),
        }),
      });

      if (!res.ok) throw new Error();

      localStorage.setItem(storageKey, '1');
      if (selectedChoice) localStorage.setItem(choiceKey, selectedChoice);
      setAlreadySubmitted(true);
      await goToExplanation();
    } catch {
      setError('送信に失敗しました。もう一度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  }

  const hasChoices = caseItem.choices?.length > 0;
  const terms = caseItem.terms ?? [];
  const refs = caseItem.references ?? [];

  return (
    <div className="max-w-2xl mx-auto">
      {/* ── ステップインジケーター ── */}
      <div className="flex items-center justify-center mb-10">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step === i
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-200'
                    : step > i
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {step > i ? <Check size={14} strokeWidth={2.5} /> : i + 1}
              </div>
              <span className={`text-xs transition-colors ${
                step === i ? 'text-violet-700 font-semibold' : step > i ? 'text-emerald-600' : 'text-gray-400'
              }`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`w-14 h-0.5 mx-2 mb-5 rounded-full transition-colors duration-300 ${
                  step > i ? 'bg-emerald-400' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 0: 序章 ── */}
      {step === 0 && (
        <div className="animate-fade-in">
          <div className="bg-gray-50 rounded-2xl p-6 sm:p-7 mb-6">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">
              ケースの概要
            </p>
            <LeadTextBlock text={caseItem.intro} terms={terms} />
          </div>

          {alreadySubmitted ? (
            <div className="text-center space-y-3">
              <p className="text-sm text-gray-500">このケースにはすでに推理を投稿済みです。</p>
              <button
                onClick={goToExplanation}
                className="bg-violet-600 text-white px-8 py-3 rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors"
              >
                解説を読む →
              </button>
            </div>
          ) : (
            <button
              onClick={() => setStep(1)}
              className="w-full bg-gray-900 text-white py-3.5 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors"
            >
              推理を始める →
            </button>
          )}
        </div>
      )}

      {/* ── Step 1: 推理入力 ── */}
      {step === 1 && (
        <div className="animate-fade-in">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-900">あなたの推理は？</h2>
            <p className="mt-1 text-[15px] text-gray-500 leading-relaxed">
              なぜこの失敗が起きたと思いますか？根本原因を考えてみてください。
            </p>
          </div>

          {hasChoices && (
            <div className="mb-5">
              <p className="text-xs font-medium text-gray-500 mb-3">
                最も可能性が高い根本原因を選んでください
              </p>
              <div className="space-y-2">
                {caseItem.choices.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedChoice(c.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all duration-100 ${
                      selectedChoice === c.id
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-violet-300 hover:bg-violet-50'
                    }`}
                  >
                    <span className="font-semibold">{c.id}.</span> {c.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasChoices && (
            <p className="text-xs font-medium text-gray-500 mb-2">詳しく書いてみましょう（任意）</p>
          )}
          <textarea
            value={reasoning}
            onChange={e => { setReasoning(e.target.value); setError(''); }}
            placeholder="例：関係者間の情報共有が不十分で、担当者がリスクを把握していなかったため…"
            rows={7}
            className="w-full border border-gray-200 rounded-xl p-4 text-[15px] text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none leading-[1.9]"
          />

          {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}

          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 bg-gray-900 text-white py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? '送信中…' : '推理を送信して解説を読む'}
            </button>
            <button
              onClick={goToExplanation}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors shrink-0 px-2 py-3"
            >
              スキップ
            </button>
          </div>

          <p className="mt-3 text-xs text-gray-400 text-center">
            推理を投稿すると解説が表示され、他のユーザーの考えも読めます
          </p>
        </div>
      )}

      {/* ── Step 2: 解説 ── */}
      {step === 2 && (
        <div className="animate-fade-in space-y-8">
          <div className="bg-indigo-50 rounded-2xl p-6 sm:p-7">
            <ExplanationTabSwitcher caseItem={caseItem} terms={terms} refs={refs} />
          </div>

          {hasChoices && caseItem.correct_choice && (
            <ChoiceResults
              guesses={guesses}
              choices={caseItem.choices}
              correctChoice={caseItem.correct_choice}
              myChoice={selectedChoice || undefined}
            />
          )}

          <GuessList guesses={guesses} />

          <div className="text-center pt-2">
            <a
              href="/"
              className="text-sm text-gray-400 hover:text-gray-700 transition-colors underline-offset-2 hover:underline"
            >
              ← 他のケースを探す
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
