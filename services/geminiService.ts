import { GoogleGenAI } from "@google/genai";

// Initialize the API client safely
const getAiClient = () => {
  try {
    // Check if API key is available (it should be injected by the environment)
    if (!process.env.API_KEY) {
      console.warn("API_KEY not found in environment.");
      return null;
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  } catch (e) {
    console.error("Failed to initialize GoogleGenAI", e);
    return null;
  }
};

export const askAiCoach = async (context: string, question: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) {
    return "AI Coach is currently unavailable (API Key missing).";
  }

  try {
    const model = 'gemini-3-flash-preview'; // Using Flash for speed/low latency
    
    const prompt = `
    You are an expert strength and conditioning coach helping a user through a specific workout.
    
    CURRENT WORKOUT CONTEXT:
    ${context}

    USER QUESTION:
    "${question}"

    Provide a short, punchy, and encouraging answer (max 3 sentences). Focus on cueing form or providing alternatives if asked. Be strict but supportive.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Keep pushing, form check needed.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't reach the coaching server right now. Focus on your form!";
  }
};
