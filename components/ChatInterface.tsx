
import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Mood, UserStats } from '../types';
import { chatWithGemini } from '../services/gemini';

interface ChatInterfaceProps {
  messages: Message[];
  setMessages: (msgs: Message[]) => void;
  onReflectionComplete: (mood: Mood) => void;
  onPointsEarned: (points: number) => void;
  userStats: UserStats;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, setMessages, onReflectionComplete, onPointsEarned, userStats }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInput(transcript);
      };
      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) recognitionRef.current?.stop();
    else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const detectMood = (text: string): Mood => {
    const lowercase = text.toLowerCase();
    if (lowercase.includes('happy') || lowercase.includes('great')) return Mood.HAPPY;
    if (lowercase.includes('sad') || lowercase.includes('cry')) return Mood.SAD;
    if (lowercase.includes('anxious') || lowercase.includes('stress')) return Mood.ANXIOUS;
    if (lowercase.includes('angry') || lowercase.includes('mad')) return Mood.ANGRY;
    if (lowercase.includes('calm') || lowercase.includes('peace')) return Mood.CALM;
    if (lowercase.includes('confused') || lowercase.includes('lost')) return Mood.CONFUSED;
    return Mood.TIRED;
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || isLoading) return;

    if (isListening) recognitionRef.current?.stop();

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input || (attachedImage ? "I've shared an image with you." : ""),
      timestamp: Date.now(),
      mood: detectMood(input)
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    const currentImageData = attachedImage;
    setInput('');
    setAttachedImage(null);
    setIsLoading(true);

    try {
      const history = newMessages.map(m => ({ 
        role: m.role, 
        content: m.content,
        // Only include image data for the current message to save context space
        imageData: m.id === userMessage.id ? currentImageData || undefined : undefined
      }));
      
      const response = await chatWithGemini(history, userStats);
      
      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text || "I'm listening... tell me more.",
        timestamp: Date.now()
      };

      setMessages([...newMessages, modelMessage]);
      
      if (input.length > 25) onPointsEarned(10);
      if (userMessage.mood) onReflectionComplete(userMessage.mood);

    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-gradient-to-r from-teal-50 to-indigo-50 p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
          Reflection Session
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm">
          Encrypted & Private
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-3xl p-5 shadow-sm ${
              m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none'
            }`}>
              <div className="prose prose-sm max-w-none prose-slate overflow-hidden">
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    img: ({node, ...props}) => (
                      <div className="my-4 rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-slate-200">
                        <img {...props} className="w-full h-auto object-cover max-h-80" loading="lazy" />
                      </div>
                    ),
                    p: ({node, ...props}) => <p {...props} className="leading-relaxed mb-0" />,
                    strong: ({node, ...props}) => <strong {...props} className={m.role === 'user' ? 'text-white' : 'text-slate-900'} />
                  }}
                >
                  {m.content}
                </ReactMarkdown>
              </div>
              <span className={`text-[10px] block mt-3 opacity-60 ${m.role === 'user' ? 'text-indigo-100' : 'text-slate-500'}`}>
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 rounded-tl-none shadow-sm flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
              </div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Mirroring...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        {attachedImage && (
          <div className="mb-3 relative inline-block animate-slide-up">
            <img src={attachedImage} className="h-20 w-20 object-cover rounded-xl border-2 border-white shadow-md" />
            <button 
              onClick={() => setAttachedImage(null)}
              className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-lg hover:bg-rose-600 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}
        <div className="relative flex items-center gap-2 max-w-4xl mx-auto w-full">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="text-slate-400 hover:text-indigo-600 p-2 transition-colors"
            title="Attach Image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isListening ? "Listening..." : "Share what's on your heart..."}
              className={`w-full bg-white border border-slate-200 rounded-2xl pl-6 pr-12 py-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-sm ${isListening ? 'ring-4 ring-rose-500/10 border-rose-300' : ''}`}
            />
            <button 
              onClick={toggleListening}
              className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${isListening ? 'bg-rose-100 text-rose-600 animate-pulse' : 'text-slate-400 hover:text-indigo-600'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={isLoading || (!input.trim() && !attachedImage)}
            className="bg-indigo-600 text-white p-4 rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-xl shadow-indigo-100 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
