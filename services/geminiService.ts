import { GoogleGenAI, Type } from "@google/genai";
import { HealingContent } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const FALLBACK_CONTENT: HealingContent[] = [
  {
    koreanWord: "평화",
    pronunciation: "Pyeong-hwa",
    englishMeaning: "Peace",
    healingQuote: "Tranquility comes from within."
  },
  {
    koreanWord: "바람",
    pronunciation: "Ba-ram",
    englishMeaning: "Wind / Wish",
    healingQuote: "Let your worries float away like the gentle wind."
  },
  {
    koreanWord: "하늘",
    pronunciation: "Ha-neul",
    englishMeaning: "Sky",
    healingQuote: "Look up; the sky is vast enough to hold all your dreams."
  },
  {
    koreanWord: "휴식",
    pronunciation: "Hyu-sik",
    englishMeaning: "Rest",
    healingQuote: "Even the longest journey requires a moment of rest."
  },
  {
    koreanWord: "소확행",
    pronunciation: "So-hwak-haeng",
    englishMeaning: "Small but certain happiness",
    healingQuote: "Joy is found in the smallest moments of your day."
  },
  {
    koreanWord: "마음",
    pronunciation: "Ma-eum",
    englishMeaning: "Mind / Heart",
    healingQuote: "Listen closely to the whisper of your own heart."
  },
  {
    koreanWord: "별",
    pronunciation: "Byeol",
    englishMeaning: "Star",
    healingQuote: "You shine brighter than you realize in the darkness."
  }
];

const getRandomFallback = (): HealingContent => {
  const index = Math.floor(Math.random() * FALLBACK_CONTENT.length);
  return FALLBACK_CONTENT[index];
};

export const fetchHealingContent = async (mood: string = 'peaceful'): Promise<HealingContent | null> => {
  if (!apiKey) {
    console.warn("No API Key found for Gemini. Using fallback content.");
    return getRandomFallback();
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a healing Korean word and a short quote. Context/Mood: ${mood}.`,
      config: {
        systemInstruction: "You are a gentle mindfulness coach and Korean language tutor. Your goal is to provide soothing, aesthetic content.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            koreanWord: { type: Type.STRING, description: "The Korean word in Hangul" },
            pronunciation: { type: Type.STRING, description: "Romanized pronunciation" },
            englishMeaning: { type: Type.STRING, description: "English meaning of the word" },
            healingQuote: { type: Type.STRING, description: "A short, calming sentence related to the word" }
          },
          required: ["koreanWord", "pronunciation", "englishMeaning", "healingQuote"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return getRandomFallback();
    
    return JSON.parse(jsonText) as HealingContent;

  } catch (error: any) {
    // Log error but return fallback content to keep the app running smoothly
    console.error("Gemini API Error:", error);
    
    // Check for quota exhaustion specifically if needed, but fallback is always safe
    if (error.status === 429 || error.toString().includes('429')) {
      console.warn("Quota exceeded. Switching to offline healing mode.");
    }
    
    return getRandomFallback();
  }
};
