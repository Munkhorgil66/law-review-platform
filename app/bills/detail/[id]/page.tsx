import { notFound } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import SectionTree from '@/components/SectionTree';
import { createClient } from '@/lib/supabase/server';
import { buildSectionTree, countByType, countBy } from '@/lib/buildSectionTree';
import { getSubmitterDisplay } from '@/lib/submitterDisplay';
import type { SectionRow, Bill, Member } from '@/types';

export default async function BillDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: bill } = await supabase
    .from('bills')
    .select('id, title, category, source_filename, uploaded_by, created_at, submitter_type, member_id')
    .eq('id', params.id)
    .single<Bill>();

  if (!bill) notFound();

  let member: Member | null = null;
  if (bill.submitter_type === 'mp' && bill.member_id) {
    const { data } = await supabase
      .from('members')
      .select('id, full_name, photo_url, created_at')
      .eq('id', bill.member_id)
      .single<Member>();
    member = data ?? null;
  }
  const submitter = getSubmitterDisplay(bill.submitter_type, member);

  const { data: sections } = await supabase
    .from('sections')
    .select('id, bill_id, parent_id, title, content, level, order_index')
    .eq('bill_id', params.id)
    .returns<SectionRow[]>();

  const sectionIds = (sections ?? []).map((s) => s.id);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: votes }, { data: comments }, { data: myVotes }] = await Promise.all([
    sectionIds.length
      ? supabase.from('votes').select('section_id, type').in('section_id', sectionIds)
      : Promise.resolve({ data: [] as { section_id: string; type: 'like' | 'dislike' }[] }),
    sectionIds.length
      ? supabase.from('comments').select('section_id').in('section_id', sectionIds)
      : Promise.resolve({ data: [] as { section_id: string }[] }),
    sectionIds.length && user
      ? supabase
          .from('votes')
          .select('section_id, type')
          .in('section_id', sectionIds)
          .eq('user_id', user.id)
      : Promise.resolve({ data: [] as { section_id: string; type: 'like' | 'dislike' }[] }),
  ]);

  const userVoteMap: Record<string, 'like' | 'dislike'> = {};
  for (const v of myVotes ?? []) userVoteMap[v.section_id] = v.type;

  const tree = buildSectionTree(
    sections ?? [],
    countByType(votes ?? [], 'like'),
    countByType(votes ?? [], 'dislike'),
    countBy(comments ?? []),
    userVoteMap
  );

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 w-full">
        <div className="flex items-center gap-3 mb-4">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-paper text-xs font-semibold overflow-hidden">
            {submitter.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={submitter.photoUrl} alt={submitter.name} className="h-full w-full object-cover" />
            ) : (
              submitter.initials
            )}
          </span>
          <span className="text-sm font-medium text-navy-700">{submitter.name}</span>
        </div>
        <p className="font-mono text-xs tracking-widest text-ochre-700 uppercase mb-2">
          {bill.category === 'draft' ? 'Боловсруулж буй' : 'Өргөн мэдүүлсэн'}
        </p>
        <h1 className="font-display text-3xl font-semibold text-navy-900 mb-8">{bill.title}</h1>

        <SectionTree sections={tree} />
      </main>
    </>
  );
}
