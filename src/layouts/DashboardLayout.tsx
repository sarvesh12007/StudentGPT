import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import AnimatedBackground from '@/components/AnimatedBackground';
import {
  LayoutDashboard,
  FileText,
  HelpCircle,
  CalendarDays,
  Compass,
  History,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  GraduationCap,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-indigo-500' },
  { path: '/notes', label: 'AI Notes', icon: FileText, color: 'text-blue-500' },
  { path: '/quiz', label: 'AI Quiz', icon: HelpCircle, color: 'text-emerald-500' },
  { path: '/planner', label: 'Study Planner', icon: CalendarDays, color: 'text-orange-500' },
  { path: '/career', label: 'Career Roadmap', icon: Compass, color: 'text-purple-500' },
  { path: '/history', label: 'History', icon: History, color: 'text-pink-500' },
  { path: '/settings', label: 'Settings', icon: Settings, color: 'text-gray-500' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { dark, toggle } = useTheme();
  const location = useLocation();

  const currentPage = navItems.find(item => location.pathname.startsWith(item.path));

  return (
    <div className="min-h-screen flex relative">
      {/* Animated Background */}
      <AnimatedBackground />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden anim-scale-in"
          style={{ animationDuration: '0.2s' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/80 dark:bg-gray-900/90 glass border-r border-gray-200/60 dark:border-gray-800/60 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200/60 dark:border-gray-800/60">
            <div className="relative w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-300/40 dark:shadow-indigo-900/40 animated-gradient group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6 text-white" />
              {/* Pulse ring */}
              <div className="absolute inset-0 rounded-xl border-2 border-indigo-400/30 animate-ping" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                StudentGPT
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">AI Study Assistant</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-auto lg:hidden text-gray-400 hover:text-gray-600 transition-colors hover:rotate-90 duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-250 group relative overflow-hidden ${
                    active
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 shadow-sm shadow-indigo-200/50 dark:shadow-indigo-900/30'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-white/60 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                  style={{ animationDelay: `${index * 0.04}s` }}
                >
                  {/* Active background shimmer */}
                  {active && (
                    <div className="absolute inset-0 shimmer-bg opacity-50" />
                  )}
                  <Icon className={`w-5 h-5 transition-all duration-200 ${
                    active
                      ? `${item.color} group-hover:scale-110`
                      : 'group-hover:scale-110'
                  }`} />
                  <span className="relative">{item.label}</span>
                  {active && (
                    <ChevronRight className="w-4 h-4 ml-auto text-indigo-400 anim-fade-left" style={{ animationDuration: '0.3s' }} />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-4 py-4 border-t border-gray-200/60 dark:border-gray-800/60">
            <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-indigo-50/80 to-purple-50/80 dark:from-indigo-950/40 dark:to-purple-950/40 rounded-xl border border-indigo-100/50 dark:border-indigo-900/30">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-full flex items-center justify-center text-white text-sm shadow-lg shadow-emerald-200/40 dark:shadow-emerald-900/30">
                🎓
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">Free for Students</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Powered by Gemini AI</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-w-0 relative">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/60 dark:bg-gray-900/60 glass border-b border-gray-200/50 dark:border-gray-800/50">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100/60 dark:hover:bg-gray-800/60 transition-all hover:scale-105 active:scale-95"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="anim-fade-down" style={{ animationDuration: '0.3s' }}>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {currentPage?.label || 'StudentGPT Lite'}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggle}
                className="p-2.5 rounded-xl bg-gray-100/70 dark:bg-gray-800/70 text-gray-600 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-gray-700/80 transition-all duration-300 hover:scale-105 active:scale-95 hover:rotate-12"
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Page content with entrance animation */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="page-enter" key={location.pathname}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
