import { GoogleGenAI } from "@google/genai";
import type { QuizQuestion, FlashcardItem } from "@shared/schema";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
// - This API key is from Gemini Developer API Key, not vertex AI API Key

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateQuiz(
  topicTitle: string,
  learningMode: "visual" | "explainer",
  questionCount: number = 5
): Promise<QuizQuestion[]> {
  try {
    const systemPrompt = `You are an expert educator creating quiz questions for students learning algorithms and data structures. 
Create ${questionCount} multiple-choice questions about "${topicTitle}".

The student just learned using ${learningMode === "visual" ? "interactive visual animations" : "text-based explanations with code examples"}.

Questions should:
- Test understanding of core concepts
- Include ability to trace algorithm steps
- Cover time/space complexity
- Address common misconceptions
- Have 4 answer options each
- Include brief explanations for correct answers

Respond with JSON in this exact format:
{
  "questions": [
    {
      "id": "unique-id",
      "question": "question text",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": "the correct option text",
      "explanation": "why this is correct"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  question: { type: "string" },
                  options: {
                    type: "array",
                    items: { type: "string" }
                  },
                  correctAnswer: { type: "string" },
                  explanation: { type: "string" }
                },
                required: ["id", "question", "options", "correctAnswer"]
              }
            }
          },
          required: ["questions"]
        }
      },
      contents: `Generate ${questionCount} quiz questions for: ${topicTitle}`
    });

    console.log('[Gemini] Response structure:', JSON.stringify(Object.keys(response), null, 2));
    
    let rawJson: string | undefined;
    
    if (typeof response.text === 'function') {
      rawJson = await response.text();
    } else if (typeof response.text === 'string') {
      rawJson = response.text;
    } else if (response.response?.text) {
      if (typeof response.response.text === 'function') {
        rawJson = await response.response.text();
      } else {
        rawJson = response.response.text;
      }
    } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
      rawJson = response.candidates[0].content.parts[0].text;
    }
    
    console.log('[Gemini] Raw JSON response:', rawJson);
    
    if (!rawJson) {
      console.error('[Gemini] Response object:', JSON.stringify(response, null, 2));
      throw new Error("Empty response from Gemini - unable to extract text");
    }

    const data = JSON.parse(rawJson);
    console.log('[Gemini] Parsed quiz data:', data.questions?.length || 0, 'questions');
    return data.questions as QuizQuestion[];
  } catch (error) {
    console.error("Failed to generate quiz:", error);
    throw new Error(`Failed to generate quiz: ${error}`);
  }
}

export async function generateFlashcards(
  topicTitle: string,
  cardCount: number = 4
): Promise<FlashcardItem[]> {
  try {
    const systemPrompt = `You are an expert educator creating flashcards for spaced repetition learning.
Create ${cardCount} flashcards about "${topicTitle}".

Flashcards should cover:
- Key definitions and terminology
- Core concepts and intuitions
- Time/space complexity facts
- Common pitfalls to avoid
- Quick reminders for implementation

Each card should have:
- Front: A clear, focused question
- Back: A concise but complete answer (2-3 sentences max)

Respond with JSON in this exact format:
{
  "cards": [
    {
      "question": "question on front of card",
      "answer": "answer on back of card"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            cards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  answer: { type: "string" }
                },
                required: ["question", "answer"]
              }
            }
          },
          required: ["cards"]
        }
      },
      contents: `Generate ${cardCount} flashcards for: ${topicTitle}`
    });

    let rawJson: string | undefined;
    
    if (typeof response.text === 'function') {
      rawJson = await response.text();
    } else if (typeof response.text === 'string') {
      rawJson = response.text;
    } else if (response.response?.text) {
      if (typeof response.response.text === 'function') {
        rawJson = await response.response.text();
      } else {
        rawJson = response.response.text;
      }
    } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
      rawJson = response.candidates[0].content.parts[0].text;
    }
    
    console.log('[Gemini] Raw flashcard JSON response:', rawJson);
    
    if (!rawJson) {
      console.error('[Gemini] Response object:', JSON.stringify(response, null, 2));
      throw new Error("Empty response from Gemini - unable to extract text");
    }

    const data = JSON.parse(rawJson);
    console.log('[Gemini] Parsed flashcard data:', data.cards?.length || 0, 'cards');
    return data.cards as FlashcardItem[];
  } catch (error) {
    console.error("Failed to generate flashcards:", error);
    throw new Error(`Failed to generate flashcards: ${error}`);
  }
}

export function calculateMasteryLevel(scorePercentage: number): {
  level: "excellent" | "good" | "needs_work";
  recommendation: string;
} {
  if (scorePercentage >= 80) {
    return {
      level: "excellent",
      recommendation: "You've mastered this topic! Ready for the next challenge."
    };
  } else if (scorePercentage >= 60) {
    return {
      level: "good",
      recommendation: "You're doing well! Let's reinforce with some flashcards and practice."
    };
  } else {
    return {
      level: "needs_work",
      recommendation: "Let's try a different learning approach to help you understand better."
    };
  }
}
