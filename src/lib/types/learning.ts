export interface LessonTable {
	caption?: string;
	headers: string[];
	rows: string[][];
}

export interface LessonSection {
	id: string;
	title: string;
	paragraphs: string[];
	bullets?: string[];
	table?: LessonTable;
	diagramTitle?: string;
	diagram?: string;
	codeTitle?: string;
	code?: string;
	callout?: {
		tone: 'tip' | 'warning' | 'info';
		title: string;
		text: string;
	};
}

export interface LessonQuizItem {
	question: string;
	answer: string;
}

export interface LessonLab {
	title: string;
	scenario: string;
	steps: string[];
	codeTitle: string;
	code: string;
	expectedOutput?: string;
}

export interface LessonReference {
	label: string;
	url: string;
}

export interface CourseModule<TTrack extends string = string> {
	id: string;
	num: string;
	track: TTrack;
	category: string;
	categoryColor: string;
	duration: string;
	title: string;
	goal: string;
	objectives: string[];
	sections: LessonSection[];
	lab: LessonLab;
	quizzes: LessonQuizItem[];
	references?: LessonReference[];
}
