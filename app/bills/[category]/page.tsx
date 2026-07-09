import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import { createClient } from '@/lib/supabase/server';
import { getSubmitterDisplay, SUBMITTER_FILTER_LABEL } from '@/lib/submitterDisplay';
import type { Bill, BillCategory, SubmitterType } from '@/types';

const CATEGORY_LABEL: Record<BillCategory, string> = {
  draft: 'Боловсруулж буй хуулийн төслүүд',
  submitted: 'Өргөн мэдүүлсэн хуулийн төслүүд',
};

const FILTERS: ('all' | SubmitterType)[] = ['all', 'president', 'government', 'mp'];

export default async function BillCategoryPage({
  params,
  searchParams,
}: {
  params: { category: string };
  searchParams: { submitter?: string };
}) {
  const category = params.category as BillCategory;
  if (category !== 'draft' && category !== 'submitted') {
    notFound();
  }

  const activeFilter = (searchParams.submitter as 'all' | SubmitterType) ?? 'all';

  const supabase = createClient();
  let query = supabase
    .from('bills')
    .select(
      'id, title, category, source_filename, uploaded_by, created_at, submitter_type, member_id, member:members(id, full_name, photo_url, created_at)'
    )
    .eq('category', category)
    .order('created_at', { ascending: false });

  if (activeFilter !== 'all') {
    query = query.eq('submitter_type', activeFilter);
  }

  const { data: bills } = await query.returns<Bill[]>();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 w-full">
        <p className="font-mono text-xs tracking-widest text-ochre-700 uppercase mb-2">
          {category === 'draft' ? '01' : '02'}
        </p>
        <h1 className="font-display text-3xl font-semibold text-navy-900 mb-6">
          {CATEGORY_LABEL[category]}
        </h1>

        <div className="flex gap-2 flex-wrap mb-8">
          {FILTERS.map((f) => (
            <Link
              key={f}
              href={f === 'all' ? `/bills/${category}` : `/bills/${category}?submitter=${f}`}
              className={`text-sm px-4 py-2 rounded-card border font-medium ${
                activeFilter === f
                  ? 'bg-navy-700 text-paper border-navy-700'
                  : 'border-navy-100 text-navy-700 hover:border-navy-500'
              }`}
            >
              {SUBMITTER_FILTER_LABEL[f]}
            </Link>
          ))}
        </div>

        {!bills || bills.length === 0 ? (
          <p className="text-navy-500">Одоогоор энэ ангилалд хуулийн төсөл байхгүй байна.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {bills.map((bill) => {
              const submitter = getSubmitterDisplay(bill.submitter_type, bill.member);
              return (
                <Link
                  key={bill.id}
                  href={`/bills/detail/${bill.id}`}
                  className="block rounded-card border border-navy-100 bg-white overflow-hidden hover:border-navy-500 transition-colors"
                >
                  <div className="bg-navy-900 px-4 py-5 flex flex-col items-center text-center gap-2">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-navy-700 text-paper text-sm font-semibold overflow-hidden border-2 border-navy-500">
                      {submitter.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={submitter.photoUrl}
                          alt={submitter.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        submitter.initials
                      )}
                    </span>
                    <span className="text-xs text-paper/90 font-medium">{submitter.name}</span>
                  </div>
                  <div className="p-4">
                    <h2 className="font-display text-base font-semibold text-navy-900 leading-snug mb-2">
                      {bill.title}
                    </h2>
                    <p className="text-xs text-navy-500">
                      {new Date(bill.created_at).toLocaleDateString('mn-MN')}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
