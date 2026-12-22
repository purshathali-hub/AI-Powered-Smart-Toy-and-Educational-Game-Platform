
import type { LearningActivity } from './types/toy';

const API_BASE = '/api/toy/database';

const topicNames: Record<string, string> = {
  math: 'Mathematics',
  science: 'Science',
  logic: 'Logic',
  vocabulary: 'Vocabulary',
  coding: 'Coding',
  general: 'General'
};

interface LearnerProfile {
  id: string;
  name: string;
  age: number;
  profile?: {
    totalXp?: number;
    xp?: number;
    currentLevel?: number;
    level?: number;
    currentStage?: string;
    ageGroup?: string;
  };
}

async function postJson<T>(
  path: string,
  body: unknown
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(
      `Database request failed (${response.status}): ${await response.text()}`
    );
  }

  return response.json() as Promise<T>;
}

export async function syncLearnerToDatabase(
  user: LearnerProfile
): Promise<void> {
  await postJson('/learners', {
    learnerKey: user.id,
    displayName: user.name,
    age: user.age,
    ageGroup: user.profile?.ageGroup,
    totalXp: user.profile?.totalXp ?? user.profile?.xp ?? 0,
    currentLevel:
      user.profile?.currentLevel ?? user.profile?.level ?? 1,
    currentStage: user.profile?.currentStage ?? 'Launch Pad'
  });
}

export async function syncActivityToDatabase(
  user: LearnerProfile,
  activity: LearningActivity
): Promise<void> {
  try {
    // Ensure the learner exists before inserting an activity.
    await syncLearnerToDatabase(user);

    const isQuiz = activity.activityType === 'quiz';

    await postJson('/activities', {
      learnerKey: user.id,
      activityType: activity.activityType,
      activityName: activity.title,
      topic: topicNames[activity.subject] ?? activity.subject,
      score: activity.score,
      maxScore: 100,
      responseTimeSec: activity.responseTimeSec,
      durationSeconds: activity.responseTimeSec,
      completed: true,
      attempts: activity.attempts,
      correctAnswers: isQuiz && activity.correct ? 1 : 0,
      totalQuestions: isQuiz ? 1 : 0,
      activityData: {
        frontendActivityId: activity.id,
        subject: activity.subject,
        correct: activity.correct,
        hintsUsed: activity.hintsUsed,
        difficulty: activity.difficulty,
        xpEarned: activity.xpEarned,
        starsEarned: activity.starsEarned,
        timestamp: activity.timestamp
      }
    });
  } catch (error) {
    // Keep the existing learning experience working if the API is unavailable.
    console.error('Unable to sync learning activity to MySQL:', error);
  }
}
