import { syncActivityToDatabase } from '../databaseSync';
import { getCurrentUser } from './auth';
import { LearningActivity, LearnerData, LearningSubject } from '../types/toy';

const DATA_PREFIX = 'curiosity_kingdom_learner_data_';
const emptyData = (): LearnerData => ({ activities: [] });

function key(userId: string) {
  return `${DATA_PREFIX}${userId}`;
}

export function getLearnerData(userId: string): LearnerData {
  try {
    const value = JSON.parse(localStorage.getItem(key(userId)) || 'null');
    if (value && Array.isArray(value.activities)) {
      return {
        activities: value.activities.filter((item: Partial<LearningActivity>) =>
          item && typeof item.id === 'string' && typeof item.subject === 'string' &&
          typeof item.score === 'number' && Number.isFinite(item.score)
        ),
        ...(value.assessment ? { assessment: value.assessment } : {})
      };
    }
  } catch {
    // Invalid or unavailable local storage should not crash the learning UI.
  }
  return emptyData();
}

export function saveLearnerData(userId: string, data: LearnerData) {
  try {
    localStorage.setItem(key(userId), JSON.stringify(data));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('curiosity-learner-data-updated', { detail: { userId } }));
    }
  } catch (error) {
    console.error('Unable to save learner activity locally:', error);
  }
}

export function recordLearningActivity(
  userId: string,
  activity: Omit<LearningActivity, 'id' | 'userId' | 'timestamp'>
) {
  const data = getLearnerData(userId);

  const item: LearningActivity = {
    ...activity,
    score: Math.max(0, Math.min(100, Number(activity.score) || 0)),
    attempts: Math.max(1, Math.floor(Number(activity.attempts) || 1)),
    responseTimeSec: Math.max(0, Number(activity.responseTimeSec) || 0),
    hintsUsed: Math.max(0, Math.floor(Number(activity.hintsUsed) || 0)),
    id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    timestamp: new Date().toISOString()
  };

  // Save locally first to preserve the existing application behaviour.
  saveLearnerData(userId, {
    ...data,
    activities: [item, ...data.activities].slice(0, 500)
  });

  // Synchronize in the background for the currently signed-in learner.
  const currentUser = getCurrentUser();

  if (currentUser && currentUser.id === userId) {
    void syncActivityToDatabase(currentUser, item);
  }

  return item;
}

/**
 * A transparent learning estimate based on up to the 12 most recent recorded
 * activities for a topic. Newer results receive slightly more weight. This is
 * a practice indicator, not an IQ score or a validated ML prediction.
 */
export function getTopicMastery(userId: string, subject: LearningSubject) {
  const activities = getLearnerData(userId).activities
    .filter(item => item.subject === subject)
    .slice(0, 12);
  if (!activities.length) return null;

  let weightedTotal = 0;
  let totalWeight = 0;
  activities.forEach((item, index) => {
    const recencyWeight = Math.max(0.4, 1 - index * 0.05);
    weightedTotal += Math.max(0, Math.min(100, item.score)) * recencyWeight;
    totalWeight += recencyWeight;
  });
  return Math.round(Math.max(0, Math.min(100, weightedTotal / totalWeight)));
}

export function getAllTopicMastery(userId: string) {
  const subjects: LearningSubject[] = ['math', 'science', 'logic', 'vocabulary', 'coding'];
  return subjects.map(subject => ({ subject, mastery: getTopicMastery(userId, subject) }));
}
