export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  topic: string;
  content: NoteContent;
  createdAt: string;
}

export interface NoteContent {
  summary: string;
  keyPoints: string[];
  examPreparation: string[];
  additionalNotes: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface QuizHistory {
  id: string;
  userId: string;
  topic: string;
  score: number;
  totalQuestions: number;
  questions: QuizQuestion[];
  userAnswers: number[];
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  subjects: string[];
  examDate: string;
  studyHours: number;
  generatedPlan: DayPlan[];
  createdAt: string;
}

export interface DayPlan {
  day: number;
  date: string;
  tasks: StudyTask[];
}

export interface StudyTask {
  subject: string;
  topic: string;
  duration: string;
  completed: boolean;
}

export interface CareerRoadmap {
  career: string;
  overview: string;
  skills: string[];
  learningPath: RoadmapPhase[];
  projects: string[];
  careerPath: string[];
}

export interface RoadmapPhase {
  phase: string;
  duration: string;
  topics: string[];
}

export interface Activity {
  id: string;
  type: 'note' | 'quiz' | 'plan';
  title: string;
  description: string;
  createdAt: string;
}
