import type { ParsedSection } from '@/types';

/**
 * Хуулийн текстийг шаталсан бүтэц (Зүйл -> Хэсэг -> Заалт) рүү хөрвүүлнэ.
 * Энэ бол таны Python дахь parse_law_hierarchy функцын TypeScript хувилбар.
 *
 * - "дугаар"/"дүгээр" хоёуланг таньдаг (эгшгийн зохицол)
 * - (?!\d) negative lookahead ашиглаж, "7.1.5-д заасан" мэт өөр зүйл рүү
 *   иш татсан дугаарыг шинэ заалт мэтээр буруу тусгаарлахаас сэргийлнэ
 */
function splitIntoLines(text: string): string[] {
  const withBreaks = text.replace(
    /(\d+ (?:дугаар|дүгээр) зүйл\.|\d+\.\d+\.\d+\.(?!\d)|\d+\.\d+\.(?!\d))/g,
    '\n$1'
  );

  return withBreaks
    .split('\n')
    .map((line) => line.split(/\s+/).filter(Boolean).join(' ').trim())
    .filter((line) => line.length > 0);
}

interface RawElement {
  num: string;
  content: string;
}

const LINE_PATTERN =
  /^(\d+ (?:дугаар|дүгээр) зүйл\.|\d+\.\d+\.\d+\.(?!\d)|\d+\.\d+\.(?!\d))\s*(.*)$/;

function splitIntoElements(lines: string[]): RawElement[] {
  const elements: RawElement[] = [];

  for (const line of lines) {
    const match = line.match(LINE_PATTERN);
    if (match) {
      elements.push({ num: match[1].trim(), content: match[2].trim() });
    } else if (elements.length > 0) {
      elements[elements.length - 1].content += ' ' + line;
    }
  }

  return elements;
}

export function parseLawHierarchy(text: string): ParsedSection[] {
  const lines = splitIntoLines(text);
  const rawElements = splitIntoElements(lines);

  const hierarchy: ParsedSection[] = [];
  let currentZuil: ParsedSection | null = null;
  let currentHeseg: ParsedSection | null = null;

  for (const elem of rawElements) {
    const { num, content } = elem;
    const dotCount = num.split('.').length;

    // А. "Зүйл" (жишээ нь "2 дугаар зүйл.")
    if (num.includes('дүгээр зүйл') || num.includes('дугаар зүйл')) {
      currentZuil = { title: num, content, children: [] };
      hierarchy.push(currentZuil);
      currentHeseg = null;
      continue;
    }

    // Б. Гурван оронтой тоо, жишээ нь "1.1.1." -> split өгвөл 4 элемент
    if (dotCount === 4) {
      const leaf: ParsedSection = { title: num, content, children: [] };
      if (currentHeseg) {
        currentHeseg.children.push(leaf);
      } else if (currentZuil) {
        currentZuil.children.push(leaf);
      }
      continue;
    }

    // В. Хоёр оронтой тоо, жишээ нь "1.1." -> split өгвөл 3 элемент
    if (dotCount === 3) {
      currentHeseg = { title: num, content, children: [] };
      if (currentZuil) {
        currentZuil.children.push(currentHeseg);
      } else {
        hierarchy.push(currentHeseg);
      }
    }
  }

  return hierarchy;
}
