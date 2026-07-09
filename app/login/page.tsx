'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { createClient } from '@/lib/supabase/client';
import { registerNumberToEmail } from '@/lib/citizenAuth';

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '/';

  const [registerNumber, setRegisterNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: registerNumberToEmail(registerNumber),
      password,
    });

    if (signInError) {
      setError('Регистрийн дугаар эсвэл нууц үг буруу байна');
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-md mx-auto px-6 py-16 w-full">
        <h1 className="font-display text-2xl font-semibold text-navy-900 mb-2">
          Иргэн нэвтрэх
        </h1>
        <p className="text-sm text-navy-500 mb-8">
          Санал өгөх, сэтгэгдэл бичихийн тулд нэвтэрнэ үү.
        </p>

        {error && (
          <p className="text-sm text-seal-500 bg-seal-50 rounded-card px-3 py-2 mb-4">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">
              Регистрийн дугаар
            </label>
            <input
              required
              value={registerNumber}
              onChange={(e) => setRegisterNumber(e.target.value)}
              placeholder="УБ12345678"
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Нууц үг</label>
            <input
              required
              type="password"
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

        <p className="text-sm text-navy-500 mt-6">
          Бүртгэлгүй юу?{' '}
          <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-navy-700 font-medium">
            Бүртгүүлэх
          </Link>
        </p>

        <p className="text-xs text-navy-500 mt-8 border-t border-navy-100 pt-4">
          {/* УИХ гишүүд, Ерөнхийлөгч, Засгийн газрын ажилтан уу?{' '} */}
          <Link href="/admin/login" className="text-navy-700 font-medium">
            Админ эрхээр нэвтрэх
          </Link>
        </p>
      </main>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageInner />
    </Suspense>
  );
}
