import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { generateNotes } from '@/services/gemini';
import { saveNote, getUserNotes, deleteNote } from '@/services/storage';
import type { Note, NoteContent } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import {
  Sparkles,
  Search,
  BookOpen,
  CheckCircle,
  GraduationCap,
  FileText,
  Save,
  Trash2,
  ChevronDown,
  ChevronUp,
  Clock,
} from 'lucide-react';

export default function NotesPage() {
  const { user } = useAuth();
  const userId = user?.id || '';

  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedContent, setGeneratedContent] = useState<NoteContent | null>(null);
  const [saved, setSaved] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const savedNotes = getUserNotes(userId);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setError('');
    setLoading(true);
    setSaved(false);
    setGeneratedContent(null);
    setSelectedNote(null);

    try {
      const content = await generateNotes(topic);
      setGeneratedContent(content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate notes');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (generatedContent && userId) {
      saveNote(userId, topic, generatedContent);
      setSaved(true);
    }
  };

  const handleDelete = (noteId: string) => {
    deleteNote(noteId);
    if (selectedNote?.id === noteId) setSelectedNote(null);
  };

  const handleViewNote = (note: Note) => {
    setSelectedNote(note);
    setGeneratedContent(null);
    setShowHistory(false);
  };

  const displayContent = selectedNote ? selectedNote.content : generatedContent;
  const displayTopic = selectedNote ? selectedNote.topic : topic;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4 anim-fade-down">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-300/40 dark:shadow-blue-900/30 transition-transform hover:scale-110 hover:rotate-3">
              <FileText className="w-5 h-5 text-white" />
            </div>
            AI Notes Generator
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Enter any topic and let AI generate comprehensive study notes
          </p>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 px-4 py-2 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all hover:scale-105 active:scale-95"
        >
          <Clock className="w-4 h-4" />
          Saved ({savedNotes.length})
          {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Saved Notes List */}
      {showHistory && (
        <div className="anim-scale-in bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 divide-y divide-gray-100/50 dark:divide-gray-800/50 overflow-hidden">
          {savedNotes.length === 0 ? (
            <div className="p-6 text-center text-gray-500 dark:text-gray-400 text-sm">
              No saved notes yet
            </div>
          ) : (
            savedNotes.map((note, i) => (
              <div key={note.id} className={`flex items-center justify-between p-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-all anim-fade-left anim-delay-${Math.min(i + 1, 8)}`}>
                <button
                  onClick={() => handleViewNote(note)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0"
                >
                  <FileText className="w-5 h-5 text-indigo-500 flex-shrink-0 transition-transform hover:scale-110" />
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">{note.topic}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-all hover:scale-110 active:scale-90 flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Input */}
      <div className="anim-fade-up anim-delay-1 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-800/50 p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 animated-gradient" />
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              placeholder="Enter a topic (e.g., Photosynthesis, Newton's Laws, Machine Learning)"
              className="w-full pl-12 pr-4 py-3.5 bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading || !topic.trim()}
            className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-300/40 dark:shadow-indigo-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap hover:scale-105 hover:shadow-xl active:scale-95"
          >
            <Sparkles className="w-5 h-5" />
            Generate
          </button>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={handleGenerate} />}
      {loading && <LoadingSpinner text="Generating study notes with AI..." />}

      {/* Generated / Selected Notes */}
      {displayContent && !loading && (
        <div className="space-y-6">
          {/* Title bar */}
          <div className="flex items-center justify-between flex-wrap gap-3 anim-fade-down">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              📚 {displayTopic}
            </h2>
            {generatedContent && !saved && (
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-300/30"
              >
                <Save className="w-4 h-4" />
                Save Notes
              </button>
            )}
            {saved && (
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-sm font-medium anim-pop">
                <CheckCircle className="w-5 h-5" /> Saved!
              </span>
            )}
          </div>

          {/* Summary */}
          <div className="anim-fade-up anim-delay-1 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-950/50 rounded-lg flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Summary</h3>
            </div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
              {displayContent.summary}
            </p>
          </div>

          {/* Key Points */}
          <div className="anim-fade-up anim-delay-2 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-950/50 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Key Points</h3>
            </div>
            <ul className="space-y-3">
              {displayContent.keyPoints.map((point, i) => (
                <li key={i} className={`flex items-start gap-3 anim-fade-left anim-delay-${Math.min(i + 1, 8)}`}>
                  <span className="w-7 h-7 bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 transition-transform hover:scale-110">
                    {i + 1}
                  </span>
                  <span className="text-gray-700 dark:text-gray-300">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Exam Preparation */}
          <div className="anim-fade-up anim-delay-3 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-800/50 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-950/50 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Exam Preparation Tips</h3>
            </div>
            <ul className="space-y-3">
              {displayContent.examPreparation.map((tip, i) => (
                <li key={i} className={`flex items-start gap-3 anim-fade-left anim-delay-${Math.min(i + 1, 8)}`}>
                  <span className="text-purple-500 mt-0.5 text-lg">💡</span>
                  <span className="text-gray-700 dark:text-gray-300">{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Additional Notes */}
          {displayContent.additionalNotes && (
            <div className="anim-fade-up anim-delay-4 relative overflow-hidden bg-gradient-to-r from-indigo-50/80 to-purple-50/80 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-xl border border-indigo-200/50 dark:border-indigo-800/50 p-6 backdrop-blur-sm card-hover">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/20 dark:bg-purple-800/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-xl" />
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">📝 Additional Notes</h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line relative">
                {displayContent.additionalNotes}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
