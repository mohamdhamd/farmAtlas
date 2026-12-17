import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { COURSES, getTotalStats } from '../data/registry';
import type { Course, ModuleData } from '../data/types';

export type ThemeMode = 'light' | 'sepia' | 'dark';
export type FontSizeMode = 'normal' | 'large';

export interface LessonNote {
  text: string;
  updatedAt: string;
}

export interface LastVisitedLesson {
  courseId: string;
  moduleId: string;
  lessonId: string;
  visitedAt: string;
}

export interface BookmarkEntry {
  id: string; // lessonId or `${lessonId}::block::${blockIndex}`
  kind: 'lesson' | 'block';
  courseId: string;
  moduleId: string;
  lessonId: string;
  blockIndex?: number;
  title: string;
  subtitle?: string;
  createdAt: string;
}

export interface QuizScoreRecord {
  score: number;
  total: number;
  completedAt: string;
}

export interface StudyBackupPayload {
  app: 'FarmAtlas';
  version: 1 | 2;
  exportedAt: string;
  studiedLessons: Record<string, string>;
  lessonNotes: Record<string, LessonNote>;
  bookmarks?: Record<string, BookmarkEntry>;
  quizScores?: Record<string, QuizScoreRecord>;
  preferences?: {
    theme?: ThemeMode;
    fontSize?: FontSizeMode;
  };
}

interface ProgressSummary {
  completed: number;
  total: number;
  percent: number;
}

interface StudyContextValue {
  studiedLessons: Record<string, string>;
  lessonNotes: Record<string, LessonNote>;
  bookmarks: Record<string, BookmarkEntry>;
  quizScores: Record<string, QuizScoreRecord>;
  theme: ThemeMode;
  fontSize: FontSizeMode;
  lastVisited: LastVisitedLesson | null;
  isStudied: (lessonId: string) => boolean;
  toggleStudied: (lessonId: string) => boolean;
  getNote: (lessonId: string) => LessonNote | undefined;
  saveNote: (lessonId: string, text: string) => void;
  isBookmarked: (bookmarkId: string) => boolean;
  toggleBookmark: (entry: Omit<BookmarkEntry, 'createdAt'>) => boolean;
  removeBookmark: (bookmarkId: string) => void;
  getQuizScore: (moduleKey: string) => QuizScoreRecord | undefined;
  saveQuizScore: (moduleKey: string, score: number, total: number) => void;
  clearQuizScore: (moduleKey: string) => void;
  setTheme: (theme: ThemeMode) => void;
  cycleTheme: () => ThemeMode;
  setFontSize: (size: FontSizeMode) => void;
  toggleFontSize: () => void;
  recordVisit: (courseId: string, moduleId: string, lessonId: string) => void;
  getModuleProgress: (mod: ModuleData) => ProgressSummary;
  getCourseProgress: (course: Course) => ProgressSummary;
  getOverallProgress: () => ProgressSummary & {
    notesCount: number;
    bookmarksCount: number;
  };
  exportBackup: () => void;
  importBackup: (
    rawJson: string,
    mode?: 'merge' | 'replace'
  ) => { ok: boolean; message: string };
}

const KEYS = {
  studied: 'farmatlas:studied',
  notes: 'farmatlas:notes',
  bookmarks: 'farmatlas:bookmarks',
  quizScores: 'farmatlas:quizScores',
  theme: 'farmatlas:theme',
  fontSize: 'farmatlas:fontSize',
  lastVisited: 'farmatlas:lastVisited',
} as const;

const THEME_ORDER: ThemeMode[] = ['light', 'sepia', 'dark'];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.theme);
    if (saved === 'dark' || saved === 'light' || saved === 'sepia') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getInitialFontSize(): FontSizeMode {
  try {
    const saved = localStorage.getItem(KEYS.fontSize);
    if (saved === 'normal' || saved === 'large') return saved;
  } catch {
    // ignore
  }
  return 'normal';
}

