export default function LoadingSpinner({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-5 anim-scale-in">
      {/* Animated spinner with orbiting dots */}
      <div className="relative w-16 h-16">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-[3px] border-indigo-100 dark:border-indigo-900/50" />
        {/* Spinning gradient ring */}
        <div
          className="absolute inset-0 rounded-full border-[3px] border-transparent animate-spin"
          style={{
            borderTopColor: '#6366f1',
            borderRightColor: '#a855f7',
            animationDuration: '1s',
          }}
        />
        {/* Inner pulse */}
        <div className="absolute inset-3 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 animate-pulse" />
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-pulse" />
        </div>
        {/* Orbiting dots */}
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="absolute inset-0 flex items-center justify-center"
            style={{
              animation: `spin ${2 + i * 0.3}s linear infinite`,
              animationDelay: `${i * -0.5}s`,
            }}
          >
            <div
              className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400"
              style={{
                top: '-2px',
                left: '50%',
                transform: 'translateX(-50%)',
                opacity: 0.6 + i * 0.15,
              }}
            />
          </div>
        ))}
      </div>
      {/* Text with shimmer */}
      <div className="relative">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{text}</p>
        <div className="absolute inset-0 shimmer-bg rounded" />
      </div>
      {/* Bouncing dots */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-indigo-400 dark:bg-indigo-500"
            style={{
              animation: 'slide-up-bounce 0.8s ease-in-out infinite',
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
