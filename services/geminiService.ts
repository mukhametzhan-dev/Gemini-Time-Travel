
import { GoogleGenAI, Modality } from "@google/genai";
import { type HistoricalScene } from '../types';

const fileToBase64 = (file: File | Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        reject(new Error("Failed to read file as base64 string."));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTimeTravelImage = async (userPhotoBase64: string, scene: HistoricalScene): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash-image';
    const prompt = `Take the person from the provided image and place them in a new photorealistic scene depicting ${scene.description}. They should be wearing historically accurate clothing and be seamlessly integrated into the environment. The style of the final image should match the era, for example, ${scene.style_hint}. Do not include any text or watermarks on the image.`;
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: userPhotoBase64, mimeType: 'image/jpeg' } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("No image data found in response.");

  } catch (error) {
    console.error("Error generating time-travel image:", error);
    throw new Error("Failed to generate the time-travel image.");
  }
};

export const editImageWithPrompt = async (imageBase64: string, prompt: string): Promise<string> => {
   try {
    const model = 'gemini-2.5-flash-image';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: 'image/png' } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });
    
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    throw new Error("No image data found in response.");

  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error("Failed to edit the image.");
  }
};

export const analyzeImage = async (imageFile: File): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const imageBase64 = await fileToBase64(imageFile);
    const mimeType = imageFile.type;

    const prompt = "Describe this image in detail. Pay attention to any people, objects, the setting, and potential context or emotions conveyed.";

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: mimeType } },
          { text: prompt },
        ]
      },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw new Error("Failed to analyze the image.");
  }
};
