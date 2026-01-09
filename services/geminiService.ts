
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const diagnoseProblem = async (userInput: string, imageData?: { data: string, mimeType: string }) => {
  try {
    const parts: any[] = [
      { text: `User describes a home maintenance problem: "${userInput}". 
      Analyze the provided information (text and optional image). 
      1. Suggest which category of service they need from the following list: Cleaning, Electrical, Plumbing, AC Repair, Painting, Carpentry, Electronics, Gardening.
      2. Provide a short explanation of the likely cause.
      3. Provide 3-4 specific troubleshooting steps the user can safely try.
      4. Provide 3 expert questions they should ask the technician.` }
    ];

    if (imageData) {
      parts.push({
        inlineData: {
          data: imageData.data,
          mimeType: imageData.mimeType
        }
      });
    }

    // Fix: Using correct contents structure { parts } instead of [{ parts }]
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedCategory: { type: Type.STRING },
            explanation: { type: Type.STRING },
            troubleshootingSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            expertQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["suggestedCategory", "explanation", "troubleshootingSteps", "expertQuestions"]
        }
      }
    });

    // Fix: Safely extract text property and parse JSON
    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    return null;
  } catch (error) {
    console.error("Gemini diagnosis failed:", error);
    return null;
  }
};
