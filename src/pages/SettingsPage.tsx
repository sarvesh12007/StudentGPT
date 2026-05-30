import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { getApiKey, setApiKey as saveApiKey } from '@/services/storage';
import {
  Settings,
  Key,
  Palette,
  Sun,
  Moon,
  CheckCircle,
  ExternalLink,
  Shield,
  Sparkles,
  GraduationCap,
} from 'lucide-react';

export default function SettingsPage() {
  const { dark, toggle } = useTheme();
  const [apiKey, setApiKey] = useState(getApiKey());
  const [saved, setSaved] = useState(false);

  const handleSaveKey = () => {
    saveApiKey(apiKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="anim-fade-down">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-gray-500 to-slate-600 rounded-xl flex items-center justify-center shadow-lg shadow-gray-300/40 dark:shadow-gray-900/30 transition-transform hover:scale-110 hover:rotate-3">
            <Settings className="w-5 h-5 text-white" />
          </div>
          Settings
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Configure your AI assistant and preferences
        </p>
      </div>

      {/* API Key */}
      <div className="anim-fade-up anim-delay-1 relative overflow-hidden bg-gradient-to-r from-amber-50/80 to-orange-50/80 dark:from-amber-950/30 dark:to-orange-950/30 backdrop-blur-sm rounded-xl border-2 border-amber-200/60 dark:border-amber-800/60 p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 animated-gradient" />
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-200/20 dark:bg-amber-800/10 rounded-full blur-xl" style={{ animation: 'float-particle 10s ease-in-out infinite' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Key className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Google Gemini API Key</h3>
            <span className="text-xs px-2 py-0.5 bg-amber-200/80 dark:bg-amber-900/80 text-amber-800 dark:text-amber-200 rounded-full font-medium animate-pulse">Required</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            You need a free Google Gemini API key to use AI features. Get yours in 30 seconds!
          </p>

          <div className="space-y-3">
            <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder="Paste your Gemini API key here..."
              className="w-full px-4 py-3 bg-white/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-transparent font-mono text-sm transition-all"
            />

            <div className="flex items-center justify-between flex-wrap gap-3">
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium transition-transform hover:translate-x-0.5"
              >
                <ExternalLink className="w-4 h-4" />
                Get Free API Key from Google AI Studio
              </a>
              <button onClick={handleSaveKey}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-amber-300/30 dark:shadow-amber-900/30 hover:scale-105 active:scale-95"
              >
                {saved ? (
                  <><CheckCircle className="w-4 h-4 anim-pop" /> Saved!</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Save Key</>
                )}
              </button>
            </div>

            <div className="flex items-start gap-2 p-3 bg-white/40 dark:bg-gray-900/40 rounded-lg border border-amber-200/50 dark:border-amber-800/50">
              <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Your API key is stored locally in your browser only. It's never sent anywhere except directly to Google's API.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Theme */}
      <div className="anim-fade-up anim-delay-2 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-purple-100 dark:bg-purple-950/50 rounded-lg flex items-center justify-center">
            <Palette className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Appearance</h3>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="transition-transform hover:scale-110 hover:rotate-12">
              {dark ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{dark ? 'Dark Mode' : 'Light Mode'}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {dark ? 'Easy on the eyes for late-night studying' : 'Bright and clear for daytime use'}
              </p>
            </div>
          </div>
          <button onClick={toggle}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 ${dark ? 'bg-indigo-600' : 'bg-gray-300'}`}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 shadow-sm ${dark ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* How to Get API Key */}
      <div className="anim-fade-up anim-delay-3 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          How to Get Your Free API Key
        </h3>
        <ol className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
          {[
            { text: <>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">Google AI Studio</a> and sign in</>, color: 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300' },
            { text: 'Click "Create API Key" button', color: 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300' },
            { text: 'Copy the generated key and paste it above', color: 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300' },
            { text: 'Done! Start using AI features 🎉', color: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300' },
          ].map((step, i) => (
            <li key={i} className={`flex items-start gap-3 anim-fade-left anim-delay-${i + 1}`}>
              <span className={`w-6 h-6 ${step.color} rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-transform hover:scale-110`}>
                {i < 3 ? i + 1 : '✓'}
              </span>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* About */}
      <div className="anim-fade-up anim-delay-4 relative overflow-hidden bg-gradient-to-r from-indigo-50/80 to-purple-50/80 dark:from-indigo-950/30 dark:to-purple-950/30 backdrop-blur-sm rounded-xl border border-indigo-200/50 dark:border-indigo-800/50 p-6">
        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-purple-200/20 dark:bg-purple-800/10 rounded-full blur-xl" style={{ animation: 'float-particle 12s ease-in-out infinite' }} />
        <div className="relative z-10 flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transition-transform hover:scale-110 hover:rotate-6">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">StudentGPT Lite</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Free AI Study Assistant</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          StudentGPT Lite is a free AI-powered study assistant that helps students generate comprehensive notes,
          create quizzes, plan study schedules, and explore career paths. Powered by Google Gemini AI.
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-600 mt-3">Version 1.0.0 • Made with ❤️ for students</p>
      </div>
    </div>
  );
}