const StudyContext = createContext<StudyContextValue | undefined>(undefined);

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [studiedLessons, setStudiedLessons] = useState<Record<string, string>>(() =>
    readJson<Record<string, string>>(KEYS.studied, {})
  );
  const [lessonNotes, setLessonNotes] = useState<Record<string, LessonNote>>(() =>
    readJson<Record<string, LessonNote>>(KEYS.notes, {})
  );
  const [bookmarks, setBookmarks] = useState<Record<string, BookmarkEntry>>(() =>
    readJson<Record<string, BookmarkEntry>>(KEYS.bookmarks, {})
  );
  const [quizScores, setQuizScores] = useState<Record<string, QuizScoreRecord>>(() =>
    readJson<Record<string, QuizScoreRecord>>(KEYS.quizScores, {})
  );
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [fontSize, setFontSizeState] = useState<FontSizeMode>(getInitialFontSize);
  const [lastVisited, setLastVisited] = useState<LastVisitedLesson | null>(() =>
    readJson<LastVisitedLesson | null>(KEYS.lastVisited, null)
  );

  // Sync 3-way theme with <html> (`data-theme` + `.dark` class) & meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      // ignore quota errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'dark' ? '#0B0D11' : theme === 'sepia' ? '#F5EFE6' : '#065F46'
      );
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.fontSize, fontSize);
    } catch {
      // ignore
    }
  }, [fontSize]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.studied, JSON.stringify(studiedLessons));
    } catch {
      // ignore
    }
  }, [studiedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.notes, JSON.stringify(lessonNotes));
    } catch {
      // ignore
    }
  }, [lessonNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.bookmarks, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.quizScores, JSON.stringify(quizScores));
    } catch {
      // ignore
    }
  }, [quizScores]);

  useEffect(() => {
    try {
      if (lastVisited) {
        localStorage.setItem(KEYS.lastVisited, JSON.stringify(lastVisited));
      }
    } catch {
      // ignore
    }
  }, [lastVisited]);

  const isStudied = useCallback(
    (lessonId: string) => Boolean(studiedLessons[lessonId]),
    [studiedLessons]
  );

  const toggleStudied = useCallback((lessonId: string) => {
    let nextState = false;
    setStudiedLessons((prev) => {
      const next = { ...prev };
      if (next[lessonId]) {
        delete next[lessonId];
        nextState = false;
      } else {
        next[lessonId] = new Date().toISOString();
        nextState = true;
      }
      return next;
    });
    return nextState;
  }, []);

  const getNote = useCallback(
    (lessonId: string) => lessonNotes[lessonId],
    [lessonNotes]
  );

  const saveNote = useCallback((lessonId: string, text: string) => {
    setLessonNotes((prev) => {
      const trimmed = text.trim();
      if (!trimmed) {
        if (!prev[lessonId]) return prev;
        const next = { ...prev };
        delete next[lessonId];
        return next;
      }
      return {
        ...prev,
        [lessonId]: {
          text,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const isBookmarked = useCallback(
    (bookmarkId: string) => Boolean(bookmarks[bookmarkId]),
    [bookmarks]
  );

  const toggleBookmark = useCallback((entry: Omit<BookmarkEntry, 'createdAt'>) => {
    let added = false;
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[entry.id]) {
        delete next[entry.id];
        added = false;
      } else {
        next[entry.id] = {
          ...entry,
          createdAt: new Date().toISOString(),
        };
        added = true;
      }
      return next;
    });
    return added;
  }, []);

  const removeBookmark = useCallback((bookmarkId: string) => {
    setBookmarks((prev) => {
      if (!prev[bookmarkId]) return prev;
      const next = { ...prev };
      delete next[bookmarkId];
      return next;
    });
  }, []);

  const getQuizScore = useCallback(
    (moduleKey: string) => quizScores[moduleKey],
    [quizScores]
  );

  const saveQuizScore = useCallback(
    (moduleKey: string, score: number, total: number) => {
      setQuizScores((prev) => ({
        ...prev,
        [moduleKey]: {
          score,
          total,
          completedAt: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const clearQuizScore = useCallback((moduleKey: string) => {
    setQuizScores((prev) => {
      if (!prev[moduleKey]) return prev;
      const next = { ...prev };
      delete next[moduleKey];
      return next;
    });
  }, []);

  const setTheme = useCallback((next: ThemeMode) => setThemeState(next), []);
  const cycleTheme = useCallback(() => {
    let nextTheme: ThemeMode = 'light';
    setThemeState((current) => {
      const idx = THEME_ORDER.indexOf(current);
      nextTheme = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
      return nextTheme;
    });
    return nextTheme;
  }, []);

  const setFontSize = useCallback((next: FontSizeMode) => setFontSizeState(next), []);
  const toggleFontSize = useCallback(
    () => setFontSizeState((f) => (f === 'normal' ? 'large' : 'normal')),
    []
  );

  const recordVisit = useCallback(
    (courseId: string, moduleId: string, lessonId: string) => {
      setLastVisited({
        courseId,
        moduleId,
        lessonId,
        visitedAt: new Date().toISOString(),
      });
    },
    []
  );

  const getModuleProgress = useCallback(
    (mod: ModuleData): ProgressSummary => {
      const total = mod.lessons.length;
      if (total === 0) return { completed: 0, total: 0, percent: 0 };
      const completed = mod.lessons.filter((l) => Boolean(studiedLessons[l.id])).length;
      return {
        completed,
        total,
        percent: Math.round((completed / total) * 100),
      };
    },
    [studiedLessons]
  );

  const getCourseProgress = useCallback(
    (course: Course): ProgressSummary => {
      let total = 0;
      let completed = 0;
      for (const mod of course.modules) {
        total += mod.lessons.length;
        for (const les of mod.lessons) {
          if (studiedLessons[les.id]) completed += 1;
        }
      }
      return {
        completed,
        total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    },
    [studiedLessons]
  );

  const getOverallProgress = useCallback(() => {
    const { totalLessons } = getTotalStats();
    let completed = 0;
    for (const course of COURSES) {
      for (const mod of course.modules) {
        for (const les of mod.lessons) {
          if (studiedLessons[les.id]) completed += 1;
        }
      }
    }
    const notesCount = Object.values(lessonNotes).filter(
      (n) => n.text.trim().length > 0
    ).length;
    const bookmarksCount = Object.keys(bookmarks).length;

    return {
      completed,
      total: totalLessons,
      percent: totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0,
      notesCount,
      bookmarksCount,
    };
  }, [studiedLessons, lessonNotes, bookmarks]);

  const exportBackup = useCallback(() => {
    const payload: StudyBackupPayload = {
      app: 'FarmAtlas',
      version: 2,
      exportedAt: new Date().toISOString(),
      studiedLessons,
      lessonNotes,
      bookmarks,
      quizScores,
      preferences: {
        theme,
        fontSize,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `farmatlas-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [studiedLessons, lessonNotes, bookmarks, quizScores, theme, fontSize]);

  const importBackup = useCallback(
    (rawJson: string, mode: 'merge' | 'replace' = 'merge') => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<StudyBackupPayload>;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, message: 'صيغة ملف النسخة الاحتياطية غير صالحة.' };
        }
        if (parsed.app && parsed.app !== 'FarmAtlas') {
          return {
            ok: false,
            message: 'هذا الملف لا ينتمي إلى تطبيق أطلس المربي (FarmAtlas).',
          };
        }

        const nextStudied: Record<string, string> = {};
        if (parsed.studiedLessons && typeof parsed.studiedLessons === 'object') {
          for (const [k, v] of Object.entries(parsed.studiedLessons)) {
            if (typeof v === 'string') nextStudied[k] = v;
          }
        }

        const nextNotes: Record<string, LessonNote> = {};
        if (parsed.lessonNotes && typeof parsed.lessonNotes === 'object') {
          for (const [k, v] of Object.entries(parsed.lessonNotes)) {
            if (v && typeof v === 'object' && typeof v.text === 'string') {
              nextNotes[k] = {
                text: v.text,
                updatedAt:
                  typeof v.updatedAt === 'string'
                    ? v.updatedAt
                    : new Date().toISOString(),
              };
            }
          }
        }

        const nextBookmarks: Record<string, BookmarkEntry> = {};
        if (parsed.bookmarks && typeof parsed.bookmarks === 'object') {
          for (const [k, v] of Object.entries(parsed.bookmarks)) {
            if (
              v &&
              typeof v === 'object' &&
              typeof v.id === 'string' &&
              typeof v.lessonId === 'string' &&
              typeof v.title === 'string'
            ) {
              nextBookmarks[k] = v as BookmarkEntry;
            }
          }
        }

        const nextQuizScores: Record<string, QuizScoreRecord> = {};
        if (parsed.quizScores && typeof parsed.quizScores === 'object') {
          for (const [k, v] of Object.entries(parsed.quizScores)) {
            if (
              v &&
              typeof v === 'object' &&
              typeof v.score === 'number' &&
              typeof v.total === 'number'
            ) {
              nextQuizScores[k] = {
                score: v.score,
                total: v.total,
                completedAt:
                  typeof v.completedAt === 'string'
                    ? v.completedAt
                    : new Date().toISOString(),
              };
            }
          }
        }

        if (mode === 'replace') {
          setStudiedLessons(nextStudied);
          setLessonNotes(nextNotes);
          setBookmarks(nextBookmarks);
          setQuizScores(nextQuizScores);
        } else {
          setStudiedLessons((prev) => ({ ...prev, ...nextStudied }));
          setLessonNotes((prev) => ({ ...prev, ...nextNotes }));
          setBookmarks((prev) => ({ ...prev, ...nextBookmarks }));
          setQuizScores((prev) => ({ ...prev, ...nextQuizScores }));
        }

        if (
          parsed.preferences?.fontSize === 'normal' ||
          parsed.preferences?.fontSize === 'large'
        ) {
          setFontSizeState(parsed.preferences.fontSize);
        }
        if (
          parsed.preferences?.theme === 'light' ||
          parsed.preferences?.theme === 'sepia' ||
          parsed.preferences?.theme === 'dark'
        ) {
          setThemeState(parsed.preferences.theme);
        }

        const studiedCount = Object.keys(nextStudied).length;
        const notesCount = Object.keys(nextNotes).length;
        const bookmarksCount = Object.keys(nextBookmarks).length;
        return {
          ok: true,
          message: `تم استيراد ${studiedCount} درس، ${notesCount} ملاحظة، و${bookmarksCount} عنصر بالمفضلة بنجاح.`,
        };
      } catch {
        return { ok: false, message: 'تعذّر قراءة ملف JSON — تأكد من سلامة الملف.' };
      }
    },
    []
  );

  return (
    <StudyContext.Provider
      value={{
        studiedLessons,
        lessonNotes,
        bookmarks,
        quizScores,
        theme,
        fontSize,
        lastVisited,
        isStudied,
        toggleStudied,
        getNote,
        saveNote,
        isBookmarked,
        toggleBookmark,
        removeBookmark,
        getQuizScore,
        saveQuizScore,
        clearQuizScore,
        setTheme,
        cycleTheme,
        setFontSize,
        toggleFontSize,
        recordVisit,
        getModuleProgress,
        getCourseProgress,
        getOverallProgress,
        exportBackup,
        importBackup,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
