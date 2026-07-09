export type BillCategory = 'draft' | 'submitted';
export type SubmitterType = 'president' | 'government' | 'mp';

export interface Member {
  id: string;
  full_name: string;
  photo_url: string | null;
  created_at: string;
}

export interface Bill {
  id: string;
  title: string;
  category: BillCategory;
  source_filename: string | null;
  uploaded_by: string | null;
  created_at: string;
  submitter_type: SubmitterType | null;
  member_id: string | null;
  member?: Member | null;
}

export interface SectionRow {
  id: string;
  bill_id: string;
  parent_id: string | null;
  title: string;
  content: string;
  level: number;
  order_index: number;
}

/** parseLawHierarchy-ийн гаралт — Supabase-д хадгалахаас өмнөх мод хэлбэр */
export interface ParsedSection {
  title: string;
  content: string;
  children: ParsedSection[];
}

/** Клиент рүү буцаах, votes/comments шингэсэн мод */
export interface SectionWithVotes extends ParsedSection {
  id?: string;
  likes: number;
  dislikes: number;
  comment_count: number;
  userVote?: VoteType | null;
  children: SectionWithVotes[];
}

export interface CommentRow {
  id: string;
  section_id: string;
  author_name: string;
  text: string;
  created_at: string;
}

export type VoteType = 'like' | 'dislike';

export type Gender = 'male' | 'female';

export interface CitizenDetails {
  id: string;
  full_name: string;
  phone: string;
  register_number: string;
  address: string | null;
  gender: Gender | null;
  created_at: string;
}
