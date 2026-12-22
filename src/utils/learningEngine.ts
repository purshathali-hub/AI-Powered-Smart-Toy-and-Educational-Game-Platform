import { ChildProfile, AgeGroup, LearningSubject } from '../types/toy';
import { getAllTopicMastery, getLearnerData, getTopicMastery } from './learnerData';

export interface LearningRecommendation {
  id: string;
  title: string;
  subject: LearningSubject;
  activityType: 'lesson' | 'practice' | 'game';
  reason: string;
  actionLabel: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export function getAgeGroup(age: number): { id: AgeGroup; label: string; description: string } {
  if (age <= 5) return { id: 'little_explorers', label: 'Little Explorers', description: 'Short, playful discovery activities and simple matching.' };
  if (age <= 8) return { id: 'curious_adventurers', label: 'Curious Adventurers', description: 'Guided puzzles, foundational maths, words, and science.' };
  if (age <= 12) return { id: 'quest_masters', label: 'Quest Masters', description: 'Multi-step quests, reasoning, and topic practice.' };
  if (age <= 15) return { id: 'innovation_league', label: 'Innovation League', description: 'More complex logic, coding, and applied challenges.' };
  return { id: 'future_innovators', label: 'Future Innovators', description: 'Advanced practice, coding concepts, and independent projects.' };
}

/** Choose a quest difficulty using age suitability and recent topic scores. */
export function getAdaptiveDifficulty(
  age: number,
  userId: string,
  subject: LearningSubject,
  levelDifficulty: 'beginner' | 'intermediate' | 'advanced'
): 'beginner' | 'intermediate' | 'advanced' {
  const score = getTopicMastery(userId, subject);
  if (age <= 5) return 'beginner';
  if (age <= 8) {
    if (score !== null && score >= 85) return 'intermediate';
    return 'beginner';
  }
  if (score === null) return levelDifficulty;
  if (score < 45) return 'beginner';
  if (score >= 82) return 'advanced';
  return levelDifficulty === 'advanced' ? 'intermediate' : levelDifficulty;
}

const topicNames: Record<LearningSubject, string> = {
  math: 'Mathematics', science: 'Science', logic: 'Logic and reasoning',
  vocabulary: 'Vocabulary', coding: 'Coding', general: 'General exploration'
};

function ageAdjustedTitle(subject: LearningSubject, age: number, stage: 'foundation' | 'practice' | 'challenge') {
  const topic = topicNames[subject];
  if (age <= 5) return stage === 'foundation' ? `${topic} matching play` : `${topic} discovery game`;
  if (age <= 8) return stage === 'foundation' ? `${topic} starter quest` : `${topic} adventure`;
  if (age <= 12) return stage === 'challenge' ? `${topic} challenge quest` : `${topic} skill quest`;
  return stage === 'challenge' ? `Applied ${topic} challenge` : `${topic} skill builder`;
}

export function getLearningRecommendations(profile: ChildProfile, userId: string): LearningRecommendation[] {
  const mastery = getAllTopicMastery(userId);
  const data = getLearnerData(userId);
  const observed = mastery.filter(item => item.mastery !== null);
  const weakest = observed.length
    ? [...observed].sort((a, b) => (a.mastery ?? 0) - (b.mastery ?? 0))[0]
    : null;
  const focusSubject: LearningSubject = weakest?.subject ?? 'logic';
  const focusScore = weakest?.mastery ?? null;
  const stage = focusScore === null || focusScore < 50 ? 'foundation' : focusScore < 80 ? 'practice' : 'challenge';
  const difficulty = stage === 'foundation' ? 'beginner' : stage === 'practice' ? 'intermediate' : 'advanced';
  const recommendations: LearningRecommendation[] = [];

  if (!data.assessment?.completed) {
    recommendations.push({
      id: 'initial-assessment', title: 'Complete the initial learning assessment', subject: 'general',
      activityType: 'practice', reason: 'A short baseline assessment helps the platform choose a suitable starting point.',
      actionLabel: 'Start assessment', difficulty: 'beginner'
    });
  }

  recommendations.push({
    id: `focus-${focusSubject}`, title: ageAdjustedTitle(focusSubject, profile.age, stage), subject: focusSubject,
    activityType: stage === 'foundation' ? 'lesson' : 'practice',
    reason: focusScore === null ? `No ${topicNames[focusSubject].toLowerCase()} results are recorded yet; start with a beginner activity.`
      : `Based on recent recorded ${topicNames[focusSubject].toLowerCase()} scores (${focusScore}%), ${stage === 'foundation' ? 'review the foundations' : stage === 'practice' ? 'build consistency with guided practice' : 'try a harder challenge'}.`,
    actionLabel: 'Explore games', difficulty
  });

  const activityCount = data.activities.length;
  recommendations.push({
    id: 'curiosity-game', title: ageAdjustedTitle(profile.age <= 8 ? 'science' : 'coding', profile.age, 'practice'),
    subject: profile.age <= 8 ? 'science' : 'coding', activityType: 'game',
    reason: activityCount < 3 ? 'Try another short activity to build a useful learning history.' : `Keep the learning loop going; ${activityCount} activities have been recorded in this browser profile.`,
    actionLabel: 'Play a game', difficulty: profile.age <= 8 ? 'beginner' : 'intermediate'
  });
  return recommendations.slice(0, 3);
}
