import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { generateQuiz } from '@/services/gemini';
import { saveQuizHistory } from '@/services/storage';
import type { QuizQuestion } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import {
  HelpCircle,
  Sparkles,
  Search,
  CheckCircle,
  XCircle,
  Trophy,
  RotateCcw,
  ArrowRight,
  Zap,
  Star,
} from 'lucide-react';

type QuizState = 'input' | 'taking' | 'results';

export default function QuizPage() {
  const { user } = useAuth();
  const userId = user?.id || '';

  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [state, setState] = useState<QuizState>('input');
  const [score, setScore] = useState(0);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setError('');
    setLoading(true);

    try {
      const q = await generateQuiz(topic);
      setQuestions(q);
      setCurrentQ(0);
      setAnswers([]);
      setSelectedOption(null);
      setState('taking');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    setSelectedOption(idx);
  };

  const handleNext = () => {
    if (selectedOption === null) return;
    const newAnswers = [...answers, selectedOption];
    setAnswers(newAnswers);

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelectedOption(null);
    } else {
      let correct = 0;
      newAnswers.forEach((ans, i) => {
        if (ans === questions[i].correctAnswer) correct++;
      });
      setScore(correct);
      saveQuizHistory(userId, {
        topic,
        score: correct,
        totalQuestions: questions.length,
        questions,
        userAnswers: newAnswers,
      });
      setState('results');
    }
  };

  const handleReset = () => {
    setState('input');
    setQuestions([]);
    setAnswers([]);
    setCurrentQ(0);
    setSelectedOption(null);
    setScore(0);
  };

  const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="anim-fade-down">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-300/40 dark:shadow-emerald-900/30 transition-transform hover:scale-110 hover:rotate-3">
            <HelpCircle className="w-5 h-5 text-white" />
          </div>
          AI Quiz Generator
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Test your knowledge with AI-generated multiple choice questions
        </p>
      </div>

      {/* Input State */}
      {state === 'input' && (
        <>
          <div className="anim-fade-up anim-delay-1 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 animated-gradient" />
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                  placeholder="Enter a topic for quiz (e.g., World War II, Organic Chemistry)"
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition-all"
                />
              </div>
              <button
                onClick={handleGenerate}
                disabled={loading || !topic.trim()}
                className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-300/40 dark:shadow-emerald-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap hover:scale-105 hover:shadow-xl active:scale-95"
              >
                <Sparkles className="w-5 h-5" />
                Generate Quiz
              </button>
            </div>
          </div>
          {error && <ErrorMessage message={error} onRetry={handleGenerate} />}
          {loading && <LoadingSpinner text="Generating quiz questions with AI..." />}
        </>
      )}

      {/* Quiz Taking State */}
      {state === 'taking' && questions.length > 0 && (
        <div className="space-y-6 anim-scale-in">
          {/* Progress */}
          <div className="bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-4 anim-fade-down">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-500" />
                Question {currentQ + 1} of {questions.length}
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {Math.round(((currentQ + 1) / questions.length) * 100)}%
              </span>
            </div>
            <div className="h-2.5 bg-gray-200/50 dark:bg-gray-700/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-500 relative"
                style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
              >
                <div className="absolute inset-0 shimmer-bg" />
              </div>
            </div>
          </div>

          {/* Question */}
          <div className="anim-slide-bounce bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 sm:p-8" key={currentQ}>
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-full mb-3">
                <Star className="w-3 h-3" />
                Question {currentQ + 1}
              </span>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white leading-relaxed">
                {questions[currentQ].question}
              </h2>
            </div>

            <div className="space-y-3">
              {questions[currentQ].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-250 flex items-start gap-3 ${
                    selectedOption === idx
                      ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30 shadow-lg shadow-emerald-200/30 dark:shadow-emerald-900/20 scale-[1.01]'
                      : 'border-gray-200/50 dark:border-gray-700/50 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 hover:scale-[1.005]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all duration-200 ${
                      selectedOption === idx
                        ? 'bg-emerald-500 text-white scale-110 shadow-lg shadow-emerald-400/30'
                        : 'bg-gray-100/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className={`pt-1 transition-colors ${selectedOption === idx ? 'text-emerald-900 dark:text-emerald-100 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                    {option}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleNext}
                disabled={selectedOption === null}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-300/40 dark:shadow-emerald-900/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              >
                {currentQ < questions.length - 1 ? (
                  <>Next Question <ArrowRight className="w-5 h-5" /></>
                ) : (
                  <>Submit Quiz <CheckCircle className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results State */}
      {state === 'results' && (
        <div className="space-y-6">
          {/* Score Card */}
          <div className={`anim-pop rounded-2xl p-8 sm:p-10 text-center relative overflow-hidden ${
            percentage >= 70
              ? 'bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600'
              : percentage >= 40
              ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-600'
              : 'bg-gradient-to-br from-red-500 via-rose-500 to-pink-600'
          } text-white animated-gradient`}>
            {/* Decorative elements */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="absolute w-4 h-4 rounded-full bg-white/10"
                  style={{
                    top: `${20 + i * 15}%`,
                    left: `${10 + i * 20}%`,
                    animation: `float-particle ${5 + i}s ease-in-out infinite`,
                    animationDelay: `${i * -1}s`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10">
              <Trophy className="w-20 h-20 mx-auto mb-4 anim-slide-bounce drop-shadow-lg" />
              <h2 className="text-3xl sm:text-4xl font-bold mb-2 anim-fade-up anim-delay-1">
                {percentage >= 70 ? '🎉 Excellent!' : percentage >= 40 ? '👏 Good Effort!' : '💪 Keep Practicing!'}
              </h2>
              <p className="text-6xl font-black mb-2 anim-pop anim-delay-2 drop-shadow-md">{score}/{questions.length}</p>
              <p className="text-xl opacity-90 anim-fade-up anim-delay-3">Score: {percentage}%</p>
              <p className="text-sm opacity-75 mt-2">Topic: {topic}</p>
            </div>
          </div>

          {/* Review Answers */}
          <div className="space-y-4 anim-fade-up anim-delay-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              📋 Review Answers
            </h3>
            {questions.map((q, qIdx) => {
              const isCorrect = answers[qIdx] === q.correctAnswer;
              return (
                <div
                  key={qIdx}
                  className={`anim-fade-up anim-delay-${Math.min(qIdx + 1, 8)} bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border-2 p-5 card-hover ${
                    isCorrect
                      ? 'border-emerald-200/60 dark:border-emerald-800/60'
                      : 'border-red-200/60 dark:border-red-800/60'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    {isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                    )}
                    <p className="font-medium text-gray-900 dark:text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                  </div>
                  <div className="ml-8 space-y-1.5">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                          oIdx === q.correctAnswer
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-medium'
                            : oIdx === answers[qIdx] && oIdx !== q.correctAnswer
                            ? 'bg-red-50/80 dark:bg-red-950/30 text-red-700 dark:text-red-300 line-through'
                            : 'text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                        {oIdx === q.correctAnswer && ' ✓'}
                        {oIdx === answers[qIdx] && oIdx !== q.correctAnswer && ' ✗'}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action */}
          <div className="flex gap-3 justify-center anim-fade-up anim-delay-6">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg"
            >
              <RotateCcw className="w-5 h-5" />
              Take Another Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
