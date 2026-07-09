import type { SubmitterType, Member } from '@/types';

export interface SubmitterDisplay {
  name: string;
  initials: string;
  photoUrl: string | null;
}

export function getSubmitterDisplay(
  submitterType: SubmitterType | null,
  member: Member | null | undefined
): SubmitterDisplay {
  if (submitterType === 'president') {
    return { name: 'Монгол Улсын Ерөнхийлөгч', initials:'', photoUrl: 'https://scontent.fuln2-2.fna.fbcdn.net/v/t39.30808-6/251166163_192189906421885_271509707419782838_n.jpg?stp=dst-jpg_tt6&cstp=mx960x960&ctp=s960x960&_nc_cat=101&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=zhl0aEjbbZAQ7kNvwFMH7ZW&_nc_oc=AdrfZgjKN2ldkecofE9cqzMcvl9CxsKHySXvIMU309tYzx4NadJj2I6r5F8XsD8q2C0&_nc_zt=23&_nc_ht=scontent.fuln2-2.fna&_nc_gid=TxI9kGRZ_ElpJW3od_iN5w&_nc_ss=7b2a8&oh=00_AQB5-sCKWLcyVsiawerU3JkRsX7RM8XxwnCOrSUc9CIIpg&oe=6A552381' };
  }
  if (submitterType === 'government') {
    return { name: 'Монгол Улсын Засгийн газар', initials: '', photoUrl: 'https://scontent.fuln2-2.fna.fbcdn.net/v/t39.30808-6/272621702_471092671240128_5255588303384833635_n.jpg?stp=dst-jpg_tt6&cstp=mx2048x2048&ctp=s2048x2048&_nc_cat=101&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=M4Dk-mBbWDIQ7kNvwGBDZi5&_nc_oc=Adr903sCn3G3aga3ZlmlgeWV74zA8ZNLvwWJ3gJgSXItNKRKsJk3kh7vqAalkO4qknk&_nc_zt=23&_nc_ht=scontent.fuln2-2.fna&_nc_gid=WhNprNI-odGM4dYEliKJxA&_nc_ss=7b2a8&oh=00_AQAHZKVg8HUKcSDV6jSq7QWatM9T2UBvT9y6AjfpSNNlgQ&oe=6A55043E' };
  }
  if (submitterType === 'mp' && member) {
    return { name: member.full_name, initials: initialsOf(member.full_name), photoUrl: member.photo_url };
  }
  return { name: 'Тодорхойгүй эх үүсвэр', initials: '?', photoUrl: null };
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const SUBMITTER_FILTER_LABEL: Record<'all' | SubmitterType, string> = {
  all: 'Бүгд',
  president: 'Ерөнхийлөгч',
  government: 'Засгийн газар',
  mp: 'УИХ-ын гишүүд',
};
