'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { createClient } from '@/lib/supabase/client';
import type { BillCategory, SubmitterType, Member } from '@/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BillCategory>('draft');
  const [submitterType, setSubmitterType] = useState<SubmitterType>('mp');
  const [memberId, setMemberId] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('members')
      .select('id, full_name, photo_url, created_at')
      .order('full_name', { ascending: true })
      .then(({ data }) => setMembers(data ?? []));
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setMessage('Файлаа сонгоно уу');
      return;
    }
    if (submitterType === 'mp' && !memberId) {
      setMessage('Аль УИХ-ын гишүүн болохыг сонгоно уу');
      return;
    }

    setStatus('uploading');
    setMessage(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('category', category);
    formData.append('submitter_type', submitterType);
    if (submitterType === 'mp') formData.append('member_id', memberId);

    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();

    if (data.status === 'success') {
      setStatus('success');
      setMessage('Амжилттай орууллаа.');
      setTitle('');
      setFile(null);
      router.push(`/bills/detail/${data.bill_id}`);
    } else {
      setStatus('error');
      setMessage(data.error ?? 'Алдаа гарлаа');
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-xl mx-auto px-6 py-12 w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-semibold text-navy-900">
            Хуулийн төсөл оруулах
          </h1>
          <div className="flex items-center gap-4">
            <Link href="/admin/members" className="text-sm text-navy-700 font-medium hover:underline">
              Гишүүд нэмэх
            </Link>
            <button onClick={handleSignOut} className="text-sm text-navy-500 hover:text-navy-900">
              Гарах
            </button>
          </div>
        </div>

        <form onSubmit={handleUpload} className="space-y-5 bg-white rounded-card border border-navy-100 p-6">
          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">
              Хуулийн төслийн нэр
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Жишээ нь: Татварын тухай хуульд нэмэлт өөрчлөлт оруулах тухай"
              className="w-full px-3 py-2 rounded-card border border-navy-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Ангилал</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={category === 'draft'}
                  onChange={() => setCategory('draft')}
                />
                Боловсруулж буй
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={category === 'submitted'}
                  onChange={() => setCategory('submitted')}
                />
                Өргөн мэдүүлсэн
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">Хэн оруулж байгаа</label>
            <div className="flex gap-3 flex-wrap mb-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={submitterType === 'president'}
                  onChange={() => setSubmitterType('president')}
                />
                Ерөнхийлөгч
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={submitterType === 'government'}
                  onChange={() => setSubmitterType('government')}
                />
                Засгийн газар
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={submitterType === 'mp'}
                  onChange={() => setSubmitterType('mp')}
                />
                УИХ-ын гишүүн
              </label>
            </div>

            {submitterType === 'mp' && (
              <select
                required
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full px-3 py-2 rounded-card border border-navy-100"
              >
                <option value="">-- Гишүүн сонгох --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name}
                  </option>
                ))}
              </select>
            )}
            {submitterType === 'mp' && members.length === 0 && (
              <p className="text-xs text-seal-500 mt-1">
                Одоогоор гишүүн бүртгэгдээгүй байна.{' '}
                <Link href="/admin/members" className="underline">
                  Эхлээд гишүүн нэмнэ үү
                </Link>
                .
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-700 mb-1">
              Файл (.docx эсвэл .txt)
            </label>
            <input
              type="file"
              accept=".docx,.txt"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'uploading'}
            className="w-full py-2.5 rounded-card bg-navy-700 text-paper font-medium disabled:opacity-50"
          >
            {status === 'uploading' ? 'Боловсруулж байна...' : 'Файлыг задлаад хадгалах'}
          </button>

          {message && (
            <p className={`text-sm ${status === 'error' ? 'text-seal-500' : 'text-navy-700'}`}>
              {message}
            </p>
          )}
        </form>
      </main>
    </>
  );
}
