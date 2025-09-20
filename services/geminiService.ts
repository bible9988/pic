import { GoogleGenAI, Modality, GenerateContentResponse, HarmCategory, HarmBlockThreshold } from "@google/genai";
import type { ImageFile } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY 환경 변수가 설정되지 않았습니다. 앱이 올바르게 작동하지 않을 수 있습니다.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const fileToGenerativePart = (file: ImageFile) => ({
  inlineData: {
    mimeType: file.mimeType,
    data: file.data,
  },
});

const callGeminiApi = async (prompt: string, images: (ImageFile | null)[]): Promise<string> => {
    try {
        const imageParts = images.filter((img): img is ImageFile => img !== null).map(fileToGenerativePart);
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts: [...imageParts, { text: prompt }] },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
                safetySettings: [
                    {
                        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                    {
                        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                    {
                        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                    {
                        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                ],
            },
        });

        const candidate = response.candidates?.[0];

        if (!candidate) {
            if (response.promptFeedback?.blockReason) {
                 throw new Error("요청이 안전 정책에 의해 차단되었습니다. 프롬프트를 수정해 보세요.");
            }
            throw new Error("API로부터 응답을 받지 못했습니다. 잠시 후 다시 시도해주세요.");
        }
        
        if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
            const finishReason = candidate.finishReason;
            if (finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT') {
                throw new Error("이미지 또는 프롬프트가 안전 정책에 의해 차단되었습니다. 이미지를 변경하거나 프롬프트를 더 구체적이고 안전한 표현으로 수정해보세요.");
            }
            throw new Error(`API가 비어 있는 콘텐츠를 반환했습니다. (이유: ${finishReason})`);
        }

        const imagePart = candidate.content.parts.find(part => part.inlineData);
        if (imagePart && imagePart.inlineData) {
            return imagePart.inlineData.data;
        }

        const textPart = candidate.content.parts.find(part => part.text);
        if (textPart && textPart.text) {
            throw new Error(`모델이 이미지 대신 텍스트를 반환했습니다: "${textPart.text}"`);
        }
        
        throw new Error("API 응답에서 이미지 데이터를 찾을 수 없습니다. 프롬프트를 수정해보세요.");

    } catch (error) {
        console.error("Gemini API 호출 실패:", error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error("알 수 없는 API 오류가 발생했습니다.");
    }
};

const callGeminiTextApi = async (prompt: string, systemInstruction?: string): Promise<string> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: systemInstruction ? { systemInstruction } : undefined,
        });
        
        const candidate = response.candidates?.[0];

        if (!candidate) {
            if (response.promptFeedback?.blockReason) {
                 throw new Error(`요청이 안전상의 이유로 차단되었습니다: ${response.promptFeedback.blockReason}`);
            }
            throw new Error("API로부터 텍스트 응답을 받지 못했습니다. 잠시 후 다시 시도해주세요.");
        }
        
        if (candidate.finishReason === 'SAFETY') {
            const blockedCategories = candidate.safetyRatings?.filter(r => r.blocked).map(r => r.category).join(', ') || '알 수 없음';
            throw new Error(`콘텐츠가 안전 정책에 의해 차단되었습니다. (${blockedCategories})`);
        }
        
        const text = response.text;
        if (text) {
            return text;
        }
        
        if (candidate.finishReason && candidate.finishReason !== 'STOP') {
             throw new Error(`텍스트 생성이 비정상적으로 종료되었습니다. (이유: ${candidate.finishReason})`);
        }

        throw new Error("API가 비어 있는 텍스트 응답을 반환했습니다.");

    } catch (error) {
        console.error("Gemini Text API 호출 실패:", error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error("알 수 없는 텍스트 API 오류가 발생했습니다.");
    }
};

export const getPromptSuggestion = (currentPrompt: string) => {
    return callGeminiTextApi(
        currentPrompt,
        "You are an expert prompt engineer for an AI image generator. Enhance the user's prompt to be more descriptive, vivid, and creative. Return only the new prompt, without any explanation or preamble. Keep it concise."
    );
};

export const translateToEnglish = (currentPrompt: string) => {
    return callGeminiTextApi(
        currentPrompt,
        "You are a translation assistant. Translate the user's text to English. Return only the translated text, without any explanation or preamble."
    );
};

export const generateImage = (prompt: string, images: (ImageFile | null)[]) => {
    return callGeminiApi(prompt, images);
};

export const removeBackground = (image: ImageFile) => {
    const prompt = "이미지에서 배경을 제거하고 투명하게 만들어주세요.";
    return callGeminiApi(prompt, [image]);
};

export const enhanceImage = (image: ImageFile) => {
    const prompt = "이미지의 품질과 해상도를 향상시켜주세요.";
    return callGeminiApi(prompt, [image]);
};