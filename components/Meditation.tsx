
import React, { useState, useEffect } from 'react';

interface MeditationProps {
  stats: any;
  onMeditationComplete: () => void;
}

const Meditation: React.FC<MeditationProps> = ({ stats, onMeditationComplete }) => {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathTime, setBreathTime] = useState(4);
  const [sessionTime, setSessionTime] = useState(300); // 5 mins

  useEffect(() => {
    let timer: number;
    if (isActive && sessionTime > 0) {
      timer = window.setInterval(() => {
        setBreathTime(prev => {
          if (prev <= 1) {
            if (phase === 'Inhale') { setPhase('Hold'); return 4; }
            if (phase === 'Hold') { setPhase('Exhale'); return 4; }
            if (phase === 'Exhale') { setPhase('Inhale'); return 4; }
            return 4;
          }
          return prev - 1;
        });
        setSessionTime(prev => {
          if (prev <= 1) {
            setIsActive(false);
            onMeditationComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isActive, phase, sessionTime, onMeditationComplete]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const resetSession = () => {
    setIsActive(false);
    setSessionTime(300);
    setBreathTime(4);
    setPhase('Inhale');
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            🧘 Mindful Sanctuary
          </h2>
          <p className="text-xs text-slate-500">Box breathing for immediate calm.</p>
        </div>
        <div className="bg-white/80 backdrop-blur px-4 py-2 rounded-2xl border border-emerald-100 text-center shadow-sm">
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest leading-none mb-1">Streak</p>
          <p className="text-lg font-black text-emerald-700">{stats.meditationStreak} 🔥</p>
        </div>
      </div>

      <div className="flex-1 p-8 flex flex-col items-center justify-center gap-8 overflow-y-auto">
        <div className="relative flex items-center justify-center">
          {/* Breathing Circle */}
          <div className={`w-64 h-64 rounded-full border-[12px] border-emerald-50 flex flex-col items-center justify-center transition-all duration-[4000ms] ease-in-out ${
            isActive && phase === 'Inhale' ? 'scale-125 bg-emerald-50 border-emerald-100' : 
            isActive && phase === 'Exhale' ? 'scale-95 bg-white border-emerald-50' : 
            'scale-100 bg-white border-emerald-50'
          } shadow-xl shadow-emerald-50/50`}>
            <p className="text-sm font-black text-emerald-600 tracking-widest uppercase mb-1">{isActive ? phase : 'Peace'}</p>
            {isActive ? (
               <p className="text-6xl font-black text-emerald-800 tabular-nums">{breathTime}</p>
            ) : (
               <div className="text-center">
                 <p className="text-4xl">✨</p>
                 <p className="text-[10px] font-bold text-slate-300 uppercase mt-2">Ready</p>
               </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <p className="text-5xl font-mono font-bold text-slate-800 mb-1 tabular-nums">{formatTime(sessionTime)}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Time Remaining</p>
        </div>

        <div className="w-full max-w-sm space-y-4">
          <button 
            onClick={() => setIsActive(!isActive)}
            className={`w-full py-5 rounded-3xl font-bold text-xl shadow-2xl transition-all transform active:scale-95 ${
              isActive ? 'bg-white border-2 border-slate-200 text-slate-600' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
            }`}
          >
            {isActive ? 'Pause' : sessionTime < 300 ? 'Resume' : 'Start Journey'}
          </button>
          <button 
            onClick={resetSession}
            className="w-full bg-slate-50 text-slate-400 py-3 rounded-2xl font-bold text-xs hover:bg-slate-100 transition-all uppercase tracking-widest"
          >
            Reset Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default Meditation;
