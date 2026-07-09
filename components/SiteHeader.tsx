'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function SiteHeader() {
  const [status, setStatus] = useState<'loading' | 'guest' | 'admin' | 'citizen'>(
    'loading'
  );

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        setStatus('guest');
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      setStatus(profile?.role === 'admin' ? 'admin' : 'citizen');
    });
  }, []);

  return (
    <header className="border-b border-navy-100 bg-paper">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-navy-700 text-navy-700 font-display font-semibold text-sm">
            ХТ
          </span>
          <span className="font-display text-lg font-semibold text-navy-900 leading-tight">
            Хуулийн төсөл
            <span className="block text-xs font-sans font-normal text-navy-500 tracking-wide">
              иргэдийн санал, сэтгэгдлийн систем
            </span>
          </span>
        </Link>

        <nav className="text-sm">
          {status === 'admin' ? (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-card bg-navy-700 text-paper font-medium hover:bg-navy-900 transition-colors"
            >
              Админ самбар
            </Link>
          ) : status === 'citizen' ? (
            <button
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                window.location.reload();
              }}
              className="px-4 py-2 rounded-card border border-navy-300 text-navy-700 font-medium hover:bg-navy-50 transition-colors"
            >
              Гарах
            </button>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-card border border-navy-300 text-navy-700 font-medium hover:bg-navy-50 transition-colors"
            >
              Нэвтрэх
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
