
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const SafeSpace: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSafeSpace = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      // EXTREME REALISM PROMPT INJECTION
      const realisticPrompt = `A ultra-realistic, unedited, cinematic 8k RAW photograph taken with a Phase One XF camera.
      Subject: ${prompt}.
      Environment Lighting: Natural golden hour light, volumetric scattering, soft shadows.
      Technical Details: 80mm f/2.8 lens, high dynamic range, sharp focus on subject, natural film grain, realistic textures of stone/wood/water, believable physics.
      Style: NOT a painting, NOT a render, NOT CGI, NOT 3D, NOT animated. This is a real-world place that exists.
      Atmosphere: Peaceful, quiet, serene.
      Strict Negative Prompt: anime, cartoon, drawing, illustration, sketch, painting, digital art, blender, octane render, 3d model, unreal engine, saturated neon, artificial, plastic texture.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: realisticPrompt }],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64 = part.inlineData.data;
          setImageUrl(`data:image/png;base64,${base64}`);
        }
      }
    } catch (error) {
      console.error("Image Gen Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 p-6 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          ✨ Sanctuary Visualizer
        </h2>
        <p className="text-xs text-slate-500">Manifest a photorealistic space of total peace.</p>
      </div>

      <div className="flex-1 p-8 flex flex-col items-center justify-center gap-6 overflow-y-auto">
        {!imageUrl ? (
          <div className="w-full max-w-lg text-center space-y-6">
            <div className="w-24 h-24 bg-violet-100 rounded-[2rem] flex items-center justify-center mx-auto mb-2 shadow-inner">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-slate-800">Where is your heart today?</h3>
              <p className="text-sm text-slate-500">Describe a peaceful place. We'll create a realistic photograph for you to escape into.</p>
            </div>
            <input 
              type="text" 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && generateSafeSpace()}
              placeholder="e.g., A mossy rock by a hidden forest waterfall at dawn..."
              className="w-full px-6 py-5 rounded-2xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 outline-none transition-all shadow-sm"
            />
            <button 
              onClick={generateSafeSpace}
              disabled={isGenerating || !prompt}
              className="w-full bg-violet-600 text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-violet-100 hover:bg-violet-700 transition-all disabled:opacity-50"
            >
              {isGenerating ? 'Capturing the moment...' : 'Manifest My Space ✨'}
            </button>
          </div>
        ) : (
          <div className="w-full max-w-3xl space-y-6 animate-fade-in">
            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white aspect-video bg-slate-100 relative group">
               <img src={imageUrl} alt="Sanctuary" className="w-full h-full object-cover" />
               <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-white font-bold text-lg drop-shadow-md">A Gift for Your Eyes</p>
               </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setImageUrl(null)}
                className="flex-1 bg-white border border-slate-200 text-slate-500 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all"
              >
                Re-describe Space
              </button>
              <a 
                href={imageUrl} 
                download="my-mindful-sanctuary.png"
                className="flex-1 bg-violet-600 text-white py-4 rounded-2xl font-bold text-center hover:bg-violet-700 transition-all shadow-xl shadow-violet-100"
              >
                Save Photograph
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SafeSpace;
