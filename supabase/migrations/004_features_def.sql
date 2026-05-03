-- ============================================================
-- Shippai Lab — 機能D・E
-- 004_features_def.sql
-- ============================================================

-- ── 機能D: 参考資料列の追加 ───────────────────────────────────

ALTER TABLE cases ADD COLUMN IF NOT EXISTS "references" JSONB NOT NULL DEFAULT '[]'::jsonb;

-- みずほ銀行
UPDATE cases SET "references" = '[{"title":"金融庁 業務改善命令（令和3年11月）","url":"https://www.fsa.go.jp/news/r3/ginkou/20211126.html"},{"title":"みずほフィナンシャルグループ 公式IR","url":"https://www.mizuho-fg.co.jp/investors/"},{"title":"Wikipedia みずほ銀行","url":"https://ja.wikipedia.org/wiki/%E3%81%BF%E3%81%9A%E3%81%BB%E9%8A%80%E8%A1%8C"}]'::jsonb
WHERE title LIKE '%みずほ銀行%';

-- 三菱自動車工業
UPDATE cases SET "references" = '[{"title":"国土交通省 三菱自動車工業株式会社に対する立入検査について","url":"https://www.mlit.go.jp/report/press/jidosha08_hh_000279.html"},{"title":"三菱自動車工業 公式サイト","url":"https://www.mitsubishi-motors.com/jp/"},{"title":"Wikipedia 三菱自動車工業の燃費不正問題","url":"https://ja.wikipedia.org/wiki/%E4%B8%89%E8%8F%B1%E8%87%AA%E5%8B%95%E8%BB%8A%E5%B7%A5%E6%A5%AD%E3%81%AE%E7%87%83%E8%B2%BB%E5%81%BD%E9%80%A0%E5%95%8F%E9%A1%8C"}]'::jsonb
WHERE title LIKE '%三菱自動車%';

-- みずほ証券
UPDATE cases SET "references" = '[{"title":"東京証券取引所（JPX）公式サイト","url":"https://www.jpx.co.jp/"},{"title":"証券取引等監視委員会 公式サイト","url":"https://www.sesc.go.jp/"},{"title":"Wikipedia ジェイコム株大量誤発注事件","url":"https://ja.wikipedia.org/wiki/%E3%82%B8%E3%82%A7%E3%82%A4%E3%82%B3%E3%83%A0%E6%A0%AA%E5%A4%A7%E9%87%8F%E8%AA%A4%E7%99%BA%E6%B3%A8%E4%BA%8B%E4%BB%B6"}]'::jsonb
WHERE title LIKE '%みずほ証券%';

-- 横浜市立大学附属病院
UPDATE cases SET "references" = '[{"title":"厚生労働省 患者の安全を守るための医療関係者への啓発","url":"https://www.mhlw.go.jp/topics/2001/0110/tp1010-1.html"},{"title":"医療機能評価機構 医療安全情報","url":"https://www.med-safe.jp/"},{"title":"横浜市立大学附属病院 公式サイト","url":"https://www-user.yokohama-cu.ac.jp/"}]'::jsonb
WHERE title LIKE '%横浜市立大学%';

-- 日本マクドナルド
UPDATE cases SET "references" = '[{"title":"日本マクドナルドホールディングス IR情報","url":"https://www.mcdonalds.co.jp/company/ir/"},{"title":"消費者庁 食品表示・安全に関する情報","url":"https://www.caa.go.jp/policies/policy/food_labeling/"},{"title":"農林水産省 食品安全に関する取り組み","url":"https://www.maff.go.jp/j/syouan/index.html"}]'::jsonb
WHERE title LIKE '%マクドナルド%';

