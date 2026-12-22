export type AgeGroup = 'little_explorers' | 'curious_adventurers' | 'quest_masters' | 'innovation_league' | 'future_innovators';

export type LearningSubject = 'math' | 'science' | 'vocabulary' | 'coding' | 'logic' | 'general';

export type ActivityType = 'quiz' | 'game' | 'lesson' | 'practice';

export interface LearningActivity {
  id: string;
  userId: string;
  subject: LearningSubject;
  activityType: ActivityType;
  title: string;
  score: number;
  correct: boolean;
  attempts: number;
  responseTimeSec: number;
  hintsUsed: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  xpEarned: number;
  starsEarned: number;
  timestamp: string;
}

export interface LearnerAssessment {
  completed: boolean;
  completedAt: string;
  score: number;
  questionCount: number;
  ageAtAssessment: number;
  subjectScores: Record<string, { correct: number; total: number }>;
}

export interface LearnerData {
  activities: LearningActivity[];
  assessment?: LearnerAssessment;
}

export interface ChildProfile {
  name: string;
  age: number;
  avatar: string;
  learningFocus: string;
  dailyScreenTimeLimitMins: number;
  screenTimeUsedMins: number;
  bedtimeHour: number; // 24hr format, e.g. 20 for 8pm
  stars: number;
  xp: number;
  level: number;
  unlockedSkins: string[];
  activeSkin: string;
  unlockedHats: string[];
  activeHat: string;
}

export type ToyEmotion = 'happy' | 'curious' | 'celebrating' | 'thinking' | 'sleepy' | 'encouraging' | 'giggling';

export type ToyAction = 'nod' | 'wiggle_ears' | 'dance' | 'spin_antenna' | 'chime' | 'glow_softly' | 'blink_eyes';

export interface PhysicalToyState {
  connected: boolean;
  batteryLevel: number; // 0 - 100%
  batteryVoltage: number; // e.g. 4.05V
  wifiRssi: number; // -45 dBm
  temperatureC: number; // 24.5 C
  ledColor: string; // #38bdf8
  ledPattern: 'solid' | 'pulse' | 'rainbow' | 'chase' | 'breathe';
  oledEmotion: ToyEmotion;
  action?: ToyAction;
  isSpeaking: boolean;
  isListening: boolean;
  earLeftAngle: number; // 0 - 180 deg
  earRightAngle: number;
  headTilt: number; // -30 to 30 deg
  touchHeadTriggered: boolean;
  hugSensorTriggered: boolean;
  micDecibels: number; // 20 - 90 dB
  latencyMs: number;
  firmwareVersion: string;
  deviceName: string;
}

export interface ChatMessage {
  id: string;
  sender: 'child' | 'toy';
  text: string;
  timestamp: string;
  emotion?: ToyEmotion;
  ledColor?: string;
  toyAction?: ToyAction;
  suggestedFollowUps?: string[];
  category?: 'math' | 'science' | 'language' | 'creativity' | 'social_emotional' | 'general';
  praiseScoreBonus?: number;
  audioDuration?: number;
}

export interface EducationalQuest {
  id: string;
  subject: 'math' | 'science' | 'vocabulary' | 'coding' | 'logic';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  storyPrompt: string;
  visualIcon: string;
  lesson?: {
    summary: string;
    videoConcept: string;
    keyPoints: string[];
  };
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  funFact: string;
  toyRewardAction: string;
  xpReward: number;
  coinReward: number;
}

export interface BadgeItem {
  id: string;
  title: string;
  category: 'math' | 'science' | 'reading' | 'coding' | 'friendship' | 'curiosity';
  icon: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number; // 0 to 100
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  type: 'sensor' | 'voice_in' | 'voice_out' | 'motor' | 'led' | 'guardrail' | 'cloud_sync';
  description: string;
  data?: any;
}
