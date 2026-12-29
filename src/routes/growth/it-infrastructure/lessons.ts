import { devopsPlatformModules } from './data/devops-platform';
import { devopsReliabilityModules } from './data/devops-reliability';
import { linuxModules } from './data/linux';
import { networkingModules } from './data/networking';
import { securityBashModules } from './data/security-bash';
import type { LessonModule } from './types';

export type {
	LessonLab,
	LessonModule,
	LessonQuizItem,
	LessonReference,
	LessonSection,
	LessonTable,
	LessonTrack
} from './types';

export const lessons: LessonModule[] = [
	...linuxModules,
	...networkingModules,
	...securityBashModules,
	...devopsPlatformModules,
	...devopsReliabilityModules
];
