import { GoogleGenAI, Type } from "@google/genai";
import { QuizCategory, QuizQuestion, ComponentData, QuizOption } from "../types";

// Lazy initialization to avoid crashes when API key is not set
const getAiInstance = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your environment variables.');
  }
  return new GoogleGenAI({ apiKey });
};

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        questions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question_text: { type: Type.STRING },
                    question_image_url: { type: Type.STRING },
                    category_name: { type: Type.STRING },
                    difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
                    type: { type: Type.STRING, enum: ['multiple_choice', 'true_false'] },
                    options: { 
                        type: Type.ARRAY, 
                        items: { 
                            type: Type.OBJECT,
                            properties: {
                                text: { type: Type.STRING },
                                image_url: { type: Type.STRING }
                            },
                            required: ['text']
                        } 
                    },
                    correct_answer: { type: Type.STRING }
                },
                required: ['question_text', 'category_name', 'difficulty', 'type', 'options', 'correct_answer']
            }
        }
    }
};

export const validateApiKey = async (): Promise<{ success: boolean, error?: string }> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        return { success: false, error: 'API Key is not configured. Please set VITE_GEMINI_API_KEY in your deployment environment.' };
    }
    try {
        const ai = getAiInstance();
        // A very simple, low-cost prompt to check connectivity and authentication
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "hello",
        });

        // Check if we got a response back
        if (response.text) {
            return { success: true };
        } else {
            return { success: false, error: 'Received an empty response from the API.' };
        }
    } catch (error: any) {
        console.error("API Key Validation Error:", error);
        // Try to provide a helpful error message
        let errorMessage = 'An unknown error occurred.';
        if (error.message) {
            errorMessage = error.message;
            if (errorMessage.includes('API key not valid')) {
                errorMessage = 'The provided API_KEY is not valid. Please check the key and try again.';
            } else if (errorMessage.includes('permission')) {
                errorMessage = 'The API key does not have the required permissions to use the Gemini model.';
            }
        }
        return { success: false, error: errorMessage };
    }
};


export const generateQuestions = async (documentText: string, categories: QuizCategory[]): Promise<Omit<QuizQuestion, 'id'>[] | null> => {
    const ai = getAiInstance();

    const categoryNames = categories.map(c => c.name).join(', ');

    const prompt = `
        Based on the following text from a technical document about electrical components, please generate 5 quiz questions.
        - Analyze the text to create relevant questions.
        - The questions should be a mix of "multiple_choice" (with 3 or 4 options) and "true_false" types.
        - Assign a difficulty level ('easy', 'medium', 'hard') to each question.
        - For the 'category_name', choose the most relevant category from this list: [${categoryNames}].
        - For 'correct_answer' in multiple choice, it MUST exactly match the 'text' property of one of the objects in the 'options' array. For 'true_false', it MUST be either "True" or "False".
        - The 'question_image_url' and all 'image_url' fields in the options objects MUST be an empty string ("") as this is a text-only document.
        - Return ONLY the JSON object conforming to the provided schema.

        Here is the document text:
        ---
        ${documentText.substring(0, 30000)} 
        ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.7,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);

        if (!parsedJson.questions || !Array.isArray(parsedJson.questions)) {
            console.error("AI response is missing 'questions' array:", parsedJson);
            return null;
        }

        const categoryMap = new Map(categories.map(c => [c.name.toLowerCase(), c.id]));

        const formattedQuestions = parsedJson.questions.map((q: any) => {
            const category_id = categoryMap.get(q.category_name.toLowerCase());
            if (!category_id) return null; // Skip if category is not valid

            return {
                question_text: q.question_text,
                category_id: category_id,
                difficulty: q.difficulty,
                type: q.type,
                options: q.options,
                correct_answer: q.correct_answer,
                question_image_url: q.question_image_url || undefined,
            };
        }).filter(Boolean); // Filter out any null entries

        return formattedQuestions as Omit<QuizQuestion, 'id'>[];

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate questions from the AI. Please check the console for more details.");
    }
};


export const generateQuestionsFromComponents = async (
  components: ComponentData[],
  targetCategories: QuizCategory[],
  numQuestions: number | 'auto'
): Promise<Omit<QuizQuestion, 'id'>[] | null> => {
  const ai = getAiInstance();

  const categoryNames = targetCategories.map(c => c.name).join(', ');

  const componentsContext = components.map(c => {
    return `
      Component:
      - Item Code: ${c.item_code}
      - Name: ${c.name}
      - Category: ${c.category}
      - Specifications: ${c.specifications || 'N/A'}
      - Technical Specs: ${c.technical_specs || 'N/A'}
      - Usage: ${c.usage_details || 'N/A'}
      - Safety Warnings: ${c.safety_warnings || 'N/A'}
      - Physical Image URL: ${c.physical_image_url || 'N/A'}
      - Schematic Image URL: ${c.schematic_image_url || 'N/A'}
      - Pinout Image URL: ${c.pinout_image_url || 'N/A'}
    `.trim();
  }).join('\n---\n');
  
  const questionCountInstruction = numQuestions === 'auto'
    ? 'generate as many high-quality and distinct questions as possible from the provided context'
    : `generate ${numQuestions} quiz questions`;

  const prompt = `
    Based on the following data for electrical components, please ${questionCountInstruction}.
    
    Instructions:
    1.  Create a mix of text-based questions and image-based questions.
    2.  For image-based questions (either the question itself or the options), you MUST populate the 'question_image_url' or the option's 'image_url' field with the corresponding URL from the component data. The question text should refer to the image (e.g., "Based on the image...").
    3.  For text-only questions and options, the 'question_image_url' and option 'image_url' fields MUST be an empty string ("").
    4.  All questions must belong to one of the categories in this list: [${categoryNames}]. Choose the most appropriate category for each question and set the 'category_name' field to that value.
    5.  The questions should be a mix of "multiple_choice" (with 3 or 4 options) and "true_false" types.
    6.  Assign a difficulty level ('easy', 'medium', 'or 'hard') to each question.
    7.  For 'correct_answer', it MUST exactly match the 'text' property of one of the objects in the 'options' array.
    8.  Return ONLY the JSON object conforming to the provided schema.

    Component Data Context:
    ---
    ${componentsContext.substring(0, 30000)} 
    ---
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            temperature: 0.7,
        },
    });
    
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);

    if (!parsedJson.questions || !Array.isArray(parsedJson.questions)) {
        console.error("AI response is missing 'questions' array:", parsedJson);
        return null;
    }
    
    const categoryMap = new Map(targetCategories.map(c => [c.name.toLowerCase(), c.id]));
    
    const formattedQuestions = parsedJson.questions.map((q: any) => {
        const categoryId = categoryMap.get(q.category_name?.toLowerCase());
        if (!categoryId) {
            console.warn(`AI returned an invalid category '${q.category_name}', skipping question.`);
            return null;
        }
        
        const options: QuizOption[] = q.options.map((opt: any) => ({
            text: opt.text,
            image_url: opt.image_url || undefined
        }));

        return {
            question_text: q.question_text,
            question_image_url: q.question_image_url || undefined,
            category_id: categoryId,
            difficulty: q.difficulty,
            type: q.type,
            options: options,
            correct_answer: q.correct_answer,
        };
    }).filter(Boolean);

    return formattedQuestions as Omit<QuizQuestion, 'id'>[];

  } catch (error) {
      console.error("Error calling Gemini API:", error);
      throw new Error("Failed to generate questions from the AI. Please check the console for more details.");
  }
};

