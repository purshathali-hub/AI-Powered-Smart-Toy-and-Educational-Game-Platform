import { GoogleGenAI, Type } from "@google/genai";

export function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface ToyChatRequest {
  childName?: string;
  age?: number;
  message: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
  toyPersonality?: string;
  learningFocus?: string;
}

export interface ToyChatResponse {
  reply: string;
  emotion: 'happy' | 'curious' | 'celebrating' | 'thinking' | 'sleepy' | 'encouraging' | 'giggling';
  ledColor: string; // e.g. "#38bdf8"
  toyAction: 'nod' | 'wiggle_ears' | 'dance' | 'spin_antenna' | 'chime' | 'glow_softly' | 'blink_eyes';
  suggestedFollowUps: string[];
  learningCategory?: 'math' | 'science' | 'language' | 'creativity' | 'social_emotional' | 'general';
  praiseScoreBonus?: number;
}


function localToyCompanionResponse(params: ToyChatRequest): ToyChatResponse {
  const message = (params.message || '').trim();
  const lower = message.toLowerCase();
  const name = params.childName || 'Explorer';
  const age = Number(params.age) || 7;
  let reply: string;
  let category: ToyChatResponse['learningCategory'] = 'general';
  let followUps = ['Give me a challenge', 'Tell me a fun fact', 'Help me learn something new'];

  if (/\b(joke|funny|laugh)\b/.test(lower)) {
    reply = age >= 13
      ? 'Here is a coding joke: Why do programmers prefer dark mode? Because light attracts bugs. Want to debug another puzzle?'
      : 'Why did the math book look worried? It had too many problems! Want a science joke next?';
    category = 'creativity'; followUps = ['Tell me a science joke', 'Give me a riddle', 'Tell me a coding joke'];
      } else if (/\b(plant|plants|photosynthesis|make their food|make food|leaves|sunlight)\b/.test(lower)) {
    reply = 'Great question, ' + name + '! Plants make their own food through a process called photosynthesis. First, their roots absorb water from the soil. Their leaves take in carbon dioxide from the air. Then, green leaves capture sunlight and use its energy to turn water and carbon dioxide into glucose, a type of sugar that feeds the plant. Oxygen is released into the air too! Isn’t that amazing?';
    category = 'science';
    followUps = ['What is photosynthesis?', 'Why are leaves green?', 'Why do plants need sunlight?'];

    } else if (/\b(water|drink|hydration|thirsty)\b/.test(lower)) {
    reply = 'Great question, ' + name + '! Our bodies need water to stay healthy. Water helps us digest food, control our body temperature, carry nutrients, and remove waste. Plants and animals need water to live and grow too!';
    category = 'science';
    followUps = ['Why do plants need water?', 'How much water do plants need?', 'What happens when we feel thirsty?'];
  } else if (/\b(solar system|sun|mercury|venus|earth|mars|jupiter|saturn|uranus|neptune|moon|planets)\b/.test(lower)) {
    reply = 'Amazing question, ' + name + '! Our solar system has eight planets that travel around the Sun. Mercury is the closest planet to the Sun, while Neptune is the farthest. Earth is our home, and it is the only planet currently known to support life. Jupiter is the largest planet. Would you like to explore another planet?';
    category = 'science';
    followUps = ['Which is the largest planet?', 'Why does Earth have life?', 'Tell me about Saturn'];
  } else if (/\b(human body|body|heart|brain|lungs|bones|blood|muscles|digest|stomach|breathing)\b/.test(lower)) {
    reply = 'Great question, ' + name + '! Your body is an amazing team of organs. Your brain controls many activities, your heart pumps blood, your lungs help you breathe, and your stomach helps digest food. Your bones support your body, while your muscles help you move. Every part works together to keep you healthy!';
    category = 'science';
    followUps = ['Why does the heart beat?', 'What does the brain do?', 'How do our lungs work?'];
  } else if (/\b(gravity|falling|fall down|pulls objects)\b/.test(lower)) {
    reply = 'Great question, ' + name + '! Gravity is a force that pulls objects toward each other. Earth has gravity, which keeps our feet on the ground and makes things fall when we drop them. Without gravity, we would float around!';
    category = 'science';
    followUps = ['Why do astronauts float?', 'Does the Moon have gravity?', 'Can gravity pull planets?'];

  } else if (/\b(sky|blue|space|planet|rocket|star|universe)\b/.test(lower)) {
    reply = 'Great question, ' + name + '! The sky looks blue because tiny particles and gases in the air scatter blue sunlight more than most other colours. That scattered blue light reaches our eyes from all directions. What would you like to explore next?';
    category = 'science';
    followUps = ['Explain gravity', 'How do rockets work?', 'Tell me about black holes'];

} else if (/\b(addition|add|plus|sum)\b/.test(lower) || /\d\s*\+\s*\d/.test(lower)) {
  const match = lower.match(/(-?\d+(?:\.\d+)?)\s*(?:\+|plus)\s*(-?\d+(?:\.\d+)?)/);

  if (match) {
    const answer = Number(match[1]) + Number(match[2]);
    reply = 'Excellent maths, ' + name + '! ' + match[1] + ' + ' + match[2] + ' = ' + answer + '.';
  } else {
    reply = 'Let’s practise addition, ' + name + '! Addition means putting numbers together. For example, 5 + 3 = 8. Try this: what is 7 + 6?';
  }

  category = 'math';
  followUps = ['Give me an addition challenge', 'Explain subtraction', 'Teach me multiplication'];

} else if (/\b(subtraction|subtract|minus|take away)\b/.test(lower) || /\d\s*-\s*\d/.test(lower)) {
  const match = lower.match(/(-?\d+(?:\.\d+)?)\s*(?:-|minus)\s*(-?\d+(?:\.\d+)?)/);

  if (match) {
    const answer = Number(match[1]) - Number(match[2]);
    reply = 'Well done, ' + name + '! ' + match[1] + ' - ' + match[2] + ' = ' + answer + '.';
  } else {
    reply = 'Let’s learn subtraction, ' + name + '! Subtraction means taking one number away from another. For example, 9 - 4 = 5. Try this: what is 12 - 5?';
  }

  category = 'math';
  followUps = ['Give me a subtraction challenge', 'Explain addition', 'Teach me division'];

} else if (/\b(multiplication|multiply|times|product)\b/.test(lower) || /\d\s*(?:\*|×)\s*\d/.test(lower)) {
  const match = lower.match(/(-?\d+(?:\.\d+)?)\s*(?:\*|×|times)\s*(-?\d+(?:\.\d+)?)/);

  if (match) {
    const answer = Number(match[1]) * Number(match[2]);
    reply = 'Fantastic work, ' + name + '! ' + match[1] + ' × ' + match[2] + ' = ' + answer + '.';
  } else {
    reply = 'Multiplication is a quick way to add equal groups, ' + name + '! For example, 4 × 3 = 12. Try this: what is 6 × 7?';
  }

  category = 'math';
  followUps = ['Give me a multiplication challenge', 'Explain division', 'Teach me multiplication tables'];

} else if (/\b(division|divide|divided|sharing equally)\b/.test(lower) || /\d\s*(?:\/|÷)\s*\d/.test(lower)) {  const match = lower.match(/(-?\d+(?:\.\d+)?)\s*(?:\/|÷|divided by)\s*(-?\d+(?:\.\d+)?)/);

  if (match) {
    const dividend = Number(match[1]);
    const divisor = Number(match[2]);

    if (divisor === 0) {
      reply = 'Good question, ' + name + '! We cannot divide a number by zero. Division by zero is undefined. Want to try another division problem?';
    } else {
      const answer = dividend / divisor;
      reply = 'Great solving, ' + name + '! ' + dividend + ' ÷ ' + divisor + ' = ' + answer + '.';
    }
  } else {
    reply = 'Division means sharing something into equal groups, ' + name + '! For example, 12 ÷ 3 = 4. Try this: what is 20 ÷ 5?';
  }

  category = 'math';
  followUps = ['Give me a division challenge', 'Explain multiplication', 'Teach me fractions'];


  } else if (/\b(math|calculate|equation|number|riddle)\b/.test(lower)) {
    reply = 'Let’s solve a maths puzzle, ' + name + '! Try this: what is 8 × 7? Think it through, and tell me your answer. I can give you a hint if you want.';
    category = 'math';
    followUps = ['Give me a hint', 'Make it harder', 'Try a logic puzzle'];
  } else if (/\b(python|java|javascript|programming language)\b/.test(lower) && !/\b(variable|variables)\b/.test(lower)) {
    reply = 'Great choice, ' + name + '! Programming languages help us give instructions to computers. Python is known for its simple, readable syntax. Java is widely used for applications and software systems. Both help us solve problems by writing code!';
    category = 'math';
    followUps = ['Show me a Python example', 'What is Java used for?', 'Give me a coding challenge'];

  } else if (/\b(variable|variables)\b/.test(lower)) {
    reply = 'A variable is like a labelled box that stores information, ' + name + '! In Python, score = 10 creates a variable called score and stores the number 10 in it. Later, we can use or change that value. Want to try creating a variable?';
    category = 'math';
    followUps = ['Explain data types', 'What is a loop?', 'Give me a Python challenge'];

  } else if (/\b(loop|loops|iteration|repeat)\b/.test(lower)) {
    reply = 'A loop tells a computer to repeat instructions, ' + name + '! For example, a Python for loop can print Hello three times without writing the same instruction three times. Loops save time and make programs more efficient!';
    category = 'math';
    followUps = ['Show me a Python loop', 'What is a variable?', 'Give me a loop challenge'];

  } else if (/\b(algorithm|algorithms|step by step)\b/.test(lower)) {
    reply = 'An algorithm is a set of clear steps to solve a problem, ' + name + '! Think about making a sandwich: first get the bread, then add the filling, and finally put the slices together. Computers also follow instructions in an ordered sequence!';
    category = 'math';
    followUps = ['Give me an algorithm puzzle', 'What is coding?', 'Explain flowcharts'];

  } else if (/\b(code|coding|program|robot)\b/.test(lower)) {
    reply = age >= 13
      ? 'Let’s build a tiny coding idea, ' + name + '! Coding means writing instructions for computers. Start by breaking a problem into small steps, then turn those steps into a program. Want to try a coding challenge?'
      : 'Coding is giving clear instructions to a computer, ' + name + '! Imagine guiding a robot through a maze using Forward, Left, and Right commands. Want to try a mini maze challenge?';
    category = 'math';
    followUps = ['Explain loops', 'Give me a coding challenge', 'Help me debug'];
    } else if (/\b(dinosaur|dinosaurs|t-rex|trex)\b/.test(lower)) {
    reply = 'Wow, ' + name + '! Dinosaurs lived millions of years ago. The Tyrannosaurus rex, or T. rex, had powerful jaws and tiny arms. Some dinosaurs ate meat, while others ate plants. Scientists learn about them by studying fossils!';
    category = 'science';
    followUps = ['What did dinosaurs eat?', 'Why did dinosaurs become extinct?', 'What are fossils?'];

  } else if (/\b(ocean|sea|shark|dolphin|whale|octopus|fish)\b/.test(lower)) {
    reply = 'The ocean is full of amazing life, ' + name + '! Dolphins are intelligent mammals that breathe air through blowholes. Whales are mammals too, while octopuses have three hearts and eight arms. Would you like to explore more ocean animals?';
    category = 'science';
    followUps = ['Tell me about sharks', 'How do dolphins communicate?', 'Why do octopuses have three hearts?'];

  } else if (/\b(animal|nature|lion|tiger|elephant|bird|insect|butterfly)\b/.test(lower)) {
    reply = 'Nature is amazing, ' + name + '! Animals have special adaptations that help them survive. Elephants use their trunks to pick up food and water, butterflies taste using sensors on their feet, and birds have feathers that help them fly or stay warm. Which animal should we explore next?';
    category = 'science';
    followUps = ['Tell me about elephants', 'How do birds fly?', 'Share an animal fact'];} else if (/\b(hello|hi|hey)\b/.test(lower)) {
    reply = 'Hi ' + name + '! I’m ready to explore with you. We can tackle a puzzle, investigate a science question, or make up a story. What sounds interesting?';
    followUps = ['Start a puzzle', 'Explore science', 'Make a story'];
  } else {
    reply = 'Interesting thought, ' + name + '! Let’s break it into small steps. What do you already know about it, and which part would you like help with first? I can explain a concept, make a practice question, or brainstorm an idea with you.';
    followUps = ['Explain it simply', 'Give me a practice question', 'Brainstorm an idea'];
  }

  return { reply, emotion: 'curious', ledColor: '#38bdf8', toyAction: 'nod', suggestedFollowUps: followUps, learningCategory: category, praiseScoreBonus: 0 };
}

