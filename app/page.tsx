import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-16 w-full">
        {/* <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-widest text-ochre-700 uppercase mb-3">
            Ил тод хууль тогтоомж
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-900 leading-tight mb-4">
            Хуулийн төслүүдийг зүйл, заалт тус бүрээр уншиж, саналаа өгөөрэй
          </h1>
          <p className="text-navy-500 text-base leading-relaxed">
            Засгийн газар, Ерөнхийлөгч, УИХ-ын гишүүдийн боловсруулж буй болон
            өргөн мэдүүлсэн хуулийн төслүүдийг доор жагсаав. Зүйл, хэсэг, заалт
            тус бүрд лайк, дислайк дарж, сэтгэгдлээ бичих боломжтой.
          </p>
        </div> */}

        <div className="grid sm:grid-cols-2 gap-5 mt-12">
          <Link
            href="/bills/draft"
            className="group block rounded-card border border-navy-100 bg-white p-7 hover:border-navy-500 transition-colors"
          >
            {/* <span className="font-mono text-xs text-navy-500 tracking-wide">01</span> */}
            <h2 className="font-display text-xl font-semibold text-navy-900 mt-2 mb-2">
              Боловсруулж буй хуулийн төслүүд
            </h2>
            <p className="text-sm text-navy-500 leading-relaxed">
              Хараахан УИХ-д өргөн мэдүүлээгүй, эцсийн боловсруулалтад байгаа
              төслүүд.
            </p>
            <span className="inline-block mt-4 text-sm font-medium text-navy-700 group-hover:text-ochre-700">
              Жагсаалт харах →
            </span>
          </Link>

          <Link
            href="/bills/submitted"
            className="group block rounded-card border border-navy-100 bg-white p-7 hover:border-navy-500 transition-colors"
          >
            {/* <span className="font-mono text-xs text-navy-500 tracking-wide">02</span> */}
            <h2 className="font-display text-xl font-semibold text-navy-900 mt-2 mb-2">
              Өргөн мэдүүлсэн хуулийн төслүүд
            </h2>
            <p className="text-sm text-navy-500 leading-relaxed">
              УИХ-д албан ёсоор өргөн мэдүүлж, хэлэлцэгдэж буй төслүүд.
            </p>
            <span className="inline-block mt-4 text-sm font-medium text-navy-700 group-hover:text-ochre-700">
              Жагсаалт харах →
            </span>
          </Link>
        </div>
      </main>
      <footer className="border-t border-navy-100 py-6">
        <p className="max-w-5xl mx-auto px-6 text-xs text-navy-500">
          {/* Энэ систем нь албан ёсны d.parliament.mn сайттай холбоогүй, иргэдийн
          санал асуулгад зориулсан бие даасан платформ юм. */}
        </p>
      </footer>
    </>
  );
}
