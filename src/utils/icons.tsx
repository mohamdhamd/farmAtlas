import {
  BookOpen,
  Calculator,
  Dna,
  FlaskConical,
  Leaf,
  Milk,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Tractor,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import type { CourseColor } from '../data/types';

const ICON_MAP: Record<string, LucideIcon> = {
  Milk,
  Sprout,
  Wheat,
  Calculator,
  Stethoscope,
  Tractor,
  Leaf,
  FlaskConical,
  Dna,
  ShieldCheck,
  BookOpen,
};

export function getCourseIcon(name?: string): LucideIcon {
  if (!name) return BookOpen;
  return ICON_MAP[name] ?? BookOpen;
}

export interface CourseColorStyles {
  badge: string;
  iconBg: string;
  bar: string;
  ring: string;
  accentText: string;
}

export const COURSE_COLOR_STYLES: Record<CourseColor, CourseColorStyles> = {
  emerald: {
    badge: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300',
    iconBg: 'bg-emerald-800 text-emerald-50 dark:bg-emerald-700 dark:text-white',
    bar: 'bg-emerald-700 dark:bg-emerald-500',
    ring: 'hover:border-emerald-400 dark:hover:border-emerald-700',
    accentText: 'text-emerald-800 dark:text-emerald-400',
  },
  teal: {
    badge: 'bg-teal-100 text-teal-900 dark:bg-teal-950/70 dark:text-teal-300',
    iconBg: 'bg-teal-700 text-white dark:bg-teal-600',
    bar: 'bg-teal-600 dark:bg-teal-400',
    ring: 'hover:border-teal-400 dark:hover:border-teal-700',
    accentText: 'text-teal-800 dark:text-teal-400',
  },
  amber: {
    badge: 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300',
    iconBg: 'bg-amber-700 text-white dark:bg-amber-600',
    bar: 'bg-amber-600 dark:bg-amber-500',
    ring: 'hover:border-amber-400 dark:hover:border-amber-700',
    accentText: 'text-amber-800 dark:text-amber-400',
  },
  sky: {
    badge: 'bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-300',
    iconBg: 'bg-sky-700 text-white dark:bg-sky-600',
    bar: 'bg-sky-600 dark:bg-sky-400',
    ring: 'hover:border-sky-400 dark:hover:border-sky-700',
    accentText: 'text-sky-800 dark:text-sky-400',
  },
  violet: {
    badge: 'bg-violet-100 text-violet-900 dark:bg-violet-950/70 dark:text-violet-300',
    iconBg: 'bg-violet-700 text-white dark:bg-violet-600',
    bar: 'bg-violet-600 dark:bg-violet-400',
    ring: 'hover:border-violet-400 dark:hover:border-violet-700',
    accentText: 'text-violet-800 dark:text-violet-400',
  },
  rose: {
    badge: 'bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-300',
    iconBg: 'bg-rose-700 text-white dark:bg-rose-600',
    bar: 'bg-rose-600 dark:bg-rose-400',
    ring: 'hover:border-rose-400 dark:hover:border-rose-700',
    accentText: 'text-rose-800 dark:text-rose-400',
  },
};
