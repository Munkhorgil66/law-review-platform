import type { SectionRow, SectionWithVotes } from '@/types';

export function buildSectionTree(
  rows: SectionRow[],
  likeCounts: Record<string, number>,
  dislikeCounts: Record<string, number>,
  commentCounts: Record<string, number>,
  userVotes: Record<string, 'like' | 'dislike'> = {}
): SectionWithVotes[] {
  const sorted = [...rows].sort((a, b) => a.order_index - b.order_index);

  const nodes = new Map<string, SectionWithVotes>();
  for (const row of sorted) {
    nodes.set(row.id, {
      id: row.id,
      title: row.title,
      content: row.content,
      children: [],
      likes: likeCounts[row.id] ?? 0,
      dislikes: dislikeCounts[row.id] ?? 0,
      comment_count: commentCounts[row.id] ?? 0,
      userVote: userVotes[row.id] ?? null,
    });
  }

  const roots: SectionWithVotes[] = [];
  for (const row of sorted) {
    const node = nodes.get(row.id)!;
    if (row.parent_id && nodes.has(row.parent_id)) {
      nodes.get(row.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export function countBy(rows: { section_id: string }[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.section_id] = (counts[row.section_id] ?? 0) + 1;
  }
  return counts;
}

export function countByType(
  rows: { section_id: string; type: 'like' | 'dislike' }[],
  type: 'like' | 'dislike'
): Record<string, number> {
  return countBy(rows.filter((r) => r.type === type));
}
