import { useState } from 'react';
import { generateCareerRoadmap } from '@/services/gemini';
import type { CareerRoadmap } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import {
  Compass,
  Sparkles,
  Brain,
  BarChart3,
  Globe,
  Shield,
  Code,
  Layers,
  Rocket,
  CheckCircle,
  ArrowRight,
  Briefcase,
  Star,
} from 'lucide-react';

const careerOptions = [
  { id: 'artificial-intelligence', label: 'Artificial Intelligence', icon: Brain, color: 'from-purple-500 to-pink-500', bg: 'bg-purple-50/70 dark:bg-purple-950/30', border: 'border-purple-200/50 dark:border-purple-800/50', shadow: 'shadow-purple-300/30' },
  { id: 'data-science', label: 'Data Science', icon: BarChart3, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-50/70 dark:bg-blue-950/30', border: 'border-blue-200/50 dark:border-blue-800/50', shadow: 'shadow-blue-300/30' },
  { id: 'web-development', label: 'Web Development', icon: Globe, color: 'from-emerald-500 to-green-500', bg: 'bg-emerald-50/70 dark:bg-emerald-950/30', border: 'border-emerald-200/50 dark:border-emerald-800/50', shadow: 'shadow-emerald-300/30' },
  { id: 'cybersecurity', label: 'Cybersecurity', icon: Shield, color: 'from-red-500 to-orange-500', bg: 'bg-red-50/70 dark:bg-red-950/30', border: 'border-red-200/50 dark:border-red-800/50', shadow: 'shadow-red-300/30' },
];

export default function CareerPage() {
  const [selectedCareer, setSelectedCareer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);

  const handleGenerate = async (careerId: string) => {
    const career = careerOptions.find(c => c.id === careerId);
    if (!career) return;
    setSelectedCareer(careerId);
    setError('');
    setLoading(true);
    setRoadmap(null);

    try {
      const result = await generateCareerRoadmap(career.label);
      setRoadmap(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap');
    } finally {
      setLoading(false);
    }
  };

  const phaseColors = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-emerald-500 to-green-500',
    'from-orange-500 to-amber-500',
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="anim-fade-down">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-300/40 dark:shadow-purple-900/30 transition-transform hover:scale-110 hover:rotate-3">
            <Compass className="w-5 h-5 text-white" />
          </div>
          AI Career Roadmap
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Explore career paths and get personalized learning roadmaps
        </p>
      </div>

      {/* Career Selection */}
      <div className="grid sm:grid-cols-2 gap-4">
        {careerOptions.map((career, index) => {
          const Icon = career.icon;
          const isSelected = selectedCareer === career.id;
          return (
            <button key={career.id} onClick={() => handleGenerate(career.id)} disabled={loading}
              className={`anim-slide-bounce anim-delay-${index + 1} text-left p-5 rounded-xl border-2 transition-all duration-250 backdrop-blur-sm group disabled:opacity-70 card-hover ${
                isSelected
                  ? `${career.border} ${career.bg} shadow-lg ${career.shadow}`
                  : 'border-gray-200/40 dark:border-gray-800/40 bg-white/70 dark:bg-gray-900/60 hover:border-gray-300/60 dark:hover:border-gray-700/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${career.color} rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{career.label}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Click to generate roadmap</p>
                </div>
                <Sparkles className={`w-5 h-5 transition-all ${isSelected ? 'text-purple-500 animate-pulse' : 'text-gray-300 dark:text-gray-600 group-hover:text-gray-400 group-hover:rotate-12'}`} />
              </div>
            </button>
          );
        })}
      </div>

      {error && <ErrorMessage message={error} onRetry={() => handleGenerate(selectedCareer)} />}
      {loading && <LoadingSpinner text="Generating your career roadmap..." />}

      {/* Roadmap Display */}
      {roadmap && !loading && (
        <div className="space-y-6">
          {/* Overview */}
          <div className="anim-fade-up relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 animated-gradient rounded-2xl p-6 sm:p-8 text-white">
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="absolute w-6 h-6 rounded-full bg-white/5"
                  style={{ top: `${10 + i * 25}%`, left: `${60 + i * 10}%`, animation: `float-particle ${6 + i * 2}s ease-in-out infinite`, animationDelay: `${i * -2}s` }}
                />
              ))}
            </div>
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-3 flex items-center gap-2 anim-slide-bounce">
                <Rocket className="w-7 h-7" />
                {roadmap.career} Roadmap
              </h2>
              <p className="text-indigo-100 leading-relaxed whitespace-pre-line anim-fade-up anim-delay-1">{roadmap.overview}</p>
            </div>
          </div>

          {/* Skills */}
          <div className="anim-fade-up anim-delay-2 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-950/50 rounded-lg flex items-center justify-center">
                <Code className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Essential Skills</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {roadmap.skills.map((skill, i) => (
                <span key={i}
                  className={`anim-pop anim-delay-${Math.min(i + 1, 8)} px-3 py-1.5 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg text-sm font-medium transition-all hover:scale-105 hover:shadow-md cursor-default`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Learning Path */}
          <div className="space-y-4 anim-fade-up anim-delay-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-950/50 rounded-lg flex items-center justify-center">
                <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Learning Path</h3>
            </div>

            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-300 via-purple-300 to-pink-300 dark:from-indigo-700 dark:via-purple-700 dark:to-pink-700 hidden sm:block" />

              <div className="space-y-4">
                {roadmap.learningPath.map((phase, i) => (
                  <div key={i} className={`anim-fade-left anim-delay-${Math.min(i + 1, 8)} relative sm:pl-16`}>
                    <div className={`absolute left-3.5 w-5 h-5 rounded-full bg-gradient-to-br ${phaseColors[i % phaseColors.length]} hidden sm:flex items-center justify-center shadow-lg`}>
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>

                    <div className="bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-5 card-hover">
                      <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
                        <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <Star className="w-4 h-4 text-amber-500 sm:hidden" />
                          {phase.phase}
                        </h4>
                        <span className="text-xs px-2.5 py-1 bg-gray-100/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-400 rounded-full font-medium">
                          {phase.duration}
                        </span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {phase.topics.map((topic, j) => (
                          <div key={j} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 transition-transform hover:translate-x-1">
                            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            {topic}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Projects */}
          <div className="anim-fade-up anim-delay-5 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-950/50 rounded-lg flex items-center justify-center">
                <Rocket className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Recommended Projects</h3>
            </div>
            <div className="space-y-3">
              {roadmap.projects.map((project, i) => (
                <div key={i} className={`anim-fade-left anim-delay-${Math.min(i + 1, 8)} flex items-start gap-3 p-3 bg-gray-50/60 dark:bg-gray-800/30 rounded-lg transition-all hover:bg-gray-100/60 dark:hover:bg-gray-800/50 hover:translate-x-1`}>
                  <span className="w-7 h-7 bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 text-sm">{project}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Career Path */}
          <div className="anim-fade-up anim-delay-6 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-950/50 rounded-lg flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Career Progression</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {roadmap.careerPath.map((role, i) => (
                <div key={i} className={`flex items-center gap-2 anim-pop anim-delay-${Math.min(i + 1, 8)}`}>
                  <span className="px-4 py-2 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-lg text-sm font-medium transition-all hover:scale-105 hover:shadow-md cursor-default">
                    {role}
                  </span>
                  {i < roadmap.careerPath.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0 animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
