import { useTheme } from '@/context/ThemeContext';

export default function AnimatedBackground() {
  const { dark } = useTheme();

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          dark
            ? 'bg-gray-950'
            : 'bg-gradient-to-br from-slate-50 via-indigo-50/40 to-purple-50/30'
        }`}
      />

      {/* Animated grid overlay */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${dark ? 'opacity-[0.03]' : 'opacity-[0.035]'}`}
        style={{
          backgroundImage: `linear-gradient(${dark ? 'rgba(255,255,255,0.1)' : 'rgba(99,102,241,0.15)'} 1px, transparent 1px), linear-gradient(90deg, ${dark ? 'rgba(255,255,255,0.1)' : 'rgba(99,102,241,0.15)'} 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Floating blobs - light mode */}
      {!dark && (
        <>
          <div
            className="bg-blob w-[500px] h-[500px] -top-40 -right-40 opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(129,140,248,0.4), rgba(167,139,250,0.2), transparent 70%)',
              animationDuration: '18s',
            }}
          />
          <div
            className="bg-blob-reverse w-[400px] h-[400px] top-1/3 -left-32 opacity-15"
            style={{
              background: 'radial-gradient(circle, rgba(236,72,153,0.3), rgba(251,146,60,0.15), transparent 70%)',
              animationDuration: '22s',
              animationDelay: '-5s',
            }}
          />
          <div
            className="bg-blob w-[350px] h-[350px] bottom-20 right-1/4 opacity-15"
            style={{
              background: 'radial-gradient(circle, rgba(52,211,153,0.3), rgba(96,165,250,0.15), transparent 70%)',
              animationDuration: '15s',
              animationDelay: '-8s',
            }}
          />
          <div
            className="bg-blob-reverse w-[250px] h-[250px] bottom-1/4 left-1/3 opacity-10"
            style={{
              background: 'radial-gradient(circle, rgba(251,191,36,0.3), rgba(252,165,165,0.15), transparent 70%)',
              animationDuration: '20s',
              animationDelay: '-3s',
            }}
          />
        </>
      )}

      {/* Floating blobs - dark mode */}
      {dark && (
        <>
          <div
            className="bg-blob w-[500px] h-[500px] -top-40 -right-40 opacity-[0.06]"
            style={{
              background: 'radial-gradient(circle, rgba(99,102,241,0.8), rgba(147,51,234,0.4), transparent 70%)',
              animationDuration: '18s',
            }}
          />
          <div
            className="bg-blob-reverse w-[400px] h-[400px] top-1/2 -left-32 opacity-[0.05]"
            style={{
              background: 'radial-gradient(circle, rgba(236,72,153,0.7), rgba(251,146,60,0.3), transparent 70%)',
              animationDuration: '22s',
              animationDelay: '-5s',
            }}
          />
          <div
            className="bg-blob w-[350px] h-[350px] bottom-10 right-1/4 opacity-[0.05]"
            style={{
              background: 'radial-gradient(circle, rgba(52,211,153,0.6), rgba(96,165,250,0.3), transparent 70%)',
              animationDuration: '15s',
              animationDelay: '-8s',
            }}
          />
        </>
      )}

      {/* Floating dots */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className={`absolute rounded-full ${dark ? 'bg-indigo-400/10' : 'bg-indigo-400/15'}`}
          style={{
            width: `${6 + i * 3}px`,
            height: `${6 + i * 3}px`,
            top: `${15 + i * 14}%`,
            left: `${10 + i * 15}%`,
            animation: `float-particle ${8 + i * 2}s ease-in-out infinite`,
            animationDelay: `${i * -1.5}s`,
          }}
        />
      ))}
    </div>
  );
}