export const getComponentDetailsFromPartNumber = async (partNumber: string, componentName: string): Promise<{
    details: {
        physical_image_url?: string;
        schematic_image_url?: string;
        pinout_image_url?: string;
        datasheet_url?: string;
    };
    sources: { uri: string; title: string; }[];
} | null> => {
    const ai = getAiInstance();

    const prompt = `
        Act as an expert electrical engineering assistant. Your task is to find technical data for an electrical component using a web search.
        Component Part Number: "${partNumber}"
        Component Name/Description: "${componentName}"

        Search the web for the following information for this specific component:
        1. A direct URL to a high-quality image of the physical component.
        2. A direct URL to an image of its standard schematic symbol.
        3. A direct URL to an image showing its pinout diagram.
        4. A direct URL to its official datasheet, preferably a PDF.

        Prioritize official manufacturer or reputable distributor (e.g., Digi-Key, Mouser) sources.
        
        Format your response as a single, valid JSON object string with the following keys: "physical_image_url", "schematic_image_url", "pinout_image_url", "datasheet_url".
        If you cannot find a specific item, the value for that key should be an empty string.
        Do not include markdown formatting like \`\`\`json or any other text outside of the JSON object itself.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
                temperature: 0.1,
            },
        });

        let jsonText = response.text.trim();
        
        // Clean up potential markdown formatting
        if (jsonText.startsWith("```json")) {
            jsonText = jsonText.substring(7);
        }
        if (jsonText.endsWith("```")) {
            jsonText = jsonText.substring(0, jsonText.length - 3);
        }
        jsonText = jsonText.trim();

        const parsedJson = JSON.parse(jsonText);
        
        const details: { [key: string]: string } = {};
        const keys = ["physical_image_url", "schematic_image_url", "pinout_image_url", "datasheet_url"];
        for (const key of keys) {
            if (parsedJson[key] && typeof parsedJson[key] === 'string' && parsedJson[key].trim() !== '') {
                details[key] = parsedJson[key];
            }
        }
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const sources = groundingChunks?.map((chunk: any) => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || 'Unknown Source'
        })).filter((source: any) => source.uri) || [];

        return { details, sources };

    } catch (error) {
        console.error("Error calling Gemini API for component details:", error);
        throw new Error("Failed to fetch component details from the AI. The response may not have been valid JSON.");
    }
};