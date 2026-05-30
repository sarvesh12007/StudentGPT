import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { generateStudyPlan } from '@/services/gemini';
import { saveStudyPlan, getUserPlans, updatePlanTask } from '@/services/storage';
import type { StudyPlan } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import {
  CalendarDays,
  Sparkles,
  Plus,
  X,
  Clock,
  BookOpen,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Target,
} from 'lucide-react';

export default function PlannerPage() {
  const { user } = useAuth();
  const userId = user?.id || '';

  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectInput, setSubjectInput] = useState('');
  const [examDate, setExamDate] = useState('');
  const [studyHours, setStudyHours] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPlan, setCurrentPlan] = useState<StudyPlan | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([0, 1, 2]));

  const savedPlans = getUserPlans(userId);

  const addSubject = () => {
    if (subjectInput.trim() && !subjects.includes(subjectInput.trim())) {
      setSubjects([...subjects, subjectInput.trim()]);
      setSubjectInput('');
    }
  };

  const removeSubject = (s: string) => {
    setSubjects(subjects.filter(sub => sub !== s));
  };

  const handleGenerate = async () => {
    if (subjects.length === 0 || !examDate) return;
    setError('');
    setLoading(true);
    setCurrentPlan(null);

    try {
      const plan = await generateStudyPlan(subjects, examDate, studyHours);
      const saved = saveStudyPlan(userId, { subjects, examDate, studyHours, generatedPlan: plan });
      setCurrentPlan(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate plan');
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (dayIdx: number, taskIdx: number) => {
    if (!currentPlan) return;
    const newCompleted = !currentPlan.generatedPlan[dayIdx].tasks[taskIdx].completed;
    updatePlanTask(currentPlan.id, dayIdx, taskIdx, newCompleted);
    const updated = { ...currentPlan };
    updated.generatedPlan = [...updated.generatedPlan];
    updated.generatedPlan[dayIdx] = { ...updated.generatedPlan[dayIdx] };
    updated.generatedPlan[dayIdx].tasks = [...updated.generatedPlan[dayIdx].tasks];
    updated.generatedPlan[dayIdx].tasks[taskIdx] = {
      ...updated.generatedPlan[dayIdx].tasks[taskIdx],
      completed: newCompleted,
    };
    setCurrentPlan(updated);
  };

  const toggleDay = (dayIdx: number) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(dayIdx)) newExpanded.delete(dayIdx);
    else newExpanded.add(dayIdx);
    setExpandedDays(newExpanded);
  };

  const totalTasks = currentPlan?.generatedPlan.reduce((s, d) => s + d.tasks.length, 0) || 0;
  const completedTasks = currentPlan?.generatedPlan.reduce((s, d) => s + d.tasks.filter(t => t.completed).length, 0) || 0;
  const planProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4 anim-fade-down">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-300/40 dark:shadow-orange-900/30 transition-transform hover:scale-110 hover:rotate-3">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            AI Study Planner
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Create a personalized study schedule powered by AI
          </p>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 px-4 py-2 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all hover:scale-105 active:scale-95"
        >
          <Clock className="w-4 h-4" />
          History ({savedPlans.length})
          {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* History */}
      {showHistory && (
        <div className="anim-scale-in bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 divide-y divide-gray-100/50 dark:divide-gray-800/50 overflow-hidden">
          {savedPlans.length === 0 ? (
            <div className="p-6 text-center text-gray-500 dark:text-gray-400 text-sm">No study plans yet</div>
          ) : (
            savedPlans.map((plan, i) => (
              <button key={plan.id} onClick={() => { setCurrentPlan(plan); setShowHistory(false); }}
                className={`w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-all anim-fade-left anim-delay-${Math.min(i + 1, 8)}`}
              >
                <CalendarDays className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{plan.subjects.join(', ')}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Exam: {new Date(plan.examDate).toLocaleDateString()} · {plan.studyHours}h/day
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* Input Form */}
      {!currentPlan && (
        <div className="anim-fade-up anim-delay-1 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 space-y-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 animated-gradient" />

          {/* Subjects */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">📘 Subjects</label>
            <div className="flex gap-2">
              <input type="text" value={subjectInput}
                onChange={e => setSubjectInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSubject())}
                placeholder="Add a subject..."
                className="flex-1 px-4 py-3 bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-transparent transition-all"
              />
              <button onClick={addSubject}
                className="px-4 py-3 bg-orange-100/80 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 rounded-xl hover:bg-orange-200 dark:hover:bg-orange-950/70 transition-all hover:scale-105 active:scale-95"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            {subjects.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {subjects.map((s, i) => (
                  <span key={s} className={`anim-pop anim-delay-${Math.min(i + 1, 8)} inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100/80 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 rounded-lg text-sm font-medium`}>
                    {s}
                    <button onClick={() => removeSubject(s)} className="hover:text-orange-900 dark:hover:text-orange-100 transition-colors hover:scale-110">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Exam Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">📅 Exam Date</label>
            <input type="date" value={examDate} min={minDate} onChange={e => setExamDate(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-transparent transition-all"
            />
          </div>

          {/* Study Hours */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              ⏰ Daily Study Hours: <span className="text-orange-600 dark:text-orange-400 font-bold">{studyHours}h</span>
            </label>
            <input type="range" min={1} max={12} value={studyHours}
              onChange={e => setStudyHours(Number(e.target.value))} className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1h</span><span>6h</span><span>12h</span>
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading || subjects.length === 0 || !examDate}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold rounded-xl shadow-lg shadow-orange-300/40 dark:shadow-orange-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-5 h-5" />
            Generate Study Plan
          </button>
        </div>
      )}

      {error && <ErrorMessage message={error} onRetry={handleGenerate} />}
      {loading && <LoadingSpinner text="Creating your personalized study plan..." />}

      {/* Plan Display */}
      {currentPlan && !loading && (
        <div className="space-y-6">
          {/* Plan Header */}
          <div className="anim-fade-up relative overflow-hidden bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 animated-gradient rounded-2xl p-6 text-white">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-4 right-8 w-24 h-24 bg-white/10 rounded-full blur-xl" style={{ animation: 'float-particle 8s ease-in-out infinite' }} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
                    <Target className="w-6 h-6" />
                    Your Study Plan
                  </h2>
                  <p className="text-orange-100">{currentPlan.subjects.join(', ')} · Exam: {new Date(currentPlan.examDate).toLocaleDateString()}</p>
                </div>
                <button onClick={() => setCurrentPlan(null)}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium transition-all hover:scale-105 active:scale-95"
                >
                  Create New Plan
                </button>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-orange-100">Overall Progress</span>
                  <span className="font-bold text-lg">{planProgress}% ({completedTasks}/{totalTasks})</span>
                </div>
                <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full transition-all duration-500 relative"
                    style={{ width: `${Math.max(planProgress, 2)}%` }}
                  >
                    <div className="absolute inset-0 shimmer-bg" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Days */}
          <div className="space-y-3">
            {currentPlan.generatedPlan.map((day, dayIdx) => {
              const dayCompleted = day.tasks.filter(t => t.completed).length;
              const dayTotal = day.tasks.length;
              const isExpanded = expandedDays.has(dayIdx);
              const dayDate = new Date(day.date);
              const isToday = new Date().toDateString() === dayDate.toDateString();
              const isDone = dayCompleted === dayTotal && dayTotal > 0;

              return (
                <div key={dayIdx}
                  className={`anim-fade-up anim-delay-${Math.min(dayIdx + 1, 8)} bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border-2 overflow-hidden transition-all card-hover ${
                    isToday ? 'border-orange-300 dark:border-orange-700 shadow-lg shadow-orange-200/20'
                    : isDone ? 'border-emerald-200/60 dark:border-emerald-800/60'
                    : 'border-gray-200/40 dark:border-gray-800/40'
                  }`}
                >
                  <button onClick={() => toggleDay(dayIdx)}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                        isToday ? 'bg-orange-500 text-white shadow-lg shadow-orange-300/40 animate-pulse'
                        : isDone ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'bg-gray-100/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-400'
                      }`}>
                        D{day.day}
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                          Day {day.day}
                          {isToday && <span className="text-xs px-2 py-0.5 bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 rounded-full animate-pulse">Today</span>}
                          {isDone && <span className="text-xs px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-full">✓ Done</span>}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {dayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                          {' · '}{dayCompleted}/{dayTotal} completed
                        </p>
                      </div>
                    </div>
                    <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-2 anim-scale-in" style={{ animationDuration: '0.25s' }}>
                      {day.tasks.map((task, taskIdx) => (
                        <div key={taskIdx}
                          className={`flex items-start gap-3 p-3 rounded-lg transition-all hover:scale-[1.005] ${
                            task.completed ? 'bg-emerald-50/60 dark:bg-emerald-950/20' : 'bg-gray-50/60 dark:bg-gray-800/30'
                          }`}
                        >
                          <button onClick={() => toggleTask(dayIdx, taskIdx)} className="flex-shrink-0 mt-0.5 transition-transform hover:scale-125 active:scale-90">
                            {task.completed ? (
                              <CheckSquare className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Square className="w-5 h-5 text-gray-400 hover:text-orange-500 transition-colors" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium transition-all ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                              {task.topic}
                            </p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <BookOpen className="w-3 h-3" /> {task.subject}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {task.duration}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
