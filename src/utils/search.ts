import { COURSES } from '../data/registry';
import type { ContentBlock } from '../data/types';

export type SearchMatchKind =
  | 'course'
  | 'module'
  | 'lesson'
  | 'heading'
  | 'keyNumbers'
  | 'equation'
  | 'table'
  | 'callout'
  | 'bullets'
  | 'paragraph'
  | 'image';

export interface SearchDocument {
  id: string;
  kind: SearchMatchKind;
  courseId: string;
  courseTitle: string;
  moduleId?: string;
  moduleTitle?: string;
  lessonId?: string;
  lessonTitle?: string;
  blockIndex?: number;
  title: string;
  snippet: string;
  normalizedText: string;
  normalizedTitle: string;
  route: string;
  priority: number;
}

export interface SearchResult extends SearchDocument {
  score: number;
}

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

export function normalizeSearchText(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\*\*/g, '')
    .replace(/\$+/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function stripFormatting(input: string): string {
  return input
    .replace(/\*\*/g, '')
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBlockText(block: ContentBlock): { title: string; text: string; priority: number } {
  switch (block.type) {
    case 'heading':
      return { title: block.text, text: block.text, priority: 75 };
    case 'keyNumbers':
      return {
        title: block.items.map((i) => `${i.label}: ${i.value}`).join(' • '),
        text: block.items
          .map((i) => `${i.label} ${i.value} ${i.note ?? ''}`)
          .join(' — '),
        priority: 72,
      };
    case 'equation':
      return {
        title: block.title ?? 'معادلة علمية',
        text: `${block.title ?? ''} ${block.latex} ${block.explanation ?? ''}`,
        priority: 70,
      };
    case 'callout':
      return {
        title: block.title,
        text: `${block.title} ${block.text}`,
        priority: 65,
      };
    case 'table':
      return {
        title: block.caption ?? block.headers.join(' | '),
        text: `${block.caption ?? ''} ${block.headers.join(' ')} ${block.rows
          .map((r) => r.join(' '))
          .join(' ')}`,
        priority: 62,
      };
    case 'bullets':
      return {
        title: block.items
          .map((i) => i.title)
          .filter(Boolean)
          .slice(0, 3)
          .join(' • ') || 'نقاط رئيسية',
        text: block.items.map((i) => `${i.title ?? ''} ${i.text}`).join(' • '),
        priority: 55,
      };
    case 'paragraph':
      return {
        title: stripFormatting(block.text).slice(0, 72),
        text: block.text,
        priority: 45,
      };
    case 'image':
      return {
        title: block.caption,
        text: `${block.caption} ${block.sourceLabel ?? ''}`,
        priority: 40,
      };
  }
}

let cachedIndex: SearchDocument[] | null = null;

export function getSearchIndex(): SearchDocument[] {
  if (cachedIndex) return cachedIndex;

  const docs: SearchDocument[] = [];

  for (const course of COURSES) {
    docs.push({
      id: `course:${course.id}`,
      kind: 'course',
      courseId: course.id,
      courseTitle: course.titleAr,
      title: course.titleAr,
      snippet: `${course.titleEn} — ${course.description}`,
      normalizedTitle: normalizeSearchText(`${course.titleAr} ${course.titleEn}`),
      normalizedText: normalizeSearchText(
        `${course.titleAr} ${course.titleEn} ${course.category} ${course.description}`
      ),
      route: `/course/${course.id}`,
      priority: 100,
    });

    for (const mod of course.modules) {
      const modSummary = mod.summary ?? mod.description ?? '';
      docs.push({
        id: `module:${course.id}:${mod.id}`,
        kind: 'module',
        courseId: course.id,
        courseTitle: course.titleAr,
        moduleId: mod.id,
        moduleTitle: `الوحدة ${mod.number}: ${mod.titleAr}`,
        title: `الوحدة ${mod.number}: ${mod.titleAr}`,
        snippet: modSummary,
        normalizedTitle: normalizeSearchText(
          `${mod.number} ${mod.titleAr} ${mod.titleEn ?? ''}`
        ),
        normalizedText: normalizeSearchText(
          `${mod.number} ${mod.titleAr} ${mod.titleEn ?? ''} ${modSummary}`
        ),
        route: `/course/${course.id}/module/${mod.id}`,
        priority: 92,
      });

      for (const lesson of mod.lessons) {
        const lessonRoute = `/course/${course.id}/module/${mod.id}/lesson/${lesson.id}`;
        const tagsStr = lesson.tags?.join(' ') ?? '';

        docs.push({
          id: `lesson:${lesson.id}`,
          kind: 'lesson',
          courseId: course.id,
          courseTitle: course.titleAr,
          moduleId: mod.id,
          moduleTitle: `الوحدة ${mod.number}: ${mod.titleAr}`,
          lessonId: lesson.id,
          lessonTitle: lesson.titleAr,
          title: lesson.titleAr,
          snippet: lesson.summary ?? lesson.titleEn ?? '',
          normalizedTitle: normalizeSearchText(
            `${lesson.titleAr} ${lesson.titleEn ?? ''} ${tagsStr}`
          ),
          normalizedText: normalizeSearchText(
            `${lesson.titleAr} ${lesson.titleEn ?? ''} ${lesson.summary ?? ''} ${tagsStr}`
          ),
          route: lessonRoute,
          priority: 88,
        });

        lesson.blocks.forEach((block, blockIndex) => {
          const { title, text, priority } = extractBlockText(block);
          const cleanSnippet = stripFormatting(text);
          docs.push({
            id: `block:${lesson.id}:${blockIndex}`,
            kind: block.type,
            courseId: course.id,
            courseTitle: course.titleAr,
            moduleId: mod.id,
            moduleTitle: `الوحدة ${mod.number}: ${mod.titleAr}`,
            lessonId: lesson.id,
            lessonTitle: lesson.titleAr,
            blockIndex,
            title: stripFormatting(title),
            snippet:
              cleanSnippet.length > 160
                ? `${cleanSnippet.slice(0, 160)}...`
                : cleanSnippet,
            normalizedTitle: normalizeSearchText(title),
            normalizedText: normalizeSearchText(
              `${title} ${text} ${lesson.titleAr} ${tagsStr}`
            ),
            route: `${lessonRoute}?block=${blockIndex}`,
            priority,
          });
        });
      }
    }
  }

  cachedIndex = docs;
  return docs;
}

export function searchOffline(rawQuery: string, limit = 24): SearchResult[] {
  const normalized = normalizeSearchText(rawQuery);
  if (!normalized) return [];

  const tokens = normalized.split(' ').filter((t) => t.length > 0);
  if (tokens.length === 0) return [];

  const index = getSearchIndex();
  const matches: SearchResult[] = [];

  for (const doc of index) {
    const allTokensMatch = tokens.every((tok) => doc.normalizedText.includes(tok));
    if (!allTokensMatch) continue;

    let score = doc.priority;
    if (doc.normalizedTitle.includes(normalized)) {
      score += 45;
    } else if (tokens.every((tok) => doc.normalizedTitle.includes(tok))) {
      score += 25;
    }
    if (doc.normalizedText.includes(normalized)) {
      score += 18;
    }

    matches.push({ ...doc, score });
  }

  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, limit);
}

export const MATCH_KIND_LABELS: Record<SearchMatchKind, string> = {
  course: 'دورة',
  module: 'وحدة',
  lesson: 'درس',
  heading: 'عنوان',
  keyNumbers: 'أرقام مهمة',
  equation: 'معادلة',
  table: 'جدول',
  callout: 'تنبيه / قاعدة',
  bullets: 'نقاط',
  paragraph: 'شرح',
  image: 'صورة',
};
