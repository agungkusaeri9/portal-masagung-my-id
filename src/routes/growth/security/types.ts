import type { CourseModule } from '$lib/types/learning';

export type SecurityTrack = 'Security Fundamentals' | 'DevSecOps & Advanced Infrastructure';

export type SecurityModule = CourseModule<SecurityTrack>;
