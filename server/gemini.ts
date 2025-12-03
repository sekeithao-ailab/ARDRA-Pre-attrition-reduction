// Gemini AI integration for reading comprehension scoring
// Reference: javascript_gemini_ai_integrations blueprint
// This uses Replit's AI Integrations service - no API key required, charges billed to credits

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

// Reading Comprehension scoring using LLM
export interface RCScoreResult {
  rcScoreRaw: number; // 0-4
  rcScore100: number; // 0-100
  rationale: string;
  modelSummary: string;
  microTips: string[];
  confidence: number;
}

export async function scoreReadingComprehension(
  passageText: string,
  studentSummary: string,
  comprehensionAnswers?: { questionId: string; question: string; answer: string; expectedAnswer?: string }[]
): Promise<RCScoreResult> {
  const prompt = `You are an expert reading comprehension assessor. Evaluate the student's understanding of the passage.

PASSAGE:
${passageText}

STUDENT'S SUMMARY:
${studentSummary}

${comprehensionAnswers ? `COMPREHENSION QUESTIONS AND ANSWERS:
${comprehensionAnswers.map((a, i) => `Q${i + 1}: ${a.question}\nStudent's Answer: ${a.answer}${a.expectedAnswer ? `\nExpected: ${a.expectedAnswer}` : ''}`).join('\n\n')}` : ''}

Score the student's reading comprehension on a 0-4 rubric:
- 4: Excellent - Demonstrates thorough understanding, captures main ideas and key details, uses evidence effectively
- 3: Proficient - Shows solid understanding, identifies main ideas with some supporting details
- 2: Developing - Partial understanding, misses some key points or includes inaccuracies
- 1: Beginning - Minimal understanding, major gaps or misinterpretations
- 0: No Evidence - Off-topic, irrelevant, or blank response

Provide your assessment in the following JSON format exactly.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rcScoreRaw: { type: Type.INTEGER, description: "Score from 0-4" },
            rationale: { type: Type.STRING, description: "Brief explanation of the score" },
            modelSummary: { type: Type.STRING, description: "What the passage was actually about" },
            microTips: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "2-3 actionable tips to improve reading comprehension"
            },
            confidence: { type: Type.NUMBER, description: "Confidence in this assessment from 0.0 to 1.0" }
          },
          required: ["rcScoreRaw", "rationale", "modelSummary", "microTips", "confidence"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    // Convert raw score (0-4) to 0-100 scale
    const rcScore100 = Math.round((result.rcScoreRaw / 4) * 100);
    
    return {
      rcScoreRaw: result.rcScoreRaw,
      rcScore100,
      rationale: result.rationale,
      modelSummary: result.modelSummary,
      microTips: result.microTips || [],
      confidence: result.confidence || 0.85,
    };
  } catch (error) {
    console.error("Error scoring reading comprehension:", error);
    // Return default scores on error
    return {
      rcScoreRaw: 2,
      rcScore100: 50,
      rationale: "Unable to fully assess - please review manually",
      modelSummary: "",
      microTips: ["Focus on identifying the main idea", "Practice summarizing key points"],
      confidence: 0.5,
    };
  }
}

// Generate cohort session agenda
export interface SessionAgenda {
  title: string;
  items: { time: string; activity: string; description: string }[];
  objectives: string[];
  materials: string[];
}

export async function generateSessionAgenda(
  cohortType: string,
  studentProfiles: { name: string; composite: number; weakestArea: string }[],
  durationMinutes: number = 30
): Promise<SessionAgenda> {
  const prompt = `Generate a focused micro-learning session agenda for a ${cohortType} cohort.

COHORT TYPE: ${cohortType}
DURATION: ${durationMinutes} minutes
STUDENT PROFILES:
${studentProfiles.map(s => `- ${s.name}: Composite ${s.composite}, needs help with ${s.weakestArea}`).join('\n')}

Create a practical, engaging session plan with specific activities and timing.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  activity: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["time", "activity", "description"]
              }
            },
            objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "items", "objectives", "materials"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as SessionAgenda;
  } catch (error) {
    console.error("Error generating agenda:", error);
    return {
      title: `${cohortType} Session`,
      items: [
        { time: "0-5 min", activity: "Welcome & Check-in", description: "Brief introductions and goals" },
        { time: "5-20 min", activity: "Skill Practice", description: "Focused practice on target skills" },
        { time: "20-25 min", activity: "Group Discussion", description: "Share strategies and questions" },
        { time: "25-30 min", activity: "Wrap-up", description: "Key takeaways and next steps" },
      ],
      objectives: ["Build foundational skills", "Practice in supportive environment"],
      materials: ["Practice passages", "Activity worksheet"],
    };
  }
}

// Generate personalized feedback
export async function generatePersonalizedFeedback(
  rcScore: number,
  flScore: number,
  dlScore: number,
  composite: number
): Promise<{ summary: string; strengths: string[]; areasToImprove: string[]; nextSteps: string[] }> {
  const prompt = `Generate personalized, encouraging feedback for a student with these scores:
- Reading Comprehension: ${rcScore}/100
- Fluency: ${flScore}/100  
- Digital Literacy: ${dlScore}/100
- Composite: ${composite}/100

Be supportive and specific. Focus on growth mindset.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "strengths", "areasToImprove", "nextSteps"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating feedback:", error);
    return {
      summary: "Thank you for completing the assessment. Your results help us customize your learning path.",
      strengths: ["Completed all sections"],
      areasToImprove: ["Continue practicing regularly"],
      nextSteps: ["Attend your assigned learning sessions"],
    };
  }
}
