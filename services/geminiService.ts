import { GoogleGenAI, Type } from "@google/genai";
import { Exercise, ExerciseType, BodyPart } from "../types";

const getAI = () => {
    if (!process.env.API_KEY) {
        throw new Error("API Key not found");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Generate a workout based on a prompt
export const generateWorkoutAI = async (
    prompt: string,
    difficulty: string
): Promise<{ title: string; exercises: Exercise[] }> => {
    try {
        const ai = getAI();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate a gym workout plan based on this request: "${prompt}". Difficulty: ${difficulty}.
            Create a list of 5-7 exercises.
            
            IMPORTANT RULES:
            1. For "Fuerza" (Strength) exercises, ALWAYS assign between 3 and 5 sets.
            2. Assign standard rep ranges (e.g., "8-12", "5x5", "Failure").
            3. Classify each exercise into categories: 'Torso', 'Pierna', 'Full Body', 'Cardio', 'Core'.
            4. Choose type from: 'Fuerza', 'Cardio', 'HIIT', 'EMOM', 'AMRAP'.
            
            Return JSON.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING, description: "A professional workout title" },
                        exercises: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    type: { type: Type.STRING, enum: ["Fuerza", "Cardio", "HIIT", "EMOM", "AMRAP"] },
                                    bodyPart: { type: Type.STRING, enum: ["Torso", "Pierna", "Full Body", "Core", "Cardio"] },
                                    sets: { type: Type.INTEGER, description: "Number of sets, usually 3-5 for strength" },
                                    reps: { type: Type.STRING },
                                    weight: { type: Type.NUMBER, nullable: true },
                                    workTime: { type: Type.INTEGER, description: "Work seconds (for HIIT/Cardio)", nullable: true },
                                    restTime: { type: Type.INTEGER, description: "Rest seconds", nullable: true },
                                    notes: { type: Type.STRING, nullable: true }
                                },
                                required: ["name", "type", "sets", "reps"]
                            }
                        }
                    },
                    required: ["title", "exercises"]
                }
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");
        
        const data = JSON.parse(text);
        
        // Add IDs client side
        const exercises = data.exercises.map((ex: any) => ({
            ...ex,
            id: crypto.randomUUID(),
            type: ex.type as ExerciseType,
            bodyPart: ex.bodyPart as BodyPart
        }));

        return { title: data.title, exercises };

    } catch (error) {
        console.error("Error generating workout:", error);
        throw error;
    }
};

// Parse raw text
export const parseImportedText = async (rawText: string): Promise<Exercise[]> => {
    try {
        const ai = getAI();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Parse this raw workout text into structured JSON.
            Text: ${rawText}
            
            Map to: name, type (Fuerza, Cardio, HIIT), bodyPart, sets, reps, restTime (seconds).
            Default type 'Fuerza' if unspecified. Default sets 3.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            type: { type: Type.STRING, enum: ["Fuerza", "Cardio", "HIIT", "EMOM", "AMRAP"] },
                            bodyPart: { type: Type.STRING, enum: ["Torso", "Pierna", "Full Body", "Core", "Cardio"] },
                            sets: { type: Type.INTEGER },
                            reps: { type: Type.STRING },
                            workTime: { type: Type.INTEGER, nullable: true },
                            restTime: { type: Type.INTEGER, nullable: true },
                            notes: { type: Type.STRING, nullable: true }
                        },
                        required: ["name"]
                    }
                }
            }
        });

        const text = response.text;
        if (!text) return [];
        
        const data = JSON.parse(text);
        return data.map((ex: any) => ({
            ...ex,
            id: crypto.randomUUID(),
            type: ex.type as ExerciseType,
            bodyPart: ex.bodyPart as BodyPart || BodyPart.FULL_BODY
        }));

    } catch (error) {
        console.error("Error parsing text:", error);
        return [];
    }
};