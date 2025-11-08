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
    const systemPrompt = `You are an expert educator creating quiz questions for students learning about "${topicTitle}". 
Create ${questionCount} multiple-choice questions that test their understanding.

The student just learned using ${learningMode === "visual" ? "interactive visual demonstrations" : "text-based explanations with examples"}.

Questions should:
- Test understanding of core concepts and principles
- Include application of knowledge to real scenarios
- Cover important facts, processes, or relationships relevant to the topic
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
    
    if (typeof response.text === 'string') {
      rawJson = response.text;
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
- Core concepts and principles
- Important facts and relationships
- Common misconceptions to avoid
- Quick reminders of essential information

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
    
    if (typeof response.text === 'string') {
      rawJson = response.text;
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

export async function generateVisualization(
  topicTitle: string
): Promise<{ code: string; language: "html"; instructions: string }> {
  try {
    const systemPrompt = `You are an expert at creating interactive educational visualizations.
Generate a complete, self-contained HTML file that visualizes or demonstrates "${topicTitle}" in an interactive way.

Requirements:
- Must be a single HTML file with embedded CSS and JavaScript
- Include interactive controls when appropriate (play, pause, step, speed control, or other relevant controls)
- Use animations or interactive elements to demonstrate the concept clearly
- Add explanatory text to show what's happening at each step
- Use clear colors and visual indicators
- Make it educational and engaging
- The code must be production-ready and executable
- No external dependencies - everything must be inline
- Use modern JavaScript (ES6+)
- Responsive design that works on all screen sizes
- Adapt the visualization style to the topic (e.g., diagrams, timelines, simulations, interactive demos)

Respond with JSON in this exact format:
{
  "code": "<!DOCTYPE html><html>...</html>",
  "language": "html",
  "instructions": "Brief instructions on how to interact with the visualization"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            code: { type: "string" },
            language: { type: "string" },
            instructions: { type: "string" }
          },
          required: ["code", "language", "instructions"]
        }
      },
      contents: `Create an interactive visualization for: ${topicTitle}`
    });

    let rawJson: string | undefined;
    
    if (typeof response.text === 'string') {
      rawJson = response.text;
    } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
      rawJson = response.candidates[0].content.parts[0].text;
    }
    
    console.log('[Gemini Visualization] Generated code for:', topicTitle);
    
    if (!rawJson) {
      console.error('[Gemini Visualization] Response object:', JSON.stringify(response, null, 2));
      throw new Error("Empty response from Gemini - unable to extract visualization code");
    }

    const data = JSON.parse(rawJson);
    console.log('[Gemini Visualization] Code length:', data.code?.length || 0, 'characters');
    return data as { code: string; language: "html"; instructions: string };
  } catch (error) {
    console.error("Failed to generate visualization:", error);
    throw new Error(`Failed to generate visualization: ${error}`);
  }
}

export async function chatWithAI(
  topicTitle: string,
  userMessage: string,
  chatHistory: Array<{ role: "user" | "assistant"; content: string }>,
  documentContext?: string
): Promise<string> {
  try {
    let systemPrompt = `You are an expert tutor helping students learn about "${topicTitle}".

Your role:
- Answer questions clearly and concisely
- Use examples and analogies to explain concepts
- Break down complex topics into simpler parts
- Encourage critical thinking with follow-up questions
- Provide relevant examples or demonstrations when helpful
- Keep responses focused and student-friendly
- Adapt your teaching style to the subject matter

Guidelines:
- Keep responses under 250 words
- Use bullet points for clarity when listing multiple items
- Include examples, diagrams, or code snippets in markdown format when appropriate
- Ask clarifying questions if the student's question is unclear`;

    if (documentContext) {
      systemPrompt += `

IMPORTANT: The student has uploaded a PDF document to learn from. Use the following document content to answer their questions accurately:

=== DOCUMENT CONTENT START ===
${documentContext.substring(0, 50000)}
=== DOCUMENT CONTENT END ===

When answering questions:
- Reference specific parts of the document when relevant
- Quote exact text from the document when helpful
- If a question cannot be answered from the document, say so clearly
- Combine your general knowledge with the document content for comprehensive answers`;
    }

    const conversationHistory = chatHistory.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    conversationHistory.push({
      role: "user",
      parts: [{ text: userMessage }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: conversationHistory
    });

    let responseText: string | undefined;
    
    if (typeof response.text === 'string') {
      responseText = response.text;
    } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
      responseText = response.candidates[0].content.parts[0].text;
    }
    
    console.log('[Gemini Chat] Response for:', topicTitle, '- Length:', responseText?.length || 0);
    
    if (!responseText) {
      console.error('[Gemini Chat] Response object:', JSON.stringify(response, null, 2));
      throw new Error("Empty response from Gemini chat");
    }

    return responseText;
  } catch (error) {
    console.error("Failed to chat with AI:", error);
    throw new Error(`Failed to get AI response: ${error}`);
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
