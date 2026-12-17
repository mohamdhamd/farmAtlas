export type HeadingBlock = {
  type: 'heading';
  level: 2 | 3;
  text: string;
};

export type ParagraphBlock = {
  type: 'paragraph';
  text: string;
};

export type BulletItem = {
  title?: string;
  text: string;
};

export type BulletsBlock = {
  type: 'bullets';
  items: BulletItem[];
};

export type TableBlock = {
  type: 'table';
  caption?: string;
  headers: string[];
  rows: string[][];
};

export type EquationBlock = {
  type: 'equation';
  title?: string;
  latex: string;
  explanation?: string;
};

export type CalloutVariant = 'tip' | 'warning' | 'rule' | 'example';

export type CalloutBlock = {
  type: 'callout';
  variant: CalloutVariant;
  title: string;
  text: string;
};

export type ImageBlock = {
  type: 'image';
  url: string;
  caption: string;
  sourceLabel?: string;
};

export type KeyNumberItem = {
  label: string;
  value: string;
  note?: string;
};

export type KeyNumbersBlock = {
  type: 'keyNumbers';
  items: KeyNumberItem[];
};

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | BulletsBlock
  | TableBlock
  | EquationBlock
  | CalloutBlock
  | ImageBlock
  | KeyNumbersBlock;

export const CHEAT_SHEET_BLOCK_TYPES: ReadonlySet<ContentBlock['type']> = new Set([
  'keyNumbers',
  'equation',
  'table',
  'callout',
]);

export type LifeStage = 'calf' | 'heifer' | 'dry' | 'lactating' | 'general';

export const LIFE_STAGE_LABELS: Record<LifeStage, string> = {
  calf: 'عجل رضيع',
  heifer: 'عجلة',
  dry: 'بقرة جافة',
  lactating: 'بقرة حلابة',
  general: 'عام',
};

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  order?: number;
  titleAr: string;
  titleEn?: string;
  summary?: string;
  estimatedMinutes?: number;
  tags?: string[];
  lifeStage?: LifeStage;
  blocks: ContentBlock[];
}

export interface ModuleData {
  id: string;
  courseId?: string;
  number: string | number;
  titleAr: string;
  titleEn?: string;
  description?: string;
  summary?: string;
  estimatedMinutes?: number;
  lessons: Lesson[];
  quiz?: QuizQuestion[];
}

export type CourseColor = 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'teal';

export interface CourseModuleRef {
  id: string;
  number: string | number;
  titleAr: string;
  titleEn?: string;
  file?: string;
  estimatedMinutes?: number;
}

export interface CourseMetadata {
  id: string;
  titleAr: string;
  titleEn: string;
  institution?: string;
  category: string;
  description: string;
  icon: string;
  color?: CourseColor;
  accentColor?: string;
  modules?: CourseModuleRef[];
}

export interface Course extends Omit<CourseMetadata, 'modules'> {
  modules: ModuleData[];
}

export type GlossaryCategory =
  | 'هضم وطاقة'
  | 'بروتين'
  | 'معادلات ومقاييس'
  | 'إدارة ورعاية';

export interface GlossaryEntry {
  term: string;
  fullEn: string;
  titleAr: string;
  shortAr: string;
  category: GlossaryCategory;
}

/**
 * Resolves a lesson's physiological life stage with graceful fallback for
 * legacy JSON files that do not declare `lifeStage` explicitly.
 */
export function resolveLessonLifeStage(lesson: Lesson, mod?: ModuleData): LifeStage {
  if (lesson.lifeStage) return lesson.lifeStage;
  if (lesson.id === 'm5-l1' || lesson.id.includes('calf') || lesson.id.includes('colostrum')) {
    return 'calf';
  }
  if (lesson.id === 'm5-l2' || lesson.id.includes('heifer')) {
    return 'heifer';
  }
  if (lesson.id === 'm5-l3' || lesson.id.includes('dry')) {
    return 'dry';
  }
  if (lesson.id.startsWith('m4-') || mod?.id === 'module-04') {
    return 'lactating';
  }
  return 'general';
}
