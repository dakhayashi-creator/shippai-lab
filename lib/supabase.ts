import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export type Database = {
  public: {
    Tables: {
      cases: {
        Row: {
          id: string;
          title: string;
          industry: string;
          difficulty: string;
          intro: string;
          explanation: string;
          image_url: string | null;
          created_at: string;
          terms: unknown;
          choices: unknown;
          correct_choice: string | null;
          references: unknown;
          root_causes: string[];
          framework_analysis: unknown;
        };
        Insert: {
          id?: string;
          title: string;
          industry: string;
          difficulty: string;
          intro: string;
          explanation: string;
          image_url?: string | null;
          created_at?: string;
          terms?: unknown;
          choices?: unknown;
          correct_choice?: string | null;
          references?: unknown;
          root_causes?: string[];
          framework_analysis?: unknown;
        };
        Update: {
          id?: string;
          title?: string;
          industry?: string;
          difficulty?: string;
          intro?: string;
          explanation?: string;
          image_url?: string | null;
          created_at?: string;
          terms?: unknown;
          choices?: unknown;
          correct_choice?: string | null;
          references?: unknown;
          root_causes?: string[];
          framework_analysis?: unknown;
        };
        Relationships: [];
      };
      guesses: {
        Row: {
          id: string;
          case_id: string;
          content: string;
          choice: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          content: string;
          choice?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          content?: string;
          choice?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'guesses_case_id_fkey';
            columns: ['case_id'];
            isOneToOne: false;
            referencedRelation: 'cases';
            referencedColumns: ['id'];
          },
        ];
      };
      user_posts: {
        Row: {
          id: string;
          nickname: string;
          title: string;
          content: string;
          category: string;
          likes_count: number;
          created_at: string;
          media_urls: string[];
          media_types: string[];
        };
        Insert: {
          id?: string;
          nickname: string;
          title: string;
          content: string;
          category: string;
          likes_count?: number;
          created_at?: string;
          media_urls?: string[];
          media_types?: string[];
        };
        Update: {
          id?: string;
          nickname?: string;
          title?: string;
          content?: string;
          category?: string;
          likes_count?: number;
          created_at?: string;
          media_urls?: string[];
          media_types?: string[];
        };
        Relationships: [];
      };
      watchlists: {
        Row: {
          id: string;
          email: string;
          industries: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          industries: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          industries?: string[];
          created_at?: string;
        };
        Relationships: [];
      };
      post_likes: {
        Row: {
          id: string;
          post_id: string;
          session_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          session_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          post_id?: string;
          session_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'post_likes_post_id_fkey';
            columns: ['post_id'];
            isOneToOne: false;
            referencedRelation: 'user_posts';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export function createClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
