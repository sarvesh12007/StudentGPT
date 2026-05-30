import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getUserNotes, getUserQuizHistory, getUserPlans } from '@/services/storage';
import {
  History,
  FileText,
  HelpCircle,
  CalendarDays,
  Trophy,
  Clock,
  BookOpen,
} from 'lucide-react';

type Tab = 'notes' | 'quizzes' | 'plans';

export default function HistoryPage() {
  const { user } = useAuth();
  const userId = user?.id || '';
  const [tab, setTab] = useState<Tab>('notes');

  const notes = getUserNotes(userId);
  const quizzes = getUserQuizHistory(userId);
  const plans = getUserPlans(userId);

  const tabs = [
    { id: 'notes' as Tab, label: 'Notes', icon: FileText, count: notes.length },
    { id: 'quizzes' as Tab, label: 'Quizzes', icon: HelpCircle, count: quizzes.length },
    { id: 'plans' as Tab, label: 'Study Plans', icon: CalendarDays, count: plans.length },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="anim-fade-down">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-pink-300/40 dark:shadow-pink-900/30 transition-transform hover:scale-110 hover:rotate-3">
            <History className="w-5 h-5 text-white" />
          </div>
          History
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          View your past notes, quizzes, and study plans
        </p>
      </div>

      {/* Tabs */}
      <div className="anim-fade-up anim-delay-1 flex gap-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm p-1.5 rounded-xl border border-gray-200/40 dark:border-gray-800/40">
        {tabs.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all duration-250 ${
                active
                  ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-md'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/30 dark:hover:bg-gray-800/30'
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform ${active ? 'scale-110' : ''}`} />
              <span className="hidden sm:inline">{t.label}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full transition-colors ${
                active
                  ? 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                  : 'bg-gray-200/60 dark:bg-gray-700/60 text-gray-500 dark:text-gray-400'
              }`}>
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="space-y-3" key={tab}>
        {/* Notes Tab */}
        {tab === 'notes' && (
          notes.length === 0 ? (
            <EmptyState icon={FileText} text="No notes yet. Generate your first AI notes!" />
          ) : (
            notes.map((note, i) => (
              <div key={note.id} className={`anim-fade-up anim-delay-${Math.min(i + 1, 8)} bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-5 card-hover`}>
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 bg-blue-100/80 dark:bg-blue-950/50 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110">
                    <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{note.topic}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                      {note.content.summary.substring(0, 150)}...
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(note.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" /> {note.content.keyPoints.length} key points</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )
        )}

        {/* Quizzes Tab */}
        {tab === 'quizzes' && (
          quizzes.length === 0 ? (
            <EmptyState icon={HelpCircle} text="No quizzes completed yet. Take your first quiz!" />
          ) : (
            quizzes.map((quiz, i) => {
              const pct = Math.round((quiz.score / quiz.totalQuestions) * 100);
              return (
                <div key={quiz.id} className={`anim-fade-up anim-delay-${Math.min(i + 1, 8)} bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-5 card-hover`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform hover:scale-110 ${
                      pct >= 70 ? 'bg-emerald-100/80 dark:bg-emerald-950/50'
                      : pct >= 40 ? 'bg-amber-100/80 dark:bg-amber-950/50'
                      : 'bg-red-100/80 dark:bg-red-950/50'
                    }`}>
                      <Trophy className={`w-5 h-5 ${
                        pct >= 70 ? 'text-emerald-600 dark:text-emerald-400'
                        : pct >= 40 ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{quiz.topic}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(quiz.createdAt).toLocaleDateString()}</span>
                        <span>{quiz.totalQuestions} questions</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-lg font-bold ${
                        pct >= 70 ? 'text-emerald-600 dark:text-emerald-400'
                        : pct >= 40 ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                      }`}>
                        {quiz.score}/{quiz.totalQuestions}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{pct}%</p>
                    </div>
                  </div>
                </div>
              );
            })
          )
        )}

        {/* Plans Tab */}
        {tab === 'plans' && (
          plans.length === 0 ? (
            <EmptyState icon={CalendarDays} text="No study plans yet. Create your first one!" />
          ) : (
            plans.map((plan, i) => {
              const totalT = plan.generatedPlan.reduce((s, d) => s + d.tasks.length, 0);
              const completedT = plan.generatedPlan.reduce((s, d) => s + d.tasks.filter(t => t.completed).length, 0);
              const prog = totalT > 0 ? Math.round((completedT / totalT) * 100) : 0;
              return (
                <div key={plan.id} className={`anim-fade-up anim-delay-${Math.min(i + 1, 8)} bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-5 card-hover`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100/80 dark:bg-orange-950/50 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform hover:scale-110">
                      <CalendarDays className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">{plan.subjects.join(', ')}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(plan.createdAt).toLocaleDateString()}</span>
                        <span>Exam: {new Date(plan.examDate).toLocaleDateString()}</span>
                        <span>{plan.studyHours}h/day</span>
                      </div>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-500 dark:text-gray-400">Progress</span>
                          <span className="font-medium text-gray-700 dark:text-gray-300">{prog}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-200/60 dark:bg-gray-700/60 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500 relative"
                            style={{ width: `${prog}%` }}
                          >
                            <div className="absolute inset-0 shimmer-bg" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: typeof FileText; text: string }) {
  return (
    <div className="anim-scale-in bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-12 text-center">
      <div className="w-16 h-16 bg-gray-100/80 dark:bg-gray-800/80 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform hover:scale-110 hover:rotate-6">
        <Icon className="w-8 h-8 text-gray-300 dark:text-gray-600" />
      </div>
      <p className="text-gray-500 dark:text-gray-400 font-medium">{text}</p>
    </div>
  );
}
