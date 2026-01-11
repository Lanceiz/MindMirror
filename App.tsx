
import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import Rewards from './components/Rewards';
import SupportPanel from './components/SupportPanel';
import SafeSpace from './components/SafeSpace';
import Meditation from './components/Meditation';
import VoiceToHeart from './components/VoiceToHeart';
import Journals from './components/Journals';
import Mascot from './components/Mascot';
import { UserStats, Badge, Mood, AppTab, Message } from './types';
import { INITIAL_BADGES } from './constants';

const OnboardingForm: React.FC<{ onComplete: (data: Partial<UserStats>) => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ 
    userName: '', 
    age: '', 
    gender: '', 
    country: '' 
  });

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else onComplete({ ...formData, hasCompletedOnboarding: true });
  };

  const inputStyle = "w-full px-6 py-4 rounded-2xl border border-slate-200 bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-lg font-medium text-slate-900 text-center placeholder:text-slate-400 shadow-sm";

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-fade-in border border-white/20">
        <div className="p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <span className="text-3xl">🌿</span>
          </div>
          
          {step === 1 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-2xl font-serif font-bold text-slate-800">Welcome to MindMirror</h2>
              <p className="text-sm text-slate-500 leading-relaxed">Let's start your journey to inner clarity. What should I call you?</p>
              <input 
                type="text" 
                autoFocus
                value={formData.userName}
                onChange={(e) => setFormData({...formData, userName: e.target.value})}
                placeholder="Your name"
                className={inputStyle}
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-2xl font-serif font-bold text-slate-800">Hello, {formData.userName}</h2>
              <p className="text-sm text-slate-500 leading-relaxed">Knowing your age helps me tailor my support to your life stage.</p>
              <input 
                type="number" 
                autoFocus
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
                placeholder="Your age"
                className={inputStyle}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-2xl font-serif font-bold text-slate-800">Identity</h2>
              <p className="text-sm text-slate-500 leading-relaxed">How do you identify? This stays private between us.</p>
              <div className="grid grid-cols-1 gap-2">
                {['Female', 'Male', 'Non-binary', 'Prefer not to say'].map((g) => (
                  <button 
                    key={g}
                    onClick={() => { setFormData({...formData, gender: g}); setStep(4); }}
                    className={`px-6 py-4 rounded-2xl border transition-all text-sm font-bold ${formData.gender === g ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white border-slate-100 hover:border-indigo-300 text-slate-700'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 animate-slide-up">
              <h2 className="text-2xl font-serif font-bold text-slate-800">Your World</h2>
              <p className="text-sm text-slate-500 leading-relaxed">Which country are you currently in? This helps me understand your context.</p>
              <input 
                type="text" 
                autoFocus
                value={formData.country}
                onChange={(e) => setFormData({...formData, country: e.target.value})}
                placeholder="e.g. United Kingdom"
                className={inputStyle}
              />
            </div>
          )}

          {step !== 3 && (
            <button 
              onClick={handleNext}
              disabled={(step === 1 && !formData.userName) || (step === 2 && !formData.age) || (step === 4 && !formData.country)}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-95"
            >
              {step === 4 ? 'Complete Setup ✨' : 'Continue'}
            </button>
          )}

          <div className="pt-4 flex flex-col items-center justify-center gap-3">
            <div className="flex items-center gap-2 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-widest">Safe, Secure & Private</span>
            </div>
            <p className="text-[10px] text-slate-400 max-w-[200px] leading-tight">Your data is stored locally on your device and is never shared with anyone.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('mindmirror_stats');
    return saved ? JSON.parse(saved) : {
      streak: 1,
      meditationStreak: 0,
      lastCheckIn: Date.now(),
      lastMeditation: 0,
      totalReflections: 0,
      points: 0,
      level: 1,
      userName: '',
      hasCompletedOnboarding: false
    };
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
    const saved = localStorage.getItem('mindmirror_badges');
    return saved ? JSON.parse(saved) : INITIAL_BADGES;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('mindmirror_chat');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentMood, setCurrentMood] = useState<Mood | 'NEUTRAL'>('NEUTRAL');
  const [activeTab, setActiveTab] = useState<AppTab>('chat');

  useEffect(() => {
    localStorage.setItem('mindmirror_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('mindmirror_badges', JSON.stringify(badges));
  }, [badges]);

  useEffect(() => {
    localStorage.setItem('mindmirror_chat', JSON.stringify(messages));
  }, [messages]);

  // Handle first-time greeting when onboarding is done
  useEffect(() => {
    if (stats.hasCompletedOnboarding && messages.length === 0) {
      setMessages([
        {
          id: '1',
          role: 'model',
          content: `Hi there, **${stats.userName}**. 🌿 I'm **MindMirror**, your companion for emotional clarity. I've noted that you're joining me from **${stats.country}**. I'm here to support you in exactly the way you need. How are you feeling in this moment? ✨`,
          timestamp: Date.now()
        }
      ]);
    }
  }, [stats.hasCompletedOnboarding]);

  const unlockBadge = (id: string) => {
    setBadges(prev => prev.map(b => b.id === id ? { ...b, unlocked: true } : b));
  };

  const handlePointsEarned = (amount: number) => {
    setStats(prev => {
      const newPoints = prev.points + amount;
      const newLevel = Math.floor(newPoints / 100) + 1;
      return { ...prev, points: newPoints, level: newLevel };
    });
  };

  const handleReflectionComplete = (mood: Mood) => {
    setCurrentMood(mood);
    setStats(prev => {
      const newTotal = prev.totalReflections + 1;
      if (newTotal === 1) unlockBadge('1');
      if (newTotal === 5) unlockBadge('2');
      return { ...prev, totalReflections: newTotal };
    });
  };

  const handleMeditationComplete = () => {
    const now = Date.now();
    const isSameDay = new Date(now).toDateString() === new Date(stats.lastMeditation).toDateString();
    
    setStats(prev => ({
      ...prev,
      points: prev.points + 50,
      meditationStreak: isSameDay ? prev.meditationStreak : prev.meditationStreak + 1,
      lastMeditation: now
    }));
    unlockBadge('3');
  };

  const menuItems = [
    { id: 'chat', icon: '💬', label: 'Chat & Reflect' },
    { id: 'voice', icon: '🎙️', label: 'Voice to Heart' },
    { id: 'journals', icon: '📖', label: 'Journals' },
    { id: 'journey', icon: '📊', label: 'Your Journey' },
    { id: 'safespace', icon: '✨', label: 'Safe Space' },
    { id: 'meditation', icon: '🧘', label: 'Meditation' },
    { id: 'support', icon: '❤️', label: 'Support Circle' },
  ];

  return (
    <div className="min-h-screen bg-[#fcfdfe] flex flex-col md:flex-row max-w-7xl mx-auto md:p-6 gap-6 transition-all duration-500">
      {!stats.hasCompletedOnboarding && (
        <OnboardingForm onComplete={(data) => setStats({...stats, ...data})} />
      )}

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-80 flex flex-col gap-6 p-4 md:p-0">
        <div className="flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707-.707" />
               </svg>
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-slate-800 tracking-tight leading-none">MindMirror</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Reflect • Heal • Grow</p>
            </div>
          </div>
          <div className="pt-2">
            <Mascot mood={currentMood} />
          </div>
        </div>

        {/* User Info Bar */}
        {stats.hasCompletedOnboarding && (
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-sm font-bold text-indigo-600 border border-indigo-100">
                {stats.userName?.[0]}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Companion for</p>
                <p className="text-sm font-bold text-slate-800">{stats.userName}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[10px] font-bold bg-slate-50 text-slate-500 px-2 py-1 rounded-md border border-slate-100">{stats.country}</span>
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-500 px-2 py-1 rounded-md border border-indigo-100">Lv. {stats.level}</span>
            </div>
          </div>
        )}

        <nav className="hidden md:flex flex-col gap-1">
          {menuItems.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AppTab)}
              className={`flex items-center gap-3 p-4 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-white shadow-sm border border-slate-100 text-indigo-600 translate-x-1' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span className="font-bold text-sm">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="hidden md:block">
          <Rewards stats={stats} badges={badges} />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col gap-6 p-4 md:p-0 pb-24 md:pb-0">
        <div className="flex-1 overflow-hidden relative">
          {activeTab === 'chat' && (
            <ChatInterface 
              messages={messages}
              setMessages={setMessages}
              onReflectionComplete={handleReflectionComplete} 
              onPointsEarned={handlePointsEarned} 
              userStats={stats}
            />
          )}
          {activeTab === 'journey' && <Rewards stats={stats} badges={badges} />}
          {activeTab === 'safespace' && <SafeSpace />}
          {activeTab === 'meditation' && (
            <Meditation 
              stats={stats} 
              onMeditationComplete={handleMeditationComplete} 
            />
          )}
          {activeTab === 'support' && <SupportPanel />}
          {activeTab === 'voice' && <VoiceToHeart />}
          {activeTab === 'journals' && <Journals />}
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 flex items-center justify-around p-3 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        {menuItems.map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as AppTab)}
            className={`p-2 rounded-xl transition-all ${activeTab === tab.id ? 'bg-indigo-50 text-indigo-600 scale-110' : 'text-slate-400'}`}
          >
            <span className="text-xl">{tab.icon}</span>
          </button>
        ))}
      </nav>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
        .animate-slide-up { animation: slide-up 0.5s ease-out; }
      `}} />
    </div>
  );
};

export default App;
