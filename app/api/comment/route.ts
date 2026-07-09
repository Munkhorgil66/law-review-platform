import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const sectionId = request.nextUrl.searchParams.get('section_id');
  if (!sectionId) {
    return NextResponse.json({ error: 'Заалт тодорхойгүй байна' }, { status: 400 });
  }

  const supabase = createClient();
  const { data: comments, error } = await supabase
    .from('comments')
    .select('id, author_name, text, created_at')
    .eq('section_id', sectionId)
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ comments });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const sectionId = body?.section_id as string | undefined;
  const text = ((body?.text as string | undefined) ?? '').trim();

  if (!sectionId) {
    return NextResponse.json({ error: 'Заалт тодорхойгүй байна' }, { status: 400 });
  }
  if (!text) {
    return NextResponse.json({ error: 'Сэтгэгдлийн текст хоосон байна' }, { status: 400 });
  }

  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: 'auth_required', message: 'Сэтгэгдэл бичихийн тулд нэвтэрнэ үү' },
      { status: 401 }
    );
  }

  // Клиентээс ирсэн нэрийг найдахгүй, өөрийн бүртгэлтэй нэрийг ашиглана
  // (citizen бол citizen_details.full_name, admin бол "Админ" гэж тэмдэглэнэ)
  let authorName = 'Хэрэглэгч';
  const { data: citizen } = await supabase
    .from('citizen_details')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle();

  if (citizen?.full_name) {
    authorName = citizen.full_name;
  } else {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    if (profile?.role === 'admin') authorName = 'Админ';
  }

  const { data: comment, error } = await supabase
    .from('comments')
    .insert({
      section_id: sectionId,
      author_name: authorName,
      text,
      user_id: user.id,
    })
    .select('id, author_name, text, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { count } = await supabase
    .from('comments')
    .select('*', { count: 'exact', head: true })
    .eq('section_id', sectionId);

  return NextResponse.json({
    status: 'success',
    comment,
    comment_count: count ?? 0,
  });
}