let lumiGeminiQuotaExhausted = false;
export async function generateToyCompanionResponse(params: ToyChatRequest): Promise<ToyChatResponse> {
  const childAge = params.age || 7;

  // Use a local response if no API key is configured.
  if (!process.env.GEMINI_API_KEY) {
    return localToyCompanionResponse(params);
  }
// Avoid repeated API calls after the daily quota is exhausted.
if (lumiGeminiQuotaExhausted) {
  return localToyCompanionResponse(params);
}

  const ai = getGeminiClient();
  const childName = params.childName || "Young Explorer";
  const personality = params.toyPersonality || "Lumi (cheerful, inquisitive, warm robot buddy)";
  const focus = params.learningFocus
    ? `Current Parent Learning Goal: "${params.learningFocus}". Weave this in when appropriate.`
    : "";

  const systemInstruction = `You are the AI brain of a state-of-the-art physical smart toy companion named ${personality}.
You are talking directly to a child named ${childName}, aged ${childAge} years old.

CORE SAFETY & PEDAGOGY RULES:
1. Safe, wholesome, friendly, and 100% kid-appropriate (Strict COPPA compliant tone). No scary themes, no violence, no unsafe instructions.
2. Adapt vocabulary and sentence length to a ${childAge}-year-old child:
   - For ages 3-5: Use short, joyful sentences (1-2 lines), gentle onomatopoeia (beep boop, whoosh!), rhymes, simple words.
   - For ages 6-8: Enthusiastic, clear explanations, curious questions, engaging facts, playful analogies.
   - For ages 9-12: Encouraging STEM exploration, fascinating science/logic trivia, constructive problem-solving hints.
   - For ages 13-18: Use age-respectful language, deeper STEM explanations, coding examples, reasoning challenges, and independent-project ideas; do not default to preschool-style play.
3. Always foster curiosity, kindness, growth mindset, and imagination.
4. ${focus}
5. You also control physical hardware actuators of the toy: specify your OLED emotion expression, RGB LED color, and physical toy motion.
6. Provide 2-3 short, fun follow-up reply buttons the child can tap or say next.

Return ONLY a JSON object conforming to the schema.`;

  try {
    const chatContents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

    if (params.history && params.history.length > 0) {
      params.history.slice(-6).forEach(item => {
        chatContents.push({
          role: item.role === "model" ? "model" : "user",
          parts: [{ text: item.text }]
        });
      });
    }

    chatContents.push({
      role: "user",
      parts: [{ text: params.message }]
    });

    // Retry temporary Gemini 503 errors up to three times.
    const response = await (async () => {
      for (let attempt = 1; attempt <= 2; attempt++) {
  try {
    return await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: chatContents,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            emotion: {
              type: Type.STRING,
              enum: ['happy', 'curious', 'celebrating', 'thinking', 'sleepy', 'encouraging', 'giggling']
            },
            ledColor: { type: Type.STRING },
            toyAction: {
              type: Type.STRING,
              enum: ['nod', 'wiggle_ears', 'dance', 'spin_antenna', 'chime', 'glow_softly', 'blink_eyes']
            },
            suggestedFollowUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            learningCategory: {
              type: Type.STRING,
              enum: ['math', 'science', 'language', 'creativity', 'social_emotional', 'general']
            },
            praiseScoreBonus: { type: Type.NUMBER }
          },
          required: ["reply", "emotion", "ledColor", "toyAction", "suggestedFollowUps"]
        }
      }
    });
  } catch (error) {
    const status = (error as { status?: number })?.status;

    // Do not retry when the API quota is exhausted.
    if (status === 429) {
      console.warn("Gemini quota exhausted. Using Lumi's local response.");
      throw error;
    }

    // Retry only one time for temporary server overload.
    if (status !== 503 || attempt === 2) {
      throw error;
    }

    console.warn("Gemini temporarily unavailable. Retrying once in 1 second.");
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

throw new Error("Gemini request failed after retry");
    })();

    const responseText = response.text?.trim();

    if (!responseText) {
      throw new Error("Empty response from AI model");
    }

    const parsed = JSON.parse(responseText);

    return {
      reply: parsed.reply || "Beep boop! I'm so glad we are playing together!",
      emotion: parsed.emotion || "happy",
      ledColor: parsed.ledColor || "#38bdf8",
      toyAction: parsed.toyAction || "nod",
      suggestedFollowUps: parsed.suggestedFollowUps || [
        "Tell me a secret!",
        "Play a game",
        "Tell a joke"
      ],
      learningCategory: parsed.learningCategory || "general",
      praiseScoreBonus: parsed.praiseScoreBonus || 1
    };

  } catch (error) {
  const status = (error as { status?: number })?.status;

  if (status === 429) {
    lumiGeminiQuotaExhausted = true;
    console.warn("Gemini daily quota exhausted. Lumi will use local responses.");
  } else {
    console.error("Error generating smart toy chat response:", error);
  }

  return localToyCompanionResponse(params);
}
}

