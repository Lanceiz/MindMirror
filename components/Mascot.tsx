
import React from 'react';
import { Mood } from '../types';

interface MascotProps {
  mood: Mood | 'NEUTRAL';
}

const Mascot: React.FC<MascotProps> = ({ mood }) => {
  const getMoodData = () => {
    // Ensuring the mascot is a beacon of calm and support regardless of the user's mood.
    switch (mood) {
      case Mood.HAPPY:
      case Mood.CALM:
        return { 
          eyes: '^^', 
          mouth: '◡', 
          color: 'bg-sky-300', 
          borderColor: 'border-sky-400',
          animation: 'animate-bounce-slow', 
          text: 'You are doing amazing! ✨',
          blush: true 
        };
      case Mood.SAD:
      case Mood.ANXIOUS:
      case Mood.ANGRY:
      case Mood.CONFUSED:
      case Mood.TIRED:
        // When the user is struggling, the mascot adopts a deeply peaceful, meditative gaze to provide a grounding presence.
        return { 
          eyes: '´´', 
          mouth: '◡', 
          color: 'bg-sky-100', 
          borderColor: 'border-sky-200',
          animation: 'animate-float', 
          text: "I'm right here with you. Breathe... 🕊️",
          blush: false 
        };
      default:
        return { 
          eyes: '••', 
          mouth: '◡', 
          color: 'bg-sky-200', 
          borderColor: 'border-sky-300',
          animation: 'animate-float', 
          text: "Ready to reflect? ✨",
          blush: false 
        };
    }
  };

  const data = getMoodData();

  return (
    <div className="flex flex-col items-center gap-2 group cursor-pointer relative">
      <div className={`relative w-20 h-16 transition-all duration-700 transform group-hover:scale-105 ${data.animation}`}>
        {/* Ears */}
        <div className={`absolute -top-1 left-3 w-4 h-4 ${data.color} border-t-2 border-l-2 border-r-2 ${data.borderColor} rounded-t-full rotate-[-15deg] transition-colors duration-500`}></div>
        <div className={`absolute -top-1 right-3 w-4 h-4 ${data.color} border-t-2 border-l-2 border-r-2 ${data.borderColor} rounded-t-full rotate-[15deg] transition-colors duration-500`}></div>

        {/* Body */}
        <div className={`w-full h-full ${data.color} border-2 ${data.borderColor} rounded-[50%_50%_40%_40%] shadow-lg flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-500`}>
          <div className="absolute top-2 left-4 w-4 h-2 bg-white/40 rounded-full blur-[1px]"></div>
          <div className="flex flex-col items-center justify-center z-10 mt-1">
            <div className="flex gap-4 mb-0.5">
              <span className="text-slate-800 font-black text-sm select-none tracking-tighter transition-all duration-500">{data.eyes[0]}{data.eyes[0]}</span>
              <span className="text-slate-800 font-black text-sm select-none tracking-tighter transition-all duration-500">{data.eyes[1]}{data.eyes[1]}</span>
            </div>
            <div className={`text-slate-800 font-black text-lg leading-none select-none -mt-1 transition-all duration-500`}>
              {data.mouth}
            </div>
          </div>
          {data.blush && (
            <>
              <div className="absolute bottom-4 left-3 w-3 h-1.5 bg-rose-300/60 rounded-full blur-[1px] animate-pulse"></div>
              <div className="absolute bottom-4 right-3 w-3 h-1.5 bg-rose-300/60 rounded-full blur-[1px] animate-pulse"></div>
            </>
          )}
        </div>

        {/* Feet */}
        <div className={`absolute -bottom-1 left-4 w-3 h-2 ${data.color} border-b-2 border-l-2 border-r-2 ${data.borderColor} rounded-b-full transition-colors duration-500`}></div>
        <div className={`absolute -bottom-1 right-4 w-3 h-2 ${data.color} border-b-2 border-l-2 border-r-2 ${data.borderColor} rounded-b-full transition-colors duration-500`}></div>
      </div>

      <div className="absolute -top-12 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-2xl border border-slate-100 shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none transform -translate-y-2 group-hover:translate-y-0 z-50">
        <p className="text-[11px] font-bold text-slate-700 whitespace-nowrap">{data.text}</p>
        <div className="absolute bottom-[-6px] left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-slate-100 rotate-45"></div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes bounce-slow { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce-slow 2s ease-in-out infinite; }
      `}} />
    </div>
  );
};

export default Mascot;
