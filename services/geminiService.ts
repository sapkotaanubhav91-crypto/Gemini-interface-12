import { GoogleGenAI, Tool } from "@google/genai";
import { Message, Role, ModelType, GroundingChunk } from "../types";

// Helper to initialize client lazily. 
// This prevents "process is not defined" errors that can occur if accessed at the module top-level in some browser environments.
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateChatResponse = async (
  history: Message[],
  newMessage: string,
  modelType: ModelType,
  images: string[] = [],
  useSearch: boolean = false
): Promise<{ text: string; groundingChunks?: GroundingChunk[]; generatedImage?: string }> => {
  
  const ai = getAiClient();

  // 1. Handle Image Generation Request Explicitly
  if (modelType === ModelType.IMAGE_GEN) {
    try {
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: newMessage,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
      });
      const base64 = response.generatedImages?.[0]?.image?.imageBytes;
      if (base64) {
         return { text: `Here is the image you requested based on: "${newMessage}"`, generatedImage: base64 };
      }
      return { text: "Sorry, I couldn't generate that image." };
    } catch (error) {
      console.error("Image gen error", error);
      return { text: "An error occurred while generating the image." };
    }
  }

  // 2. Handle Text/Multimodal Chat
  try {
    let modelName = modelType === ModelType.IMAGE_EDIT ? 'gemini-2.5-flash-image' : modelType;
    
    // Override: If user wants search, we must use a model that supports it.
    // Both Flash 2.5 and Pro 3 support search.
    
    const tools: Tool[] = [];
    if (useSearch) {
      tools.push({ googleSearch: {} });
    }

    const config: any = {
      tools: tools.length > 0 ? tools : undefined,
    };

    // Configure Thinking Budget for Gemini 3 Pro
    if (modelName === 'gemini-3-pro-preview') {
       // Enable thinking
       config.thinkingConfig = { thinkingBudget: 32768 };
    }

    const parts: any[] = [];
    
    // Add images if present
    images.forEach(img => {
      // Remove data:image/png;base64, prefix if present
      const base64Data = img.split(',')[1]; 
      const mimeType = img.split(';')[0].split(':')[1];
      
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      });
    });

    parts.push({ text: newMessage });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        role: 'user',
        parts: parts
      },
      config: config
    });

    const responseText = response.text || "I couldn't generate a text response.";
    // Safely access grounding chunks
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[];

    return {
      text: responseText,
      groundingChunks: groundingChunks
    };

  } catch (error) {
    console.error("Generation error", error);
    return { text: "I'm sorry, I encountered an error processing your request. Please try again." };
  }
};

export const transcribeAudio = async (audioBase64: string): Promise<string> => {
  try {
     const ai = getAiClient();
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/wav', // Assuming wav for this demo
              data: audioBase64
            }
          },
          { text: "Transcribe this audio exactly." }
        ]
      }
    });
    return response.text || "";
  } catch (e) {
    console.error(e);
    return "";
  }
};