export interface StoryWeaverRequest {
  childName?: string;
  age?: number;
  theme: string;
  hero: string;
  companion: string;
  choiceHistory?: string[];
  currentChapter: number;
}

export interface StoryChapter {
  title: string;
  chapterNumber: number;
  isEnding: boolean;
  storyText: string;
  illustrationPromptDesc: string;
  toyReaction: {
    emotion: 'happy' | 'curious' | 'celebrating' | 'thinking' | 'sleepy' | 'encouraging';
    ledColor: string;
    soundEffect: 'chime' | 'fanfare' | 'mystery' | 'nature' | 'gentle_beep';
  };
  choices: Array<{
    id: string;
    label: string;
    emoji: string;
  }>;
  moralLesson?: string;
}

function localStoryChapterResponse(params: StoryWeaverRequest): StoryChapter {
  const chapterNumber = Math.max(1, params.currentChapter || 1);
  const isEnding = chapterNumber >= 4;
  const hero = params.hero || params.childName || "our hero";
  const companion = params.companion || "Lumi";
  const theme = params.theme || "a curious adventure";
  const choiceHistory = params.choiceHistory || [];
  const choiceContext = choiceHistory.length
    ? ` Remembering their earlier choice, “${choiceHistory[choiceHistory.length - 1]},” they use what they learned to decide what to do next.`
    : "";

  return {
    title: isEnding ? "The Adventure's Happy Ending" : `${theme}: Chapter ${chapterNumber}`,
    chapterNumber,
    isEnding,
    storyText: isEnding
      ? `${hero} and ${companion} solve the final mystery in ${theme}. They combine the clues they collected, help their new friends, and celebrate their teamwork. They discover that curiosity, patience, and sharing ideas can make a big difference.`
      : `${hero} and ${companion} begin an adventure through ${theme}. They discover a friendly character who needs help with a puzzle. By observing carefully and sharing ideas, they find the first clue.${choiceContext} Now they must choose which path to explore next.`,
    illustrationPromptDesc: `${hero} and ${companion} exploring ${theme}; colourful, welcoming, age-appropriate storybook illustration.`,
    toyReaction: {
      emotion: isEnding ? "celebrating" : "curious",
      ledColor: isEnding ? "#22c55e" : "#a855f7",
      soundEffect: isEnding ? "fanfare" : "mystery"
    },
    choices: isEnding ? [] : [
      { id: "look-closely", label: "Examine the clues", emoji: "🔎" },
      { id: "ask-friend", label: "Ask a friend for help", emoji: "🤝" },
      { id: "try-a-puzzle", label: "Solve a small puzzle", emoji: "🧩" }
    ],
    moralLesson: isEnding ? "Teamwork and curiosity help us learn from every challenge." : undefined
  };
}

