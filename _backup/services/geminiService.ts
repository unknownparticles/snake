import { GoogleGenAI } from "@google/genai";

// Initialize the client
// The API key is obtained from the environment variable process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getGameOverCommentary = async (score: number, cause: 'WALL' | 'SELF'): Promise<string> => {
  try {
    const prompt = `
      You are a witty, sarcastic game commentator for a classic Snake game. 
      The player just lost.
      Score: ${score}.
      Cause of death: ${cause === 'WALL' ? 'Hit a wall' : 'Bit their own tail'}.
      
      Task: Generate a short, funny, spicy single-sentence commentary in Chinese (Simplified).
      Style: Internet slang, playful, slightly roasting but encouraging.
      
      Guidelines:
      - If score > 20: Praise them but be cheeky (e.g., "Hand speed is fast, but eyes need to catch up!").
      - If score < 5: Playfully mock their skill issue (e.g., "Are you playing with your feet?").
      - Do not include quotes or explanations.
      - Max 15 Chinese characters.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim() || "哎呀，手滑了吧！";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 正在休息，但你可以继续努力！";
  }
};