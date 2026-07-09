'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SectionWithVotes, CommentRow } from '@/types';

const BADGE_STYLES = [
  'bg-navy-700 text-paper',
  'bg-ochre-500 text-navy-900',
  'bg-navy-100 text-navy-700',
];

function badgeClass(isTopLevel: boolean, depth: number) {
  if (isTopLevel) return BADGE_STYLES[0];
  return BADGE_STYLES[Math.min(depth, BADGE_STYLES.length - 1)];
}

function useAuthRedirect() {
  const router = useRouter();
  return function redirectToLogin() {
    const next = typeof window !== 'undefined' ? window.location.pathname : '/';
    router.push(`/login?next=${encodeURIComponent(next)}`);
  };
}

function CommentPanel({ sectionId }: { sectionId: string }) {
  const redirectToLogin = useAuthRedirect();
  const [comments, setComments] = useState<CommentRow[] | null>(null);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch(`/api/comment?section_id=${encodeURIComponent(sectionId)}`);
    const data = await res.json();
    setComments(data.comments ?? []);
  }

  if (comments === null) {
    load();
  }

  async function submit() {
    if (!text.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section_id: sectionId, text }),
      });

      if (res.status === 401) {
        redirectToLogin();
        return;
      }

      const data = await res.json();
      if (data.status === 'success') {
        setText('');
        await load();
      } else {
        setError(data.message ?? data.error ?? 'Сэтгэгдэл илгээхэд алдаа гарлаа');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-navy-50 rounded-card p-3 mt-2">
      <div className="space-y-2 mb-2">
        {comments === null && <p className="text-xs text-navy-500">Ачааллаж байна...</p>}
        {comments?.length === 0 && (
          <p className="text-xs text-navy-500">
            Одоогоор сэтгэгдэл алга. Эхний сэтгэгдлийг та бичээрэй!
          </p>
        )}
        {comments?.map((c) => (
          <div key={c.id} className="border-b border-navy-100 pb-2 last:border-none">
            <span className="text-sm font-medium text-navy-900">{c.author_name}</span>
            <span className="text-xs text-navy-500">
              {' '}— {new Date(c.created_at).toLocaleString('mn-MN')}
            </span>
            <p className="text-sm text-navy-700 mt-0.5">{c.text}</p>
          </div>
        ))}
      </div>
      {error && <p className="text-xs text-seal-500 mb-2">{error}</p>}
      <div className="flex gap-2 flex-wrap">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Сэтгэгдэл бичих..."
          className="text-sm px-2 py-1.5 rounded-card border border-navy-100 flex-1 min-w-[140px]"
        />
        <button
          onClick={submit}
          disabled={submitting}
          className="text-sm px-3 py-1.5 rounded-card bg-navy-700 text-paper font-medium disabled:opacity-50"
        >
          Илгээх
        </button>
      </div>
    </div>
  );
}

function SectionNode({ section, depth }: { section: SectionWithVotes; depth: number }) {
  const redirectToLogin = useAuthRedirect();
  const isTopLevel = depth === 0;
  const [likes, setLikes] = useState(section.likes);
  const [dislikes, setDislikes] = useState(section.dislikes);
  const [existingVote, setExistingVote] = useState<'like' | 'dislike' | null>(section.userVote ?? null);
  const [showComments, setShowComments] = useState(false);

  async function vote(type: 'like' | 'dislike') {
    if (existingVote || !section.id) return;
    const res = await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section_id: section.id, type }),
    });

    if (res.status === 401) {
      redirectToLogin();
      return;
    }

    const data = await res.json();
    if (data.status === 'success') {
      setLikes(data.likes);
      setDislikes(data.dislikes);
      setExistingVote(type);
    } else {
      alert(data.message ?? data.error ?? 'Санал өгөхөд алдаа гарлаа');
    }
  }

  const cardBorder = isTopLevel ? 'shadow-sm border border-navy-100' : 'border border-navy-50';

  return (
    <div className={`bg-white rounded-card p-4 mb-3 ${cardBorder}`}>
      <span
        className={`inline-block section-number font-mono text-xs px-2.5 py-1 rounded-full font-medium ${badgeClass(
          isTopLevel,
          depth
        )}`}
      >
        {section.title}
      </span>
      <p className="text-navy-900 mt-2 leading-relaxed whitespace-pre-wrap">{section.content}</p>

      {!isTopLevel && section.id && (
        <div className="border-t border-navy-50 pt-3 mt-3 flex items-center gap-2 flex-wrap">
          <button
            onClick={() => vote('like')}
            disabled={!!existingVote}
            className={`text-sm px-3 py-1.5 rounded-card border font-medium disabled:cursor-default ${
              existingVote === 'like'
                ? 'bg-navy-700 text-paper border-navy-700'
                : 'border-navy-100 text-navy-700 hover:border-navy-500'
            }`}
          >
            👍 {likes}
          </button>
          <button
            onClick={() => vote('dislike')}
            disabled={!!existingVote}
            className={`text-sm px-3 py-1.5 rounded-card border font-medium disabled:cursor-default ${
              existingVote === 'dislike'
                ? 'bg-seal-500 text-paper border-seal-500'
                : 'border-navy-100 text-navy-700 hover:border-navy-500'
            }`}
          >
            👎 {dislikes}
          </button>
          <button
            onClick={() => setShowComments((v) => !v)}
            className="text-sm px-3 py-1.5 rounded-card border border-navy-100 text-navy-700 hover:border-navy-500"
          >
            💬 {section.comment_count} сэтгэгдэл
          </button>
        </div>
      )}

      {showComments && section.id && <CommentPanel sectionId={section.id} />}

      {section.children.length > 0 && (
        <div className="mt-3 pl-4 border-l-2 border-navy-100">
          {section.children.map((child, i) => (
            <SectionNode key={child.id ?? i} section={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SectionTree({ sections }: { sections: SectionWithVotes[] }) {
  return (
    <div>
      {sections.map((section, i) => (
        <SectionNode key={section.id ?? i} section={section} depth={0} />
      ))}
    </div>
  );
}