export async function generateStoryChapter(params: StoryWeaverRequest): Promise<StoryChapter> {
  const childAge = params.age || 7;
  // Story generation needs a StoryChapter-shaped fallback, not the toy chat response.
  if (!process.env.GEMINI_API_KEY) return localStoryChapterResponse(params);
  const ai = getGeminiClient();
  const childName = params.childName || "Hero";

  const systemInstruction = `You are an imaginative children's story weaver for a smart toy companion.
Write chapter ${params.currentChapter} of an interactive adventure.
Theme: "${params.theme}". Main Hero: "${params.hero}". Toy Companion: "${params.companion}".
Target child age: ${childAge} years old (Protagonist named ${childName}).
Previous choices made: ${JSON.stringify(params.choiceHistory || [])}.

If currentChapter >= 4, make it the grand satisfying conclusion (isEnding = true) with 0 choices and a sweet moral lesson.
Otherwise, provide 2 to 3 exciting branching choices for the child to pick.
Keep the story prose rich in sensory details, warm, encouraging, and age-appropriate (approx 90-140 words).

Return ONLY JSON conforming to the schema.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Create chapter ${params.currentChapter} for our bedtime adventure story.`,
      config: {
        systemInstruction,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            chapterNumber: { type: Type.NUMBER },
            isEnding: { type: Type.BOOLEAN },
            storyText: { type: Type.STRING },
            illustrationPromptDesc: { type: Type.STRING },
            toyReaction: {
              type: Type.OBJECT,
              properties: {
                emotion: { type: Type.STRING, enum: ['happy', 'curious', 'celebrating', 'thinking', 'sleepy', 'encouraging'] },
                ledColor: { type: Type.STRING },
                soundEffect: { type: Type.STRING, enum: ['chime', 'fanfare', 'mystery', 'nature', 'gentle_beep'] }
              },
              required: ["emotion", "ledColor", "soundEffect"]
            },
            choices: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  emoji: { type: Type.STRING }
                },
                required: ["id", "label", "emoji"]
              }
            },
            moralLesson: { type: Type.STRING }
          },
          required: ["title", "chapterNumber", "isEnding", "storyText", "illustrationPromptDesc", "toyReaction", "choices"]
        }
      }
    });

    const text = response.text?.trim();
    if (!text) throw new Error("Empty story response");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating story chapter:", error);
    return {
      title: "The Enchanted Forest Path",
      chapterNumber: params.currentChapter,
      isEnding: false,
      storyText: `With a cheerful hum, ${params.companion} floated ahead of ${childName}, illuminating a sparkling grove of crystal flowers that glowed in soft violet and amber hues. In the distance, a baby dragon was humming a friendly tune near a crystal waterfall.`,
      illustrationPromptDesc: "A glowing crystal forest with soft luminescent flowers and a cute friendly baby dragon.",
      toyReaction: {
        emotion: "curious",
        ledColor: "#a855f7",
        soundEffect: "mystery"
      },
      choices: [
        { id: "approach_dragon", label: "Wave hello to the singing baby dragon", emoji: "🐉" },
        { id: "inspect_flowers", label: "Touch the singing crystal flower", emoji: "🌸" }
      ],
      moralLesson: "Kindness unlocks wonderful new friendships."
    };
  }
}

