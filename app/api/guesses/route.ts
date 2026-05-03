import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { case_id, content, choice } = body as {
    case_id?: string;
    content?: string;
    choice?: string;
  };

  if (!case_id || typeof case_id !== 'string') {
    return NextResponse.json({ error: 'case_id が必要です' }, { status: 400 });
  }

  const hasChoice = typeof choice === 'string' && choice.length > 0;
  const trimmed = typeof content === 'string' ? content.trim() : '';

  // 選択肢なしの場合は自由記述 10 文字以上を要求
  if (!hasChoice && trimmed.length < 10) {
    return NextResponse.json(
      { error: '選択肢を選ぶか、10文字以上の推理を入力してください' },
      { status: 400 }
    );
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('guesses')
    .insert({
      case_id,
      content: trimmed,
      ...(hasChoice ? { choice } : {}),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
