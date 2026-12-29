import type { CourseModule } from '$lib/types/learning';

export type LessonTrack = 'Infrastructure Fundamentals' | 'Infrastructure & DevOps';

export type {
	LessonLab,
	LessonQuizItem,
	LessonReference,
	LessonSection,
	LessonTable
} from '$lib/types/learning';

export type LessonModule = CourseModule<LessonTrack>;