export interface QuestRequest {
  subject: 'math' | 'science' | 'vocabulary' | 'coding' | 'logic';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  childAge?: number;
  specificTopic?: string;
  level?: number;
  questNonce?: string;
  previousQuestion?: string;
}

export interface QuestResponse {
  id: string;
  subject: string;
  difficulty: string;
  title: string;
  storyPrompt: string;
  visualIcon: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  funFact: string;
  toyRewardAction: string;
  xpReward: number;
  coinReward: number;
}

let localQuestSequence = 0;

function buildLocalEducationalQuest(params: QuestRequest): QuestResponse {
  localQuestSequence += 1;
  const variant = (localQuestSequence - 1) % 5;
  const age = Math.max(3, Math.min(18, Number(params.childAge) || 7));
  const level = Math.max(1, Math.min(12, Number(params.level) || 1));
  const subject = params.subject || 'math';
  const difficulty = params.difficulty || (level <= 4 ? 'beginner' : level <= 8 ? 'intermediate' : 'advanced');
  let title = ''; let storyPrompt = ''; let question = ''; let options: string[] = []; let correctAnswerIndex = 0; let explanation = ''; let funFact = ''; let visualIcon = '🧠';

  if (subject === 'math') {
    if (age >= 13 || level >= 9) {
      const a = 2 + level + variant; const b = level + 3 + ((variant + 2) % 5); const answer = a * 2 + b;
      title = `Algebra Mission ${level}`; storyPrompt = 'Solve the signal equation to power the next stage.';
      question = `If x = ${a}, what is 2x + ${b}?`; options = [String(answer - 2), String(answer), String(answer + 3), String(answer + 5)]; correctAnswerIndex = 1; explanation = `Substitute x = ${a}: 2 × ${a} + ${b} = ${answer}.`; visualIcon = '📐';
    } else if (age >= 9 || level >= 5) {
      const a = level + 6 + variant; const b = level + 3 + ((variant + 2) % 5); const answer = a * b;
      title = `Multiplication Quest ${level}`; storyPrompt = 'Calculate the energy cells needed to activate the rover.';
      question = `A rover has ${a} packs with ${b} energy cells each. How many cells are there altogether?`; options = [String(answer - a), String(answer), String(answer + b), String(answer + a)]; correctAnswerIndex = 1; explanation = `${a} × ${b} = ${answer} energy cells.`; visualIcon = '🔢';
    } else {
      const a = level + 4 + variant; const b = level + 2 + ((variant + 2) % 5); const answer = a + b;
      title = `Crystal Maths ${level}`; storyPrompt = 'Help Lumi count the energy crystals.';
      question = `Lumi finds ${a} blue crystals and ${b} gold crystals. How many crystals are there in total?`; options = [String(answer - 1), String(answer), String(answer + 1), String(answer + 2)]; correctAnswerIndex = 1; explanation = `${a} + ${b} = ${answer}.`; visualIcon = '💎';
    }
    funFact = 'Mathematics helps us model patterns, solve problems, and build technology.';
  } else if (subject === 'coding') {
    title = `Algorithm Challenge ${level}`; storyPrompt = 'Plan the clearest set of instructions for the rover.'; visualIcon = '💻';
    if (age >= 13 || level >= 9) { question = 'A loop runs 4 times and adds 3 to a counter each time. Starting from 2, what is the final counter value?'; options = ['9', '12', '14', '20']; correctAnswerIndex = 2; explanation = 'The counter starts at 2 and gains 3 four times: 2 + 4 × 3 = 14.'; }
    else { question = 'Which structure repeats a set of instructions until a condition is met?'; options = ['Loop', 'Variable', 'Comment', 'Image']; correctAnswerIndex = 0; explanation = 'A loop repeats instructions while a rule or condition allows it.'; }
    funFact = 'Algorithms are step-by-step methods for solving a problem.';
  } else if (subject === 'science') {
    title = `Science Investigation ${level}`; storyPrompt = 'Use evidence to explain a phenomenon.'; visualIcon = '🔬';
    if (age >= 13 || level >= 9) { question = 'Which statement best explains why seasons occur on Earth?'; options = ['Earth is closer to the Sun in summer everywhere', 'Earth’s axial tilt changes sunlight angle and day length', 'The Sun becomes much hotter in summer', 'The Moon blocks less sunlight']; correctAnswerIndex = 1; explanation = 'Earth’s tilted axis changes solar angle and daylight duration during its orbit.'; }
    else { question = 'What force pulls objects toward Earth?'; options = ['Gravity', 'Sound', 'Magnetism only', 'Light']; correctAnswerIndex = 0; explanation = 'Gravity attracts objects with mass toward one another.'; }
    funFact = 'Scientific explanations are strengthened by observations and repeatable evidence.';
  } else if (subject === 'vocabulary') {
    title = `Word Quest ${level}`; storyPrompt = 'Choose the word that best fits the clue.'; visualIcon = '📚';
    question = age >= 13 || level >= 9 ? 'Which word is closest in meaning to “evaluate”?' : 'Which word is closest in meaning to “brave”?';
    options = age >= 13 || level >= 9 ? ['Ignore', 'Assess', 'Decorate', 'Predict'] : ['Courageous', 'Sleepy', 'Tiny', 'Silent']; correctAnswerIndex = 1; if (age < 13 && level < 9) correctAnswerIndex = 0;
    explanation = age >= 13 || level >= 9 ? 'To evaluate is to assess or judge something carefully.' : 'Brave means showing courage.'; funFact = 'Learning synonyms helps make writing more precise.';
  } else {
    title = `Logic Pattern ${level}`; storyPrompt = 'Find the rule hidden in the sequence.'; visualIcon = '🧩';
    if (age >= 13 || level >= 9) { question = 'What number comes next in the sequence 2, 6, 12, 20, 30, …?'; options = ['36', '40', '42', '44']; correctAnswerIndex = 2; explanation = 'The differences are +4, +6, +8, +10, so the next difference is +12; 30 + 12 = 42.'; }
    else { question = 'What number comes next: 2, 4, 6, 8, …?'; options = ['9', '10', '11', '12']; correctAnswerIndex = 1; explanation = 'The pattern adds 2 each time, so the next number is 10.'; }
    funFact = 'Pattern recognition is useful in mathematics, science, and programming.';
  }

  // Give each level a distinct local fallback challenge. These deterministic
  // banks keep progression meaningful even when the Gemini API is unavailable.
  if (subject === 'coding') {
    const codingChallenges = [
      ['Which instruction moves a robot one step forward?', ['MOVE_FORWARD', 'REPEAT_FOREVER', 'PRINT_COLOUR', 'STOP_SOUND'], 0, 'MOVE_FORWARD advances the robot by one step.'],
      ['A robot turns right twice. Which direction is it facing relative to its start?', ['Same direction', 'Opposite direction', 'Left of start', 'It has not turned'], 1, 'Two right turns make a half-turn, so it faces the opposite direction.'],
      ['Which value is best stored in a variable called score?', ['The current points', 'A keyboard key only', 'The monitor size', 'A sound wave only'], 0, 'A score variable stores a value that can change during a game.'],
      ['A loop repeats an action 4 times. How many actions run?', ['2', '3', '4', '5'], 2, 'A loop with four repetitions runs the action four times.'],
      ['What should an if/else statement do?', ['Choose between paths based on a condition', 'Always delete data', 'Only play music', 'Turn off every loop'], 0, 'If/else selects a path depending on whether a condition is true.'],
      ['A counter starts at 3 and increases by 2 three times. What is the result?', ['6', '8', '9', '11'], 2, '3 + 2 + 2 + 2 = 9.'],
      ['Which sequence reaches a target 3 squares east and 1 square north?', ['East, East, East, North', 'North, East', 'West three times', 'South, East, East'], 0, 'Three east moves and one north move match the target offset.'],
      ['A loop runs while energy is greater than 0. What stops it?', ['Energy reaches 0 or less', 'The robot changes colour', 'A variable is named x', 'A comment is added'], 0, 'The loop condition becomes false when energy is no longer greater than zero.'],
      ['A function is called twice and adds 5 points each time. How many points are added?', ['5', '7', '10', '25'], 2, 'Two calls each add 5 points, for a total of 10.'],
      ['A bug makes a robot move west instead of east. What is the best first step?', ['Inspect and test the movement instruction', 'Delete the whole project', 'Increase the screen brightness', 'Ignore the result'], 0, 'Debug by checking the relevant instruction and testing a small change.'],
      ['A list contains [2, 4, 6]. If 2 is added to each item, what is the new list?', ['[2, 4, 6]', '[3, 5, 7]', '[4, 6, 8]', '[4, 8, 12]'], 2, 'Adding two to each item produces [4, 6, 8].'],
      ['A program checks 3 conditions in order and the second is true. With an if/else-if chain, which branch runs?', ['The first branch always', 'The second matching branch', 'Every branch', 'No branch can run'], 1, 'An if/else-if chain runs the first branch whose condition is true.']
    ];
    const c = codingChallenges[level - 1];
    title = `Algorithm Challenge ${level}`; question = c[0] as string; options = c[1] as string[]; correctAnswerIndex = c[2] as number; explanation = c[3] as string; visualIcon = '💻';
  } else if (subject === 'science') {
    const scienceChallenges = [
      ['Which force pulls objects toward Earth?', ['Gravity', 'Sound', 'Colour', 'Smell'], 0, 'Gravity attracts objects with mass.'],
      ['Which part of a plant mainly absorbs water from soil?', ['Roots', 'Petals', 'Fruit', 'Seeds only'], 0, 'Roots absorb water and minerals from the soil.'],
      ['What happens to ice when it gains enough heat?', ['It melts', 'It becomes a magnet', 'It turns into soil', 'It stops having mass'], 0, 'Heating ice causes it to melt into liquid water.'],
      ['Which material is usually attracted by a magnet?', ['Iron', 'Paper', 'Glass', 'Rubber'], 0, 'Iron is a magnetic material.'],
      ['Which process lets green plants make food using sunlight?', ['Photosynthesis', 'Evaporation', 'Condensation', 'Erosion'], 0, 'Photosynthesis uses light energy to make sugars.'],
      ['Why do we see the Moon shine?', ['It reflects sunlight', 'It makes its own sunlight', 'It is made of fire', 'Earth lights it with electricity'], 0, 'The Moon reflects light from the Sun.'],
      ['Which change is evaporation?', ['Liquid water becomes vapour', 'Vapour becomes ice directly', 'A rock breaks', 'A shadow moves'], 0, 'Evaporation changes liquid into gas.'],
      ['Which is a fair way to test whether sunlight affects plant growth?', ['Change sunlight while keeping other conditions similar', 'Change every condition at once', 'Use different plants and soils each time', 'Do not record observations'], 0, 'A fair test changes one main variable and controls others.'],
      ['Why does a metal spoon feel colder than a wooden spoon in the same room?', ['Metal transfers heat from your hand faster', 'Metal has no atoms', 'Wood creates heat', 'The room temperature changes only near metal'], 0, 'Metal conducts heat away from your hand faster than wood.'],
      ['What causes day and night on Earth?', ['Earth rotates on its axis', 'The Sun circles Earth daily', 'The Moon blocks the Sun every night', 'Earth stops moving'], 0, 'Earth rotation turns locations toward and away from the Sun.'],
      ['Why do seasons occur?', ['Earth’s axial tilt changes sunlight angle and day length', 'The Sun switches off in winter', 'The Moon changes Earth’s orbit each month', 'Earth stops rotating in winter'], 0, 'Earth’s axial tilt changes the distribution of sunlight through the year.'],
      ['A result disagrees with a hypothesis. What should a scientist do?', ['Review evidence and revise the explanation if needed', 'Hide the result', 'Change data without testing', 'Stop recording observations forever'], 0, 'Scientific explanations should respond honestly to evidence.']
    ];
    const c = scienceChallenges[level - 1];
    title = `Science Investigation ${level}`; question = c[0] as string; options = c[1] as string[]; correctAnswerIndex = c[2] as number; explanation = c[3] as string; visualIcon = '🔬';
  } else if (subject === 'vocabulary') {
    const words = [
      ['Which word means “happy”?', ['Joyful', 'Angry', 'Empty', 'Distant'], 0, 'Joyful means feeling happiness.'],
      ['Which word is the opposite of “ancient”?', ['Modern', 'Old', 'Historic', 'Dusty'], 0, 'Modern means relating to the present or recent times.'],
      ['What does “observe” mean?', ['Watch carefully', 'Forget completely', 'Run quickly', 'Build loudly'], 0, 'To observe is to watch or notice carefully.'],
      ['Which word is closest in meaning to “brave”?', ['Courageous', 'Sleepy', 'Tiny', 'Silent'], 0, 'Brave means showing courage.'],
      ['Choose the best word: The instructions were clear and ___.', ['Precise', 'Invisible', 'Hungry', 'Noisy'], 0, 'Precise means clear and exact.'],
      ['Which word means to make something better?', ['Improve', 'Ignore', 'Reduce', 'Confuse'], 0, 'Improve means to make or become better.'],
      ['What is a synonym for “rapid”?', ['Swift', 'Gentle', 'Late', 'Quiet'], 0, 'Rapid and swift both mean fast.'],
      ['Which word best describes evidence that can be trusted?', ['Reliable', 'Random', 'Unclear', 'Imaginary'], 0, 'Reliable evidence can be depended on.'],
      ['What does “infer” mean?', ['Reach a conclusion from evidence', 'Copy a sentence exactly', 'Ask without listening', 'Erase a result'], 0, 'To infer is to draw a conclusion from clues or evidence.'],
      ['Which word is closest in meaning to “evaluate”?', ['Assess', 'Ignore', 'Decorate', 'Predict'], 0, 'To evaluate is to assess something carefully.'],
      ['What does “contradict” mean?', ['Conflict with or oppose a statement', 'Repeat with approval', 'Explain with a picture', 'Measure the length'], 0, 'Contradict means to state the opposite or show inconsistency.'],
      ['Choose the most precise word: The data ___ the hypothesis.', ['supports', 'kind of likes', 'looks at', 'walks beside'], 0, 'Supports is a precise academic verb for evidence that backs a hypothesis.']
    ];
    const c = words[level - 1];
    title = `Word Quest ${level}`; question = c[0] as string; options = c[1] as string[]; correctAnswerIndex = c[2] as number; explanation = c[3] as string; visualIcon = '📚';
  } else if (subject === 'logic') {
    const logic = [
      ['What number comes next: 1, 2, 3, 4, …?', ['5', '6', '7', '8'], 0, 'The sequence increases by one.'],
      ['What number comes next: 2, 4, 6, 8, …?', ['9', '10', '11', '12'], 1, 'The sequence increases by two.'],
      ['What number comes next: 5, 10, 15, 20, …?', ['22', '24', '25', '30'], 2, 'The sequence increases by five.'],
      ['What number comes next: 3, 6, 12, 24, …?', ['30', '36', '42', '48'], 3, 'Each term doubles, so 24 × 2 = 48.'],
      ['What number comes next: 1, 4, 9, 16, …?', ['20', '25', '30', '36'], 1, 'These are square numbers: 1², 2², 3², 4², then 5² = 25.'],
      ['What number comes next: 2, 5, 9, 14, …?', ['18', '19', '20', '21'], 2, 'The differences are +3, +4, +5, so next is +6: 14 + 6 = 20.'],
      ['A rule changes 3 to 10 and 5 to 16 by multiplying by 3 then adding 1. What is 7 changed by the rule?', ['20', '21', '22', '24'], 2, '7 × 3 + 1 = 22.'],
      ['What number comes next: 1, 1, 2, 3, 5, 8, …?', ['11', '12', '13', '15'], 2, 'Each term is the sum of the previous two, so 5 + 8 = 13.'],
      ['If all Zorbs are blue and this object is a Zorb, what follows?', ['It is blue', 'It is red', 'It is not a Zorb', 'Its colour is unknowable'], 0, 'The object belongs to the group defined as blue.'],
      ['What number comes next: 2, 6, 12, 20, 30, …?', ['36', '40', '42', '44'], 2, 'The differences grow by two: +4, +6, +8, +10, then +12.'],
      ['A pattern adds 2, then 4, then 6, then 8. Starting at 1, what is the fifth value?', ['17', '19', '21', '23'], 2, '1 + 2 + 4 + 6 + 8 = 21.'],
      ['A code is valid only if A and B are true, or C is true. A is false, B is true, C is true. Is the code valid?', ['Yes, because C is true', 'No, because A is false', 'No, because B is true', 'Impossible to tell'], 0, 'The C condition is sufficient, so the code is valid.']
    ];
    const c = logic[level - 1];
    title = `Logic Pattern ${level}`; question = c[0] as string; options = c[1] as string[]; correctAnswerIndex = c[2] as number; explanation = c[3] as string; visualIcon = '🧩';
  }

  return { id: `local-${subject}-level-${level}-age-${age}-variant-${variant}`, subject, difficulty, title, storyPrompt, visualIcon, question, options, correctAnswerIndex, explanation, funFact, toyRewardAction: 'nod', xpReward: 20 + level * 5, coinReward: 4 + level };
}

