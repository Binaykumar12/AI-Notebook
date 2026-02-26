export interface Note {
  id: string;
  title: string;
  content: string;
  rawText: string;
  summary: string;
  subject: string;
  topic: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  quizQuestions?: QuizQuestion[];
  revisionDates?: string[];
  lastRevised?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface ProcessedImage {
  rawText: string;
  structuredContent: string;
  title: string;
  subject: string;
  topic: string;
  summary: string;
  quizQuestions: QuizQuestion[];
  revisionSchedule: string[];
}

export interface SubjectGroup {
  subject: string;
  topics: TopicGroup[];
  noteCount: number;
}

export interface TopicGroup {
  topic: string;
  notes: Note[];
}
