import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async getRecommendations(userProfile: any, opportunities: any[]) {
    const prompt = `
      As a career mentor, recommend the best opportunities for this student.
      Student Profile: ${JSON.stringify(userProfile)}
      Available Opportunities: ${JSON.stringify(opportunities)}
      
      Return a JSON array of opportunity IDs ranked by suitability, with a brief "matchReason" for each.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              matchReason: { type: Type.STRING },
              score: { type: Type.NUMBER }
            },
            required: ["id", "matchReason", "score"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Failed to parse recommendations", e);
      return [];
    }
  },

  async analyzeSkillGap(userSkills: string[], opportunitySkills: string[]) {
    const prompt = `
      Compare these user skills: ${userSkills.join(", ")}
      With these required skills: ${opportunitySkills.join(", ")}
      
      Provide a match percentage, missing skills, and a brief learning path suggestion.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchPercentage: { type: Type.NUMBER },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            learningPath: { type: Type.STRING }
          },
          required: ["matchPercentage", "missingSkills", "learningPath"]
        }
      }
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      return { matchPercentage: 0, missingSkills: [], learningPath: "Error analyzing skills." };
    }
  },

  async chatMentor(message: string, context: any) {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `You are OpportuneX Mentor, a helpful career assistant for students. 
        You have access to the student's profile: ${JSON.stringify(context.user)}.
        Help them find opportunities, improve their resume, and suggest skills.`
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  }
};
