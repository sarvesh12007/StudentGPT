import type { NoteContent, QuizQuestion, DayPlan, CareerRoadmap } from '@/types';
import { getApiKey } from './storage';

async function callGemini(prompt: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Please set your Google Gemini API key in Settings first.');
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Gemini API request failed');
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

function extractJSON(text: string): string {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) return match[1].trim();
  const braceMatch = text.match(/[\[{][\s\S]*[\]}]/);
  if (braceMatch) return braceMatch[0].trim();
  return text.trim();
}

export async function generateNotes(topic: string): Promise<NoteContent> {
  const prompt = `Generate comprehensive study notes for the topic: "${topic}".
Return ONLY a valid JSON object (no markdown, no code fences) with this exact structure:
{
  "summary": "A comprehensive 3-4 paragraph summary of the topic",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4", "point 5", "point 6", "point 7", "point 8"],
  "examPreparation": ["exam tip 1", "exam tip 2", "exam tip 3", "exam tip 4", "exam tip 5"],
  "additionalNotes": "Additional context, formulas, or important details for deeper understanding"
}
Make the content detailed, educational, and suitable for exam preparation. Include at least 8 key points and 5 exam tips.`;

  const raw = await callGemini(prompt);
  try {
    return JSON.parse(extractJSON(raw));
  } catch {
    return {
      summary: raw.substring(0, 500),
      keyPoints: raw.split('\n').filter(l => l.trim().startsWith('-') || l.trim().startsWith('•')).map(l => l.replace(/^[-•*]\s*/, '').trim()).slice(0, 8),
      examPreparation: ['Review the summary carefully', 'Focus on key concepts', 'Practice related problems'],
      additionalNotes: raw.substring(500, 1000) || 'Review all sections thoroughly.',
    };
  }
}

export async function generateQuiz(topic: string): Promise<QuizQuestion[]> {
  const prompt = `Generate exactly 10 multiple choice quiz questions about: "${topic}".
Return ONLY a valid JSON array (no markdown, no code fences) with this exact structure:
[
  {
    "question": "What is...?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0
  }
]
Each question must have exactly 4 options. correctAnswer is the 0-based index of the correct option.
Make questions educational and progressively harder. Cover different aspects of the topic.`;

  const raw = await callGemini(prompt);
  try {
    const parsed = JSON.parse(extractJSON(raw));
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(0, 10).map((q: QuizQuestion) => ({
        question: q.question,
        options: q.options.slice(0, 4),
        correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
      }));
    }
    throw new Error('Invalid format');
  } catch {
    throw new Error('Failed to generate quiz. Please try again.');
  }
}

export async function generateStudyPlan(
  subjects: string[],
  examDate: string,
  studyHours: number
): Promise<DayPlan[]> {
  const today = new Date();
  const exam = new Date(examDate);
  const daysUntilExam = Math.max(1, Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const daysToGenerate = Math.min(daysUntilExam, 14);

  const prompt = `Create a ${daysToGenerate}-day study plan for these subjects: ${subjects.join(', ')}.
The student has ${studyHours} hours per day to study. Exam is in ${daysUntilExam} days.
Return ONLY a valid JSON array (no markdown, no code fences) with this structure:
[
  {
    "day": 1,
    "date": "${today.toISOString().split('T')[0]}",
    "tasks": [
      {
        "subject": "Subject Name",
        "topic": "Specific topic to study",
        "duration": "1.5 hours",
        "completed": false
      }
    ]
  }
]
Generate exactly ${daysToGenerate} days. Distribute subjects evenly. Include revision days near the exam.
Each day should have 2-4 tasks that fit within ${studyHours} hours total.
Use sequential dates starting from today.`;

  const raw = await callGemini(prompt);
  try {
    const parsed = JSON.parse(extractJSON(raw));
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(0, daysToGenerate).map((day: DayPlan, i: number) => {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        return {
          day: i + 1,
          date: date.toISOString().split('T')[0],
          tasks: (day.tasks || []).map((t: { subject?: string; topic?: string; duration?: string }) => ({
            subject: t.subject || subjects[0],
            topic: t.topic || 'General review',
            duration: t.duration || '1 hour',
            completed: false,
          })),
        };
      });
    }
    throw new Error('Invalid format');
  } catch {
    throw new Error('Failed to generate study plan. Please try again.');
  }
}

export async function generateCareerRoadmap(career: string): Promise<CareerRoadmap> {
  const prompt = `Generate a comprehensive career roadmap for: "${career}".
Return ONLY a valid JSON object (no markdown, no code fences) with this structure:
{
  "career": "${career}",
  "overview": "A 2-3 paragraph overview of this career path, job prospects, and industry demand",
  "skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6", "skill7", "skill8"],
  "learningPath": [
    {
      "phase": "Phase 1: Fundamentals",
      "duration": "2-3 months",
      "topics": ["topic1", "topic2", "topic3", "topic4"]
    },
    {
      "phase": "Phase 2: Intermediate",
      "duration": "3-4 months",
      "topics": ["topic1", "topic2", "topic3"]
    },
    {
      "phase": "Phase 3: Advanced",
      "duration": "3-6 months",
      "topics": ["topic1", "topic2", "topic3"]
    },
    {
      "phase": "Phase 4: Specialization",
      "duration": "3-6 months",
      "topics": ["topic1", "topic2"]
    }
  ],
  "projects": ["project idea 1", "project idea 2", "project idea 3", "project idea 4", "project idea 5"],
  "careerPath": ["Entry Level Role", "Mid Level Role", "Senior Role", "Lead/Manager", "Director/VP"]
}
Include at least 8 skills, 4 learning phases, 5 project ideas, and 5 career levels.`;

  const raw = await callGemini(prompt);
  try {
    return JSON.parse(extractJSON(raw));
  } catch {
    throw new Error('Failed to generate career roadmap. Please try again.');
  }
}
