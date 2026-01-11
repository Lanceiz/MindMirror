
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';

const VoiceToHeart: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Ready to listen...');
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext) => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const startSession = async () => {
    setStatus('Connecting...');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          setStatus('Listening...');
          setIsActive(true);
          const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
          const processor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
          processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const int16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
            sessionPromise.then(session => {
              session.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } });
            });
          };
          source.connect(processor);
          processor.connect(inputAudioContextRef.current!.destination);
        },
        onmessage: async (msg) => {
          const audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audio) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextRef.current!.currentTime);
            const buffer = await decodeAudioData(decode(audio), audioContextRef.current!);
            const source = audioContextRef.current!.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContextRef.current!.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }
          if (msg.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onclose: () => {
          setIsActive(false);
          setStatus('Ready to listen...');
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        systemInstruction: "You are a warm, human-like voice companion. Listen deeply and respond with soft, empathetic audio. Be a calming presence.",
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });
    sessionRef.current = sessionPromise;
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.then((s: any) => s.close());
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-gradient-to-r from-rose-50 to-orange-50 p-6 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          🎙️ Live AI Heart-to-Heart
        </h2>
        <p className="text-sm text-slate-500">A real-time voice conversation session for when words are too hard to type.</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-8 p-6 text-center overflow-y-auto">
        <div className={`w-40 h-40 rounded-full flex items-center justify-center relative transition-all duration-700 ${isActive ? 'bg-rose-100 scale-110 shadow-2xl shadow-rose-200' : 'bg-slate-50'}`}>
          {isActive && (
             <div className="absolute inset-0 rounded-full border-4 border-rose-400 animate-ping opacity-20"></div>
          )}
          <div className={`p-8 rounded-full ${isActive ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
        </div>

        <div className="space-y-3 max-w-sm">
          <h3 className="text-2xl font-bold text-slate-800">{isActive ? 'I am listening...' : 'Speak Your Heart'}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            {isActive 
              ? status 
              : "This feature starts a live, real-time voice call with your AI companion. You can talk freely, I'm here for you!"}
          </p>
          {!isActive && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <span className="px-3 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold uppercase rounded-full border border-rose-100">Live API</span>
              <span className="px-3 py-1 bg-orange-50 text-orange-600 text-[10px] font-bold uppercase rounded-full border border-orange-100">Hands-Free</span>
            </div>
          )}
        </div>

        <button 
          onClick={isActive ? stopSession : startSession}
          className={`px-12 py-5 rounded-[2rem] font-bold text-lg shadow-xl transition-all transform active:scale-95 ${
            isActive ? 'bg-white border-2 border-rose-500 text-rose-600' : 'bg-rose-500 text-white hover:bg-rose-600 shadow-rose-200'
          }`}
        >
          {isActive ? 'End Session' : 'Start Voice Session'}
        </button>
      </div>
    </div>
  );
};

export default VoiceToHeart;