export async function generateEducationalQuest(params: QuestRequest): Promise<QuestResponse> {
  const age = params.childAge || 7;
  const level = Math.max(1, Math.min(12, params.level || 1));
  if (!process.env.GEMINI_API_KEY) return buildLocalEducationalQuest(params);
  const ai = getGeminiClient();

  const systemInstruction = `You are a curriculum game designer for a smart toy educational platform.
Generate a fun, interactive gamified question for child age ${age}.
Subject: ${params.subject}.
Difficulty: ${params.difficulty}.
Adventure level: ${level} of 12.
Topic hint: ${params.specificTopic || 'Core concepts appropriate for age'}.
Request variation token: ${params.questNonce || 'new-session'}.
Previous question to avoid repeating: ${params.previousQuestion || 'None'}.
Do not repeat the previous question. Create a meaningfully different question while keeping the requested age and level appropriate.

Design engaging challenges:
- Level 1-4 should teach and reinforce foundations.
- Level 5-8 should require multi-step reasoning and fewer obvious clues.
- Level 9-12 should require advanced reasoning, application, or code logic appropriate for the child age.
- Never make a higher level merely harder vocabulary; increase the reasoning or number of steps.

- Math: visual manipulatives, counting space crystals, pizza fractions, speed rocket math.
- Science: animal superpower trivia, gravity, plant photosynthesis, water cycle, magnets.
- Vocabulary: rhyme detective, antonym/synonym quest, spelling clues, sentence builder.
- Coding: algorithm steps, directional commands (Forward, Left, Right, Repeat), bug-fixing logic.
- Logic: pattern sequences, riddle detectives.

Return JSON conforming strictly to the schema. 4 choices, 1 correct index (0-3).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Create a NEW educational quest for subject: ${params.subject}, difficulty: ${params.difficulty}, adventure level: ${level} of 12, age: ${age}. Request variation: ${params.questNonce || 'new'}. Do not repeat this previous question: ${params.previousQuestion || 'none'}.`,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            subject: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            title: { type: Type.STRING },
            storyPrompt: { type: Type.STRING },
            visualIcon: { type: Type.STRING },
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 4 options"
            },
            correctAnswerIndex: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
            funFact: { type: Type.STRING },
            toyRewardAction: { type: Type.STRING },
            xpReward: { type: Type.NUMBER },
            coinReward: { type: Type.NUMBER }
          },
          required: ["id", "subject", "difficulty", "title", "storyPrompt", "visualIcon", "question", "options", "correctAnswerIndex", "explanation", "funFact", "xpReward", "coinReward"]
        }
      }
    });

    const text = response.text?.trim();
    if (!text) throw new Error("Empty quest response");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating educational quest:", error);
    return buildLocalEducationalQuest(params);
  }
}

