import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { createClient } from '@/lib/supabase/server';
import { parseLawHierarchy } from '@/lib/parseLawHierarchy';
import type { ParsedSection, BillCategory, SubmitterType } from '@/types';

export const runtime = 'nodejs';

async function insertSectionTree(
  supabase: ReturnType<typeof createClient>,
  billId: string,
  nodes: ParsedSection[],
  parentId: string | null,
  depth: number,
  counter: { n: number }
) {
  for (const node of nodes) {
    const { data: inserted, error } = await supabase
      .from('sections')
      .insert({
        bill_id: billId,
        parent_id: parentId,
        title: node.title,
        content: node.content,
        level: depth,
        order_index: counter.n++,
      })
      .select('id')
      .single();

    if (error) throw error;

    if (node.children.length > 0) {
      await insertSectionTree(supabase, billId, node.children, inserted.id, depth + 1, counter);
    }
  }
}

export async function POST(request: NextRequest) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Нэвтэрнэ үү' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Танд энэ үйлдлийг хийх эрх байхгүй' }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const title = (formData.get('title') as string | null)?.trim();
  const category = formData.get('category') as BillCategory | null;
  const submitterType = formData.get('submitter_type') as SubmitterType | null;
  const memberId = (formData.get('member_id') as string | null) || null;

  if (!file) {
    return NextResponse.json({ error: 'Файл олдсонгүй' }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: 'Хуулийн төслийн нэрийг оруулна уу' }, { status: 400 });
  }
  if (category !== 'draft' && category !== 'submitted') {
    return NextResponse.json({ error: 'Ангиллыг зөв сонгоно уу' }, { status: 400 });
  }
  if (submitterType !== 'president' && submitterType !== 'government' && submitterType !== 'mp') {
    return NextResponse.json({ error: 'Хуулийн төслийг хэн оруулж байгааг сонгоно уу' }, { status: 400 });
  }
  if (submitterType === 'mp' && !memberId) {
    return NextResponse.json({ error: 'Аль УИХ-ын гишүүн болохыг сонгоно уу' }, { status: 400 });
  }

  const filename = file.name.toLowerCase();
  let fileContent = '';

  try {
    if (filename.endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ buffer: Buffer.from(arrayBuffer) });
      fileContent = result.value;
    } else if (filename.endsWith('.txt')) {
      fileContent = await file.text();
    } else {
      return NextResponse.json(
        { error: 'Зөвхөн .txt болон .docx файл оруулах боломжтой!' },
        { status: 400 }
      );
    }

    const parsed = parseLawHierarchy(fileContent);

    if (parsed.length === 0) {
      return NextResponse.json({ error: 'Тохирох зүйл заалт олдсонгүй.' }, { status: 400 });
    }

    const { data: bill, error: billError } = await supabase
      .from('bills')
      .insert({
        title,
        category,
        source_filename: file.name,
        uploaded_by: user.id,
        submitter_type: submitterType,
        member_id: submitterType === 'mp' ? memberId : null,
      })
      .select('id')
      .single();

    if (billError) throw billError;

    const counter = { n: 0 };
    await insertSectionTree(supabase, bill.id, parsed, null, 0, counter);

    return NextResponse.json({ status: 'success', bill_id: bill.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Тодорхойгүй алдаа';
    return NextResponse.json({ error: `Файл боловсруулахад алдаа гарлаа: ${message}` }, { status: 500 });
  }
}
