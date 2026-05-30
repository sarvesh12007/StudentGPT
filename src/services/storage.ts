import type { User, Note, QuizHistory, StudyPlan, Activity } from '@/types';

const KEYS = {
  USERS: 'studentgpt_users',
  CURRENT_USER: 'studentgpt_current_user',
  NOTES: 'studentgpt_notes',
  QUIZZES: 'studentgpt_quizzes',
  PLANS: 'studentgpt_plans',
  ACTIVITIES: 'studentgpt_activities',
  THEME: 'studentgpt_theme',
  API_KEY: 'studentgpt_gemini_key',
};

function getItem<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36) + str.length.toString(36);
}

// --- Users ---
export function registerUser(username: string, email: string, password: string): User | null {
  const users = getItem<User[]>(KEYS.USERS, []);
  if (users.find(u => u.email === email)) return null;
  const user: User = {
    id: generateId(),
    username,
    email,
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  setItem(KEYS.USERS, users);
  return user;
}

export function loginUser(email: string, password: string): User | null {
  const users = getItem<User[]>(KEYS.USERS, []);
  const user = users.find(u => u.email === email && u.passwordHash === simpleHash(password));
  return user || null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    setItem(KEYS.CURRENT_USER, user);
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }
}

export function getCurrentUser(): User | null {
  return getItem<User | null>(KEYS.CURRENT_USER, null);
}

// --- Notes ---
export function saveNote(userId: string, topic: string, content: Note['content']): Note {
  const notes = getItem<Note[]>(KEYS.NOTES, []);
  const note: Note = {
    id: generateId(),
    userId,
    topic,
    content,
    createdAt: new Date().toISOString(),
  };
  notes.push(note);
  setItem(KEYS.NOTES, notes);
  addActivity(userId, 'note', `Generated notes: ${topic}`, `AI-generated study notes for ${topic}`);
  return note;
}

export function getUserNotes(userId: string): Note[] {
  const notes = getItem<Note[]>(KEYS.NOTES, []);
  return notes.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getNoteById(noteId: string): Note | undefined {
  const notes = getItem<Note[]>(KEYS.NOTES, []);
  return notes.find(n => n.id === noteId);
}

export function deleteNote(noteId: string): void {
  const notes = getItem<Note[]>(KEYS.NOTES, []);
  setItem(KEYS.NOTES, notes.filter(n => n.id !== noteId));
}

// --- Quizzes ---
export function saveQuizHistory(userId: string, quiz: Omit<QuizHistory, 'id' | 'userId' | 'createdAt'>): QuizHistory {
  const quizzes = getItem<QuizHistory[]>(KEYS.QUIZZES, []);
  const entry: QuizHistory = {
    ...quiz,
    id: generateId(),
    userId,
    createdAt: new Date().toISOString(),
  };
  quizzes.push(entry);
  setItem(KEYS.QUIZZES, quizzes);
  addActivity(userId, 'quiz', `Completed quiz: ${quiz.topic}`, `Scored ${quiz.score}/${quiz.totalQuestions}`);
  return entry;
}

export function getUserQuizHistory(userId: string): QuizHistory[] {
  const quizzes = getItem<QuizHistory[]>(KEYS.QUIZZES, []);
  return quizzes.filter(q => q.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// --- Study Plans ---
export function saveStudyPlan(userId: string, plan: Omit<StudyPlan, 'id' | 'userId' | 'createdAt'>): StudyPlan {
  const plans = getItem<StudyPlan[]>(KEYS.PLANS, []);
  const entry: StudyPlan = {
    ...plan,
    id: generateId(),
    userId,
    createdAt: new Date().toISOString(),
  };
  plans.push(entry);
  setItem(KEYS.PLANS, plans);
  addActivity(userId, 'plan', `Created study plan`, `Subjects: ${plan.subjects.join(', ')}`);
  return entry;
}

export function getUserPlans(userId: string): StudyPlan[] {
  const plans = getItem<StudyPlan[]>(KEYS.PLANS, []);
  return plans.filter(p => p.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function updatePlanTask(planId: string, dayIndex: number, taskIndex: number, completed: boolean): void {
  const plans = getItem<StudyPlan[]>(KEYS.PLANS, []);
  const plan = plans.find(p => p.id === planId);
  if (plan && plan.generatedPlan[dayIndex] && plan.generatedPlan[dayIndex].tasks[taskIndex]) {
    plan.generatedPlan[dayIndex].tasks[taskIndex].completed = completed;
    setItem(KEYS.PLANS, plans);
  }
}

// --- Activities ---
function addActivity(_userId: string, type: Activity['type'], title: string, description: string): void {
  const activities = getItem<Activity[]>(KEYS.ACTIVITIES, []);
  activities.push({
    id: generateId(),
    type,
    title,
    description,
    createdAt: new Date().toISOString(),
  });
  setItem(KEYS.ACTIVITIES, activities);
}

export function getUserActivities(_userId: string): Activity[] {
  const activities = getItem<(Activity & { userId?: string })[]>(KEYS.ACTIVITIES, []);
  return activities
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);
}

// --- Theme ---
export function getTheme(): 'dark' | 'light' {
  return getItem<'dark' | 'light'>(KEYS.THEME, 'light');
}

export function setTheme(theme: 'dark' | 'light'): void {
  setItem(KEYS.THEME, theme);
}

// --- API Key ---
export function getApiKey(): string {
  return getItem<string>(KEYS.API_KEY, '');
}

export function setApiKey(key: string): void {
  setItem(KEYS.API_KEY, key);
}
