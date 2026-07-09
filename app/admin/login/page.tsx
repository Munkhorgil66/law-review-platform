'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import { createClient } from '@/lib/supabase/client';

function AdminLoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const notAdminError = searchParams.get('error') === 'not_admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !data.user) {
      setError('И-мэйл эсвэл нууц үг буруу байна');
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    if (profile?.role !== 'admin') {
      setError('Энэ эрхээр админ самбарт нэвтрэх боломжгүй байна');
      await supabase.auth.signOut();
      setLoading(false);
      return;
    }

    router.push('/admin');
    router.refresh();
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-md mx-auto px-6 py-16 w-full">
        <h1 className="font-display text-2xl font-semibold text-navy-900 mb-2">
          Админ нэвтрэх
        </h1>
        <p className="text-sm text-navy-500 mb-8">
          УИХ-ын гишүүд, Ерөнхийлөгчийн болон Засгийн газрын ажилтнуудад зориулав.
        </p>

        {notAdminError && (
          <p className="text-sm text-seal-500 bg-seal-50 rounded-card px-3 py-2 mb-4">
            Таны бүртгэлд админ эрх байхгүй байна.
          </p>
        )}
        {error && (
          <p className="text-sm text-seal-500 bg-seal-50 rounded-card px-3 py-2 mb-4">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">И-мэйл</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Нууц үг</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-card bg-navy-700 text-paper font-medium disabled:opacity-50"
          >
            {loading ? 'Нэвтэрч байна...' : 'Нэвтрэх'}
          </button>
        </form>
      </main>
    </>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginPageInner />
    </Suspense>
  );
}
