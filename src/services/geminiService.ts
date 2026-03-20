import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey });
};

export const chatWithGemini = async (message: string, history: { role: string, parts: { text: string }[] }[] = []) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: "Eres un experto cinturón negro de Jiu Jitsu Brasileño (BJJ). Tu objetivo es ayudar al usuario a mejorar su técnica, entender conceptos de lucha y documentar su progreso. Responde en español.",
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};

export const analyzeBJJImage = async (base64Image: string, mimeType: string, prompt: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      systemInstruction: "Eres un experto en Jiu Jitsu Brasileño. Analiza la imagen proporcionada (puede ser una posición, una nota o un video de técnica) y proporciona feedback técnico detallado.",
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  return response.text;
};
