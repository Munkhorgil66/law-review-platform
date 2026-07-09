import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const sectionId = body?.section_id as string | undefined;
  const type = body?.type as 'like' | 'dislike' | undefined;

  if (!sectionId || (type !== 'like' && type !== 'dislike')) {
    return NextResponse.json({ error: 'Буруу өгөгдөл ирлээ' }, { status: 400 });
  }

  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: 'auth_required', message: 'Санал өгөхийн тулд нэвтэрнэ үү' },
      { status: 401 }
    );
  }

  const { error } = await supabase.from('votes').insert({
    section_id: sectionId,
    type,
    user_id: user.id,
  });

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'Та энэ заалтад аль хэдийн санал өгсөн байна' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const [{ count: likes }, { count: dislikes }] = await Promise.all([
    supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('section_id', sectionId)
      .eq('type', 'like'),
    supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('section_id', sectionId)
      .eq('type', 'dislike'),
  ]);

  return NextResponse.json({
    status: 'success',
    likes: likes ?? 0,
    dislikes: dislikes ?? 0,
  });
}
