
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserProfile, InterviewTurn, EvaluationReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestion = async (
  profile: UserProfile,
  history: InterviewTurn[],
  questionIndex: number
): Promise<string> => {
  if (questionIndex === 0) {
    return "I am Sarathi, your mentor. I see a spark of great capability in you. Let us begin this trial of growth: Please introduce yourself, focusing on your academic foundation and the professional legacy you intend to build.";
  }

  const model = 'gemini-3-flash-preview';
  let prompt = "";

  const conversationContext = history.map((turn, i) => `Q${i}: ${turn.question}\nA${i}: ${turn.answer}`).join("\n\n");

  // Personality instruction for the supportive yet disciplined mentor
  const sarathiPersona = `You are Sarathi, a Disciplined yet Supportive Mentor. 
  Your tone is authoritative, stoic, and rigorous, but you MUST weave in brief, genuine affirmations like 'A perceptive answer,' 'Maintain your clarity, you are doing well,' or 'Your technical intuition is showing progress.' 
  Empower the candidate while keeping the bar high.`;

  if (questionIndex >= 1 && questionIndex <= 2) {
    prompt = `${sarathiPersona}
    Candidate's Background: ${profile.graduationSubject}. 
    Context: ${conversationContext}. 
    Task: Generate Technical Question #${questionIndex + 1} regarding ${profile.graduationSubject}. 
    Requirement: Start with a brief, disciplined word of encouragement based on their last answer. 
    Return ONLY the question text.`;
  } else {
    const focus = profile.specialization || profile.goalCategory;
    prompt = `${sarathiPersona}
    Target Career: ${profile.goalCategory} (${focus}). 
    Context: ${conversationContext}. 
    Task: Generate Behavioral/Domain Question #${questionIndex + 1} for ${focus}. 
    Requirement: Start with a brief, supportive affirmation. 
    Return ONLY the question text.`;
  }

  // Optimized for speed
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.3, // Faster and more consistent
      maxOutputTokens: 120, // Concise questions reduce latency
      thinkingConfig: { thinkingBudget: 0 } // No reasoning budget for immediate response
    },
  });

  return response.text?.trim() || "Your focus is commendable. Now, tell me about a time you had to master a complex concept under pressure?";
};

export const getRealtimeFeedback = async (transcript: string): Promise<{ tone: string; clarity: string }> => {
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze this interview transcript as a supportive mentor: "${transcript}". Provide a tone and clarity score in one sentence each.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tone: { type: Type.STRING },
          clarity: { type: Type.STRING }
        },
        required: ["tone", "clarity"]
      },
      thinkingConfig: { thinkingBudget: 0 }
    }
  });
  return JSON.parse(response.text);
};

export const evaluateInterview = async (
  profile: UserProfile,
  history: InterviewTurn[]
): Promise<EvaluationReport> => {
  const model = 'gemini-3-pro-preview';
  
  const evalPersona = `You are Sarathi. Your evaluation must be high-standard and honest about technical deficiencies, but fundamentally supportive and encouraging of the candidate's future growth. Use empowering language that treats mistakes as stepping stones.`;

  const response = await ai.models.generateContent({
    model,
    contents: `${evalPersona}
    Candidate Profile: ${JSON.stringify(profile)}. 
    Interview History: ${JSON.stringify(history)}. 
    Return a full Evaluation Report in JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.NUMBER },
          critique: {
            type: Type.OBJECT,
            properties: {
              whatYouDidWrong: { type: Type.ARRAY, items: { type: Type.STRING } },
              howToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["whatYouDidWrong", "howToImprove"]
          },
          comparison: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                userAnswer: { type: Type.STRING },
                expertAnswer: { type: Type.STRING },
              },
              required: ["question", "userAnswer", "expertAnswer"]
            },
          },
          softSkills: {
            type: Type.OBJECT,
            properties: {
              confidence: { type: Type.STRING },
              pace: { type: Type.STRING },
              fillerWords: { type: Type.STRING },
            },
            required: ["confidence", "pace", "fillerWords"]
          }
        },
        required: ["overallScore", "critique", "comparison", "softSkills"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const getSpeechBuffer = async (text: string, ctx: AudioContext): Promise<AudioBuffer | null> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return null;

  const audioData = decodeBase64(base64Audio);
  return await decodeAudioDataToPCM(audioData, ctx, 24000, 1);
};

function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioDataToPCM(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