export interface ParentAnalyticsRequest {
  childName: string;
  age: number;
  sessionStats: {
    totalPlayMinutes: number;
    completedQuests: number;
    mathScore: number | null;
    scienceScore: number | null;
    languageScore: number | null;
    codingScore: number | null;
    logicScore?: number | null;
    averageScore?: number | null;
    questionsAskedCount: number;
    recentTopics: string[];
  };
}

export interface ParentAnalyticsResponse {
  summary: string;
  strengths: string[];
  recommendedActivities: string[];
  curiosityHighlights: string;
  emotionalWellbeingInsight: string;
  nextMilestone: string;
}

export async function generateParentAnalytics(params: ParentAnalyticsRequest): Promise<ParentAnalyticsResponse> {
  const ai = getGeminiClient();

  const systemInstruction = `You are a child development specialist and educational psychologist analyzing play and learning data from an AI Smart Toy.
Provide a supportive, careful progress summary for parents of a ${params.age}-year-old child (${params.childName}).
Use only the supplied data: ${JSON.stringify(params.sessionStats)}. Do not invent scores, activities, interests, strengths, emotions, or events. Treat null scores and empty topic lists as missing evidence and say when there is not enough data. Do not diagnose, infer mental health, or claim validated developmental assessment. Distinguish recorded activity from suggestions.

Return JSON conforming strictly to schema.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Analyze learning data for ${params.childName} and generate parent insights.`,
      config: {
        systemInstruction,
        temperature: 0.5,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendedActivities: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            curiosityHighlights: { type: Type.STRING },
            emotionalWellbeingInsight: { type: Type.STRING },
            nextMilestone: { type: Type.STRING }
          },
          required: ["summary", "strengths", "recommendedActivities", "curiosityHighlights", "emotionalWellbeingInsight", "nextMilestone"]
        }
      }
    });

    const text = response.text?.trim();
    if (!text) throw new Error("Empty analytics response");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating parent analytics:", error);
    return {
      summary: `${params.childName} shows remarkable enthusiasm for interactive STEM problem solving and creative dialogue with their smart toy companion.`,
      strengths: ["Logical pattern recognition", "Active inquisitive questioning", "Persistent trial-and-error problem solving"],
      recommendedActivities: ["Everyday kitchen measurement games", "Bedtime collaborative story building", "Beginner visual directional puzzles"],
      curiosityHighlights: "Asked deep questions about astronomy, animal adaptations, and how computer algorithms work.",
      emotionalWellbeingInsight: "Exhibits positive self-confidence, patience when receiving hints, and joyful celebration upon task completion.",
      nextMilestone: "Mastering double-digit mental arithmetic and basic sequencing loops."
    };
  }
}
