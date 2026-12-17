import type { Course, CourseMetadata, Lesson, ModuleData } from './types';

// Course 1: Dairy Production & Herd Management
import dairyCourseMeta from './courses/dairy-production/course.json';
import dairyModule04 from './courses/dairy-production/module-04.json';
import dairyModule05 from './courses/dairy-production/module-05.json';
import dairyModule06 from './courses/dairy-production/module-06.json';
import dairyModule07 from './courses/dairy-production/module-07.json';
import dairyModule08 from './courses/dairy-production/module-08.json';

/**
 * Central Course Registry
 * ---------------------------------------------------------------------------
 * To add a new module to an existing course:
 *   1. Drop `module-XX.json` into `src/data/courses/<course-folder>/`
 *   2. Import it above and add it to the course's `modules` array below.
 *
 * To add a brand new course:
 *   1. Create `src/data/courses/<new-course>/course.json` + `module-01.json`
 *   2. Import them above and register one entry in `COURSES` below.
 */
export const COURSES: Course[] = [
  {
    ...(dairyCourseMeta as unknown as CourseMetadata),
    modules: [
      dairyModule04 as unknown as ModuleData,
      dairyModule05 as unknown as ModuleData,
      dairyModule06 as unknown as ModuleData,
      dairyModule07 as unknown as ModuleData,
      dairyModule08 as unknown as ModuleData,
    ],
  },
];

export function getCourseById(courseId?: string): Course | undefined {
  if (!courseId) return undefined;
  return COURSES.find((c) => c.id === courseId);
}

export function getModuleById(
  courseId?: string,
  moduleId?: string
): { course: Course; module: ModuleData } | undefined {
  const course = getCourseById(courseId);
  if (!course || !moduleId) return undefined;
  const module = course.modules.find((m) => m.id === moduleId);
  if (!module) return undefined;
  return { course, module };
}

export interface LessonContext {
  course: Course;
  module: ModuleData;
  lesson: Lesson;
  lessonIndex: number;
  prevLesson?: { courseId: string; moduleId: string; lesson: Lesson };
  nextLesson?: { courseId: string; moduleId: string; lesson: Lesson };
}

export function getLessonContext(
  courseId?: string,
  moduleId?: string,
  lessonId?: string
): LessonContext | undefined {
  const found = getModuleById(courseId, moduleId);
  if (!found || !lessonId) return undefined;

  const { course, module } = found;
  const flatCourseLessons: Array<{ moduleId: string; lesson: Lesson }> = [];
  for (const mod of course.modules) {
    for (const les of mod.lessons) {
      flatCourseLessons.push({ moduleId: mod.id, lesson: les });
    }
  }

  const flatIdx = flatCourseLessons.findIndex(
    (entry) => entry.moduleId === module.id && entry.lesson.id === lessonId
  );
  if (flatIdx === -1) return undefined;

  const lessonIndex = module.lessons.findIndex((l) => l.id === lessonId);
  const prev = flatIdx > 0 ? flatCourseLessons[flatIdx - 1] : undefined;
  const next =
    flatIdx < flatCourseLessons.length - 1 ? flatCourseLessons[flatIdx + 1] : undefined;

  return {
    course,
    module,
    lesson: flatCourseLessons[flatIdx].lesson,
    lessonIndex,
    prevLesson: prev ? { courseId: course.id, ...prev } : undefined,
    nextLesson: next ? { courseId: course.id, ...next } : undefined,
  };
}

export function getTotalStats() {
  let totalModules = 0;
  let totalLessons = 0;
  for (const course of COURSES) {
    totalModules += course.modules.length;
    for (const mod of course.modules) {
      totalLessons += mod.lessons.length;
    }
  }
  return {
    totalCourses: COURSES.length,
    totalModules,
    totalLessons,
  };
}
