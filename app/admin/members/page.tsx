'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { createClient } from '@/lib/supabase/client';
import type { Member } from '@/types';

export default function AdminMembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [fullName, setFullName] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function loadMembers() {
    const supabase = createClient();
    const { data } = await supabase
      .from('members')
      .select('id, full_name, photo_url, created_at')
      .order('created_at', { ascending: false });
    setMembers(data ?? []);
  }

  useEffect(() => {
    loadMembers();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setMessage('Гишүүний нэрийг оруулна уу');
      return;
    }

    setStatus('saving');
    setMessage(null);
    const supabase = createClient();

    try {
      let photoUrl: string | null = null;

      if (photo) {
        const ext = photo.name.split('.').pop();
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('member-photos')
          .upload(path, photo, { upsert: false });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage.from('member-photos').getPublicUrl(path);
        photoUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase.from('members').insert({
        full_name: fullName.trim(),
        photo_url: photoUrl,
      });

      if (insertError) throw insertError;

      setFullName('');
      setPhoto(null);
      await loadMembers();
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Алдаа гарлаа');
      return;
    }
    setStatus('idle');
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-xl mx-auto px-6 py-12 w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-semibold text-navy-900">
            УИХ-ын гишүүд нэмэх
          </h1>
          <Link href="/admin" className="text-sm text-navy-700 font-medium hover:underline">
            ← Буцах
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-card border border-navy-100 p-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Овог, нэр</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Жишээ нь: Отгоны Саранчулуун"
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">
              Зураг <span className="text-navy-500 font-normal">(заавал биш)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="w-full text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={status === 'saving'}
            className="w-full py-2.5 rounded-card bg-navy-700 text-paper font-medium disabled:opacity-50"
          >
            {status === 'saving' ? 'Хадгалж байна...' : 'Гишүүн нэмэх'}
          </button>
          {message && <p className="text-sm text-seal-500">{message}</p>}
        </form>

        <h2 className="font-display text-lg font-semibold text-navy-900 mb-3">
          Бүртгэлтэй гишүүд ({members.length})
        </h2>
        <ul className="space-y-2">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex items-center gap-3 bg-white rounded-card border border-navy-100 p-3"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy-100 text-navy-700 text-xs font-semibold overflow-hidden">
                {m.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photo_url} alt={m.full_name} className="h-full w-full object-cover" />
                ) : (
                  m.full_name.slice(0, 2)
                )}
              </span>
              <span className="text-sm font-medium text-navy-900">{m.full_name}</span>
            </li>
          ))}
          {members.length === 0 && (
            <p className="text-sm text-navy-500">Одоогоор гишүүн бүртгэгдээгүй байна.</p>
          )}
        </ul>
      </main>
    </>
  );
}
