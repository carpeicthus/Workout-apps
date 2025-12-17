import React from 'react';

interface TimerProps {
  seconds: number;
  totalSeconds?: number;
  label?: string;
  isRest?: boolean;
}

const Timer: React.FC<TimerProps> = ({ seconds, totalSeconds, label, isRest }) => {
  const formatTime = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Calculate percentage for circle stroke if totalSeconds is provided
  const percentage = totalSeconds ? (seconds / totalSeconds) * 100 : 100;
  
  // Color logic
  const textColor = isRest ? 'text-green-400' : (seconds < 10 && seconds > 0) ? 'text-red-500' : 'text-white';
  const labelColor = isRest ? 'text-green-200' : 'text-slate-400';

  return (
    <div className="flex flex-col items-center justify-center relative py-4">
      {/* Visual Circle Indicator - Simplified for CSS/Tailwind */}
      <div className="text-6xl font-black font-mono tracking-tighter tabular-nums relative z-10 transition-colors duration-300 ease-in-out">
        <span className={textColor}>
          {formatTime(seconds)}
        </span>
      </div>
      {label && <div className={`text-sm uppercase tracking-widest font-bold mt-2 ${labelColor}`}>{label}</div>}
    </div>
  );
};

export default Timer;
