import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { FormData, RecipeData } from '../types';

// FIX: Removed duplicate global declaration for window.aistudio.
// The error indicated that 'aistudio' was declared elsewhere, causing a conflict.
// Removing this declaration resolves the error. Other components that use window.aistudio
// will rely on the other global declaration.
/*
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
*/

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const recipeSchema = {
    type: Type.OBJECT,
    properties: {
        recipeName: { type: Type.STRING, description: "The name of the recipe." },
        description: { type: Type.STRING, description: "A short, enticing description of the dish." },
        instructions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Step-by-step cooking instructions."
        },
        shoppingList: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of ingredients with quantities."
        },
        nutritionalInfo: {
            type: Type.OBJECT,
            properties: {
                calories: { type: Type.STRING },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING },
            },
            description: "Estimated nutritional information."
        },
        youtubeQuery: { type: Type.STRING, description: "A good search query for finding a tutorial video on YouTube, e.g., 'Healthy Chicken Stir Fry Recipe'." },
    },
    required: ["recipeName", "description", "instructions", "shoppingList", "nutritionalInfo", "youtubeQuery"],
};

export const generateRecipe = async (formData: FormData, useProMode: boolean): Promise<RecipeData> => {
    const ai = getAIClient();
    const model = useProMode ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
    const config = useProMode ? { thinkingConfig: { thinkingBudget: 32768 } } : {};

    const prompt = `
        Generate a healthy recipe based on the following user preferences.
        The user wants a recipe for ${formData.servings} people.
        
        Food preferences: "${formData.preferences}".
        Allergies to avoid: ${formData.allergies}.
        Cuisine style: ${formData.cuisine === 'Other' ? formData.otherCuisine : formData.cuisine}.
        
        Optional user details for personalization:
        - Gender: ${formData.gender || 'Not specified'}
        - Weight (${formData.weightUnit}): ${formData.weight || 'Not specified'}
        - Nutritional deficiencies to address: ${formData.deficiencies || 'None'}
        
        Please provide a detailed, step-by-step recipe that is easy to follow. Include a shopping list with precise quantities and an estimated nutritional breakdown. Also, provide a good search query for finding a tutorial video on YouTube.
        
        Output the response in the specified JSON format.
    `;

    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            ...config,
            responseMimeType: "application/json",
            responseSchema: recipeSchema,
        },
    });

    const jsonString = response.text;
    try {
        return JSON.parse(jsonString) as RecipeData;
    } catch (e) {
        console.error("Failed to parse JSON response:", jsonString);
        throw new Error("The AI returned an unexpected response format.");
    }
};


export const startChat = (): Chat => {
  const ai = getAIClient();
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'You are a helpful and friendly nutrition assistant called NutriBot. You are answering questions related to a recipe the user has just generated. Be concise and encouraging.',
    },
  });
};

export const generateRecipeFromImage = async (base64Image: string, mimeType: string): Promise<RecipeData> => {
    const ai = getAIClient();
    const prompt = "Analyze the ingredients in this image and generate a healthy recipe using them. Assume the user has basic pantry staples like salt, pepper, and oil. Provide the recipe in the specified JSON format.";

    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType,
        },
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
            responseMimeType: "application/json",
            responseSchema: recipeSchema,
        }
    });

    const jsonString = response.text;
    try {
        return JSON.parse(jsonString) as RecipeData;
    } catch (e) {
        console.error("Failed to parse JSON response:", jsonString);
        throw new Error("The AI returned an unexpected response format.");
    }
};

// FIX: Added and exported the 'generateDishVideo' function to support video generation.
// This function was missing, causing an import error in VideoGenerator.tsx.
// It uses the Veo model to generate a video from a text prompt, polls for completion,
// and returns a blob URL for the video.
export const generateDishVideo = async (
  prompt: string,
  aspectRatio: '16:9' | '9:16',
  setProgressMessage: (message: string) => void
): Promise<string> => {
  // Per guidelines, create a new client for each call to ensure latest API key
  const ai = getAIClient(); 
    
  setProgressMessage('Starting video generation...');
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p', // Default to 720p as it's faster
      aspectRatio: aspectRatio,
    }
  });

  let pollCount = 0;
  const maxPolls = 30; // ~5 minutes timeout (30 * 10s)

  setProgressMessage('Video generation in progress... this can take a few minutes.');

  while (!operation.done && pollCount < maxPolls) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
    pollCount++;
    if (pollCount === 6) { // After 1 minute
        setProgressMessage('Still working... Video generation can sometimes take up to 5 minutes.');
    } else if (pollCount === 18) { // After 3 minutes
        setProgressMessage('Almost there! The AI is putting the finishing touches on your video.');
    }
  }

  if (!operation.done) {
      throw new Error("Video generation timed out. Please try again with a simpler prompt.");
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Failed to get video download link from the API.");
  }

  setProgressMessage('Downloading video...');
  // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!response.ok) {
    const errorText = await response.text();
    if (errorText.includes("Requested entity was not found.")) {
         throw new Error("API key invalid or expired. Please select your key again.");
    }
    throw new Error(`Failed to download video file. Status: ${response.status}`);
  }
  
  const videoBlob = await response.blob();
  return URL.createObjectURL(videoBlob);
};