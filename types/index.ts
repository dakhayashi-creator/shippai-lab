export type Industry = 'IT' | '製造' | '金融' | '医療' | '小売' | '建設' | '芸能' | '海外' | '日常' | 'ベンチャー';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type PostCategory = '仕事' | '恋愛' | '日常' | 'その他';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '初級',
  medium: '中級',
  hard: '上級',
};

export const INDUSTRIES: Industry[] = ['IT', '製造', '金融', '医療', '小売', '建設', '芸能', '海外', '日常', 'ベンチャー'];

export interface Term {
  word: string;
  desc: string;
}

export interface Choice {
  id: string;
  text: string;
}

export interface CaseReference {
  title: string;
  url: string;
}

export interface FrameworkAnalysis {
  whys: string[];
  '4m': { man: string; machine: string; method: string; material: string };
  similar_cases: string[];
}

export interface Case {
  id: string;
  title: string;
  industry: Industry;
  difficulty: Difficulty;
  intro: string;
  explanation: string;
  image_url: string | null;
  created_at: string;
  terms: Term[];
  choices: Choice[];
  correct_choice: string | null;
  references: CaseReference[];
  root_causes: string[];
  framework_analysis: FrameworkAnalysis | null;
}

export interface Guess {
  id: string;
  case_id: string;
  content: string;
  choice: string | null;
  created_at: string;
}

export interface Watchlist {
  id: string;
  email: string;
  industries: string[];
  created_at: string;
}

export interface UserPost {
  id: string;
  nickname: string;
  title: string;
  content: string;
  category: PostCategory;
  likes_count: number;
  created_at: string;
  media_urls: string[];
  media_types: string[];
}
