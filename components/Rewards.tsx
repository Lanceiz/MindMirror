
import React from 'react';
import { UserStats, Badge } from '../types';

interface RewardsProps {
  stats: UserStats;
  badges: Badge[];
}

const Rewards: React.FC<RewardsProps> = ({ stats, badges }) => {
  const nextLevelPoints = 100;
  const progress = (stats.points % nextLevelPoints) / nextLevelPoints * 100;
  
  // Virtual currency based on points
  const zenCoins = Math.floor(stats.points / 10);

  return (
    <div className="space-y-6">
      {/* Stats Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 relative z-10">Wellness Journey</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
          <div className="bg-indigo-50 rounded-xl p-4 text-center border border-indigo-100">
            <p className="text-2xl font-black text-indigo-600">{stats.streak}</p>
            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Day Streak</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-4 text-center border border-amber-100">
            <p className="text-2xl font-black text-amber-600">{zenCoins}</p>
            <p className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Zen Coins</p>
          </div>
        </div>

        <div className="space-y-2 relative z-10">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-600">Level {stats.level}</span>
            <span className="text-indigo-500">{stats.points} total pts</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 p-0.5 border border-slate-200">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full rounded-full transition-all duration-1000 shadow-sm" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 text-right font-medium italic">
            {nextLevelPoints - (stats.points % nextLevelPoints)} pts to level up!
          </p>
        </div>
      </div>

      {/* Rewards Shop Placeholder / Motivation */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-100">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">🪙</span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-80 leading-none">Motivational Boost</p>
            <p className="text-lg font-bold">Earning Growth</p>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed opacity-90 mb-4">
          Every reflection earns Zen Coins. Use your consistency to build a richer inner world.
        </p>
        <div className="bg-white/20 rounded-xl p-3 flex justify-between items-center">
          <span className="text-[10px] font-bold uppercase">Next Reward</span>
          <span className="text-xs font-bold">100 Coins: Custom Aura ✨</span>
        </div>
      </div>

      {/* Badges Section */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Achievements</h3>
        <div className="grid grid-cols-3 gap-3">
          {badges.map((badge) => (
            <div 
              key={badge.id}
              className={`flex flex-col items-center p-3 rounded-xl border transition-all duration-500 relative group ${
                badge.unlocked 
                  ? 'bg-amber-50 border-amber-100 scale-100 opacity-100 shadow-sm' 
                  : 'bg-slate-50 border-slate-100 opacity-30 grayscale scale-95'
              }`}
            >
              <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">{badge.icon}</span>
              <span className="text-[10px] font-bold text-center text-slate-700 leading-tight">
                {badge.name}
              </span>
              {!badge.unlocked && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 rounded-xl p-2 text-[8px] text-center font-bold text-slate-500">
                  Locked
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Rewards;
