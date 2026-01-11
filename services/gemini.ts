
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { UserStats } from "../types";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const chatWithGemini = async (
  messages: { role: 'user' | 'model', content: string, imageData?: string }[],
  userStats?: UserStats
) => {
  const ai = getGeminiClient();
  
  // Create personalized context string
  let contextSnippet = "";
  if (userStats?.userName) {
    const details = [
      `name: ${userStats.userName}`,
      userStats.age ? `age: ${userStats.age}` : null,
      userStats.gender ? `gender: ${userStats.gender}` : null,
      userStats.country ? `location: ${userStats.country}` : null
    ].filter(Boolean).join(", ");
    
    contextSnippet = `\n\n[USER CONTEXT: The user provided these details: ${details}. Address them personally when appropriate. Use their location to tailor your empathy and suggestions.]`;
  }

  const contents = messages.map(m => {
    const parts: any[] = [{ text: m.content }];
    
    if (m.imageData) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: m.imageData.split(',')[1] // Extract base64 part
        }
      });
    }

    return {
      role: m.role,
      parts
    };
  });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION + contextSnippet,
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
    },
  });

  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks
  };
};

export const findHospitals = async (lat: number, lng: number) => {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Find 3 highly-rated hospitals or mental health clinics near my location and provide their names and addresses in a clear, formatted list.",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    },
  });

  const text = response.text;
  const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    uri: chunk.maps?.uri,
    title: chunk.maps?.title
  })).filter((l: any) => l.uri && l.title) || [];

  return { text, links };
};
