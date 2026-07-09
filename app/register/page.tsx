'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { createClient } from '@/lib/supabase/client';
import { registerNumberToEmail, normalizeRegisterNumber } from '@/lib/citizenAuth';
import type { Gender } from '@/types';

function RegisterPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '/';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Нууц үг таарахгүй байна');
      return;
    }
    if (password.length < 6) {
      setError('Нууц үг дор хаяж 6 тэмдэгт байх ёстой');
      return;
    }

    const normalizedRegister = normalizeRegisterNumber(registerNumber);
    if (normalizedRegister.length < 7) {
      setError('Регистрийн дугаараа зөв оруулна уу');
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: registerNumberToEmail(normalizedRegister),
      password,
    });

    if (signUpError || !data.user) {
      setError(
        signUpError?.message.includes('already registered')
          ? 'Энэ регистрийн дугаараар аль хэдийн бүртгүүлсэн байна'
          : 'Бүртгэхэд алдаа гарлаа: ' + (signUpError?.message ?? '')
      );
      setLoading(false);
      return;
    }

    const { error: detailsError } = await supabase.from('citizen_details').insert({
      id: data.user.id,
      full_name: fullName.trim(),
      phone: phone.trim(),
      register_number: normalizedRegister,
      address: address.trim() || null,
      gender,
    });

    if (detailsError) {
      setError('Хувийн мэдээллийг хадгалахад алдаа гарлаа: ' + detailsError.message);
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-md mx-auto px-6 py-12 w-full">
        <h1 className="font-display text-2xl font-semibold text-navy-900 mb-2">
          Иргэний бүртгэл
        </h1>
        <p className="text-sm text-navy-500 mb-8">
          Санал өгөх, сэтгэгдэл бичихийн тулд нэг удаа бүртгүүлнэ үү.
        </p>

        {error && (
          <p className="text-sm text-seal-500 bg-seal-50 rounded-card px-3 py-2 mb-4">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Овог, нэр</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Утасны дугаар</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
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
            <label className="block text-sm font-medium text-navy-700 mb-1">
              Гэрийн хаяг <span className="text-navy-500 font-normal">(заавал биш)</span>
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Хүйс</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={gender === 'male'}
                  onChange={() => setGender('male')}
                />
                Эрэгтэй
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={gender === 'female'}
                  onChange={() => setGender('female')}
                />
                Эмэгтэй
              </label>
            </div>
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
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">
              Нууц үг давтах
            </label>
            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-card bg-navy-700 text-paper font-medium disabled:opacity-50"
          >
            {loading ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}
          </button>
        </form>

        <p className="text-sm text-navy-500 mt-6">
          Аль хэдийн бүртгэлтэй юу?{' '}
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-navy-700 font-medium">
            Нэвтрэх
          </Link>
        </p>
      </main>
    </>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterPageInner />
    </Suspense>
  );
}
