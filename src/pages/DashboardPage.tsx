import { useAuth } from '@/context/AuthContext';
import { getUserNotes, getUserQuizHistory, getUserPlans, getUserActivities } from '@/services/storage';
import {
  FileText,
  HelpCircle,
  CalendarDays,
  TrendingUp,
  Sparkles,
  Clock,
  ArrowRight,
  Rocket,
  Compass,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuth();
  const userId = user?.id || 'guest-student';

  const notes = getUserNotes(userId);
  const quizzes = getUserQuizHistory(userId);
  const plans = getUserPlans(userId);
  const activities = getUserActivities(userId);

  const totalTasks = plans.reduce((sum, p) => sum + p.generatedPlan.reduce((s, d) => s + d.tasks.length, 0), 0);
  const completedTasks = plans.reduce((sum, p) => sum + p.generatedPlan.reduce((s, d) => s + d.tasks.filter(t => t.completed).length, 0), 0);
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const avgScore = quizzes.length > 0
    ? Math.round(quizzes.reduce((sum, q) => sum + (q.score / q.totalQuestions) * 100, 0) / quizzes.length)
    : 0;

  const stats = [
    {
      label: 'Total Notes',
      value: notes.length,
      icon: FileText,
      color: 'from-blue-500 to-cyan-500',
      shadow: 'shadow-blue-300/40 dark:shadow-blue-900/30',
      bg: 'bg-blue-50/70 dark:bg-blue-950/30',
      iconBg: 'bg-blue-500',
    },
    {
      label: 'Quizzes Done',
      value: quizzes.length,
      icon: HelpCircle,
      color: 'from-emerald-500 to-green-500',
      shadow: 'shadow-emerald-300/40 dark:shadow-emerald-900/30',
      bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
      iconBg: 'bg-emerald-500',
    },
    {
      label: 'Study Plans',
      value: plans.length,
      icon: CalendarDays,
      color: 'from-orange-500 to-amber-500',
      shadow: 'shadow-orange-300/40 dark:shadow-orange-900/30',
      bg: 'bg-orange-50/70 dark:bg-orange-950/30',
      iconBg: 'bg-orange-500',
    },
    {
      label: 'Avg. Score',
      value: `${avgScore}%`,
      icon: TrendingUp,
      color: 'from-purple-500 to-pink-500',
      shadow: 'shadow-purple-300/40 dark:shadow-purple-900/30',
      bg: 'bg-purple-50/70 dark:bg-purple-950/30',
      iconBg: 'bg-purple-500',
    },
  ];

  const quickActions = [
    { label: 'Generate Notes', path: '/notes', icon: FileText, desc: 'AI-powered study notes', gradient: 'from-blue-500 to-cyan-500' },
    { label: 'Take a Quiz', path: '/quiz', icon: HelpCircle, desc: 'Test your knowledge', gradient: 'from-emerald-500 to-green-500' },
    { label: 'Study Planner', path: '/planner', icon: CalendarDays, desc: 'Plan your schedule', gradient: 'from-orange-500 to-amber-500' },
    { label: 'Career Path', path: '/career', icon: Compass, desc: 'Explore roadmaps', gradient: 'from-purple-500 to-pink-500' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const emoji = hour < 12 ? '🌅' : hour < 17 ? '☀️' : '🌙';

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* ─── HERO WELCOME SECTION ─── */}
      <div className="anim-fade-up relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 animated-gradient" />
        {/* Floating decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-4 right-12 w-32 h-32 bg-white/10 rounded-full blur-xl" style={{ animation: 'float-particle 8s ease-in-out infinite' }} />
          <div className="absolute bottom-4 left-16 w-24 h-24 bg-white/10 rounded-full blur-lg" style={{ animation: 'float-particle-reverse 10s ease-in-out infinite' }} />
          <div className="absolute top-1/2 right-1/3 w-16 h-16 bg-white/5 rounded-full blur-md" style={{ animation: 'float-particle 12s ease-in-out infinite', animationDelay: '-3s' }} />
          {/* Orbiting dot */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden sm:block">
            <div style={{ animation: 'orbit 20s linear infinite' }}>
              <div className="w-3 h-3 rounded-full bg-yellow-300/40" />
            </div>
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden sm:block">
            <div style={{ animation: 'orbit-reverse 15s linear infinite' }}>
              <div className="w-2 h-2 rounded-full bg-cyan-300/30" />
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3 anim-fade-down anim-delay-1">
            <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span className="text-sm font-medium text-indigo-200">{greeting} {emoji}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 anim-slide-bounce anim-delay-2">
            Welcome to StudentGPT Lite! 
          </h1>
          <p className="text-indigo-100 max-w-xl text-base sm:text-lg anim-fade-up anim-delay-3">
            Your free AI study assistant is ready. Generate notes, take quizzes, and plan your study schedule — all powered by AI.
          </p>

          {/* Progress bar */}
          <div className="mt-6 max-w-md anim-fade-up anim-delay-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-indigo-200 flex items-center gap-1.5">
                <Zap className="w-4 h-4" /> Study Progress
              </span>
              <span className="font-bold text-lg anim-count-glow">{progress}%</span>
            </div>
            <div className="h-3 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
              <div
                className="h-full bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 rounded-full transition-all duration-1000 ease-out relative"
                style={{ width: `${Math.max(progress, 3)}%` }}
              >
                {/* Shimmer on progress bar */}
                <div className="absolute inset-0 shimmer-bg" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── STATS GRID ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`anim-slide-bounce anim-delay-${index + 1} ${stat.bg} rounded-2xl p-5 border border-gray-200/40 dark:border-gray-800/40 card-hover backdrop-blur-sm relative overflow-hidden group`}
            >
              {/* Hover glow */}
              <div className={`absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-500`} />

              <div className={`w-11 h-11 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-3 shadow-lg ${stat.shadow} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white anim-count-glow">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* ─── QUICK ACTIONS ─── */}
      <div className="anim-fade-up anim-delay-5">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          Quick Actions
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.path}
                to={action.path}
                className={`anim-slide-bounce anim-delay-${index + 1} group relative overflow-hidden rounded-xl bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-800/50 p-5 card-hover`}
              >
                {/* Gradient bar at top */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${action.gradient} transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300`} />

                <div className={`w-12 h-12 bg-gradient-to-br ${action.gradient} rounded-xl flex items-center justify-center mb-3 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:rotate-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{action.label}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">{action.desc}</p>
                <ArrowRight className="w-4 h-4 text-gray-400 mt-3 group-hover:text-indigo-500 group-hover:translate-x-2 transition-all duration-300" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* ─── ACTIVITY + GETTING STARTED ─── */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Getting Started */}
        {notes.length === 0 && quizzes.length === 0 && (
          <div className="lg:col-span-2 anim-fade-right anim-delay-6">
            <div className="relative overflow-hidden p-6 bg-gradient-to-br from-emerald-50/80 to-cyan-50/80 dark:from-emerald-950/30 dark:to-cyan-950/30 rounded-xl border border-emerald-200/50 dark:border-emerald-800/50 backdrop-blur-sm">
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-emerald-400/10 rounded-full blur-xl" />
              <div className="flex items-center gap-2 mb-3">
                <Rocket className="w-6 h-6 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                <h4 className="font-bold text-gray-900 dark:text-white text-lg">Get Started!</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                Add your free Gemini API key to unlock AI-powered notes, quizzes, study plans, and career roadmaps.
              </p>
              <Link
                to="/settings"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-cyan-600 text-white text-sm font-medium rounded-lg shadow-lg shadow-emerald-200/40 dark:shadow-emerald-900/30 hover:shadow-xl transition-all hover:scale-105 active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                Setup API Key
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className={`${notes.length === 0 && quizzes.length === 0 ? 'lg:col-span-3' : 'lg:col-span-5'} anim-fade-up anim-delay-6`}>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-500" />
            Recent Activity
          </h3>
          <div className="bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 divide-y divide-gray-100/50 dark:divide-gray-800/50 overflow-hidden">
            {activities.length === 0 ? (
              <div className="p-10 text-center anim-scale-in">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">No activity yet</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Generate some notes or take a quiz to get started!</p>
              </div>
            ) : (
              activities.slice(0, 5).map((activity, index) => (
                <div
                  key={activity.id}
                  className={`flex items-start gap-3 p-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors anim-fade-left anim-delay-${index + 1}`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform hover:scale-110 ${
                    activity.type === 'note'
                      ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                      : activity.type === 'quiz'
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                      : 'bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400'
                  }`}>
                    {activity.type === 'note' ? <FileText className="w-4 h-4" /> :
                     activity.type === 'quiz' ? <HelpCircle className="w-4 h-4" /> :
                     <CalendarDays className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{activity.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{activity.description}</p>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