-- 旭化成建材
UPDATE cases SET "references" = '[{"title":"国土交通省 旭化成建材によるくい打ち工事の施工データ流用問題について","url":"https://www.mlit.go.jp/report/press/house05_hh_000590.html"},{"title":"旭化成グループ 公式サイト","url":"https://www.asahi-kasei.co.jp/"},{"title":"Wikipedia 旭化成建材杭打ちデータ偽装問題","url":"https://ja.wikipedia.org/wiki/%E6%97%AD%E5%8C%96%E6%88%90%E5%BB%BA%E6%9D%90%E6%9D%AD%E6%89%93%E3%81%A1%E3%83%87%E3%83%BC%E3%82%BF%E5%81%BD%E8%A3%85%E5%95%8F%E9%A1%8C"}]'::jsonb
WHERE title LIKE '%旭化成%';

-- 宝塚歌劇団
UPDATE cases SET "references" = '[{"title":"阪急阪神ホールディングス 公式サイト","url":"https://www.hankyu-hanshin.co.jp/"},{"title":"宝塚歌劇団 公式サイト","url":"https://kageki.hankyu.co.jp/"},{"title":"厚生労働省 職場のハラスメントに関する総合情報サイト","url":"https://www.no-harassment.mhlw.go.jp/"}]'::jsonb
WHERE title LIKE '%宝塚%';

-- ボーイング737MAX
UPDATE cases SET "references" = '[{"title":"FAA 公式サイト","url":"https://www.faa.gov/"},{"title":"NTSB Aviation Investigations","url":"https://www.ntsb.gov/"},{"title":"Wikipedia Boeing 737 MAX","url":"https://en.wikipedia.org/wiki/Boeing_737_MAX"}]'::jsonb
WHERE title LIKE '%ボーイング%';

-- コカ・コーラ ニューコーク
UPDATE cases SET "references" = '[{"title":"Wikipedia New Coke","url":"https://en.wikipedia.org/wiki/New_Coke"},{"title":"The Coca-Cola Company 公式サイト","url":"https://www.coca-colacompany.com/"},{"title":"Wikipedia コカ・コーラ","url":"https://ja.wikipedia.org/wiki/%E3%82%B3%E3%82%AB%E3%83%BB%E3%82%B3%E3%83%BC%E3%83%A9"}]'::jsonb
WHERE title LIKE '%コカ・コーラ%';

-- ── 機能E: ユーザー失敗投稿テーブル ──────────────────────────

CREATE TABLE IF NOT EXISTS user_posts (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname    TEXT        NOT NULL CHECK (char_length(nickname) BETWEEN 1 AND 30),
  title       TEXT        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  content     TEXT        NOT NULL CHECK (char_length(content) >= 10),
  category    TEXT        NOT NULL CHECK (category IN ('仕事', '恋愛', '日常', 'その他')),
  likes_count INTEGER     NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS post_likes (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     UUID        NOT NULL REFERENCES user_posts(id) ON DELETE CASCADE,
  session_id  TEXT        NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, session_id)
);

CREATE INDEX IF NOT EXISTS user_posts_created_at_idx ON user_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS post_likes_post_id_idx    ON post_likes(post_id);
CREATE INDEX IF NOT EXISTS post_likes_session_idx    ON post_likes(session_id);

ALTER TABLE user_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "posts_select" ON user_posts FOR SELECT USING (true);
CREATE POLICY "posts_insert" ON user_posts FOR INSERT WITH CHECK (true);
CREATE POLICY "likes_select" ON post_likes FOR SELECT USING (true);
CREATE POLICY "likes_insert" ON post_likes FOR INSERT WITH CHECK (true);
CREATE POLICY "likes_delete" ON post_likes FOR DELETE USING (true);

-- likes_count の自動同期トリガー
CREATE OR REPLACE FUNCTION sync_post_likes_count()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE user_posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE user_posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS post_likes_count_trigger ON post_likes;
CREATE TRIGGER post_likes_count_trigger
  AFTER INSERT OR DELETE ON post_likes
  FOR EACH ROW EXECUTE FUNCTION sync_post_likes_count();

-- リアルタイム有効化
ALTER PUBLICATION supabase_realtime ADD TABLE user_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE post_likes;
