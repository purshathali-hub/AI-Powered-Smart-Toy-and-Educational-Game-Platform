import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, Clock3, Target, Trophy, UserRound, Save } from 'lucide-react';
import { ChildProfile, LearningSubject } from '../types/toy';
import { getAllTopicMastery, getLearnerData } from '../utils/learnerData';
import { getAgeGroup, getLearningRecommendations } from '../utils/learningEngine';

interface LearnerProgressProps {
  userId: string;
  profile: ChildProfile;
  onUpdateProfile: (updates: Partial<ChildProfile>) => void;
  onNavigateToGames?: () => void;
}

const labels: Record<LearningSubject, string> = {
  math: 'Math',
  science: 'Science',
  logic: 'Logic',
  vocabulary: 'Vocabulary',
  coding: 'Coding',
  general: 'General'
};

export const LearnerProgress: React.FC<LearnerProgressProps> = ({ userId, profile, onUpdateProfile, onNavigateToGames }) => {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age));
  const [focus, setFocus] = useState(profile.learningFocus);
  const [saved, setSaved] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Keep the dashboard in sync if another component records an activity while
  // this screen is mounted (for example, a lesson or game in a split workflow).
  useEffect(() => {
    const handleLearnerDataUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ userId?: string }>;
      if (!customEvent.detail?.userId || customEvent.detail.userId === userId) {
        setRefreshKey(value => value + 1);
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === `curiosity_kingdom_learner_data_${userId}`) {
        setRefreshKey(value => value + 1);
      }
    };
    window.addEventListener('curiosity-learner-data-updated', handleLearnerDataUpdated);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('curiosity-learner-data-updated', handleLearnerDataUpdated);
      window.removeEventListener('storage', handleStorage);
    };
  }, [userId]);

  const data = useMemo(() => getLearnerData(userId), [userId, saved, refreshKey]);
  const mastery = useMemo(() => getAllTopicMastery(userId), [userId, saved, refreshKey]);
  const ageGroup = getAgeGroup(profile.age);
  const recommendations = useMemo(() => getLearningRecommendations(profile, userId), [profile, userId, saved, refreshKey]);
  const completed = data.activities.length;
  const averageScore = completed ? Math.round(data.activities.reduce((sum, item) => sum + item.score, 0) / completed) : 0;
  const totalTime = data.activities.reduce((sum, item) => sum + (Number(item.responseTimeSec) || 0), 0);
  const formatLearningTime = (seconds: number) => {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    if (minutes === 0) return `${remainingSeconds} sec`;
    if (remainingSeconds === 0) return `${minutes} min`;
    return `${minutes} min ${remainingSeconds} sec`;
  };

  const saveProfile = () => {
    const parsedAge = Number(age);
    onUpdateProfile({
      name: name.trim() || profile.name,
      age: Number.isFinite(parsedAge) ? Math.max(3, Math.min(18, parsedAge)) : profile.age,
      learningFocus: focus.trim() || 'General Exploration'
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div className="space-y-4 overflow-y-auto pr-1 pb-6">
      <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-sky-200 border-2 border-indigo-950 flex items-center justify-center">
            <UserRound className="w-6 h-6 text-indigo-950" />
          </div>
          <div>
            <h2 className="text-xl font-black text-indigo-950">Learner Profile</h2>
            <p className="text-xs font-bold text-indigo-500">Your profile guides personalized learning.</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <label className="space-y-1"><span className="text-xs font-black text-indigo-950">Name</span><input value={name} onChange={e => setName(e.target.value)} className="w-full rounded-xl border-2 border-indigo-200 px-3 py-2 font-bold outline-none focus:border-indigo-950" /></label>
          <label className="space-y-1"><span className="text-xs font-black text-indigo-950">Age</span><input type="number" min="3" max="18" value={age} onChange={e => setAge(e.target.value)} className="w-full rounded-xl border-2 border-indigo-200 px-3 py-2 font-bold outline-none focus:border-indigo-950" /></label>
          <label className="space-y-1"><span className="text-xs font-black text-indigo-950">Learning Focus</span><input value={focus} onChange={e => setFocus(e.target.value)} className="w-full rounded-xl border-2 border-indigo-200 px-3 py-2 font-bold outline-none focus:border-indigo-950" /></label>
        </div>
        <button onClick={saveProfile} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white border-2 border-indigo-950 px-4 py-2 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b]">
          <Save className="w-4 h-4" /> {saved ? 'Saved' : 'Save Profile'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { Icon: Target, title: 'Activities', value: String(completed), sub: 'recorded' },
          { Icon: BarChart3, title: 'Average Score', value: `${averageScore}%`, sub: completed ? 'from recorded activity' : 'waiting for activity' },
          { Icon: Clock3, title: 'Learning Time', value: formatLearningTime(totalTime), sub: 'active time recorded across activities' },
          { Icon: Trophy, title: 'XP', value: String(profile.xp), sub: 'current total' }
        ].map(({ Icon: C, title, value, sub }) => (
          <div key={title} className="bg-indigo-950 text-white rounded-2xl border-2 border-indigo-950 p-4 shadow-[3px_3px_0px_0px_#1e1b4b]">
            <C className="w-5 h-5 text-amber-300 mb-2" />
            <p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">{title}</p>
            <p className="text-xl font-black">{value}</p>
            <p className="text-[9px] font-bold text-indigo-300">{sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-sky-50 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5">
        <p className="text-[10px] font-black uppercase tracking-wider text-indigo-500">Age-based learning suitability</p>
        <h3 className="text-lg font-black text-indigo-950 mt-1">{ageGroup.label} · Age {profile.age}</h3>
        <p className="text-xs font-bold text-indigo-700 mt-1">{ageGroup.description}</p>
        <p className="text-[10px] font-bold text-indigo-500 mt-2">Age guides content suitability; observed activity results guide practice difficulty.</p>
      </div>

      <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5">
        <div className="flex items-center gap-2 mb-4"><Target className="w-5 h-5 text-emerald-600" /><h3 className="text-lg font-black text-indigo-950">Recommended Next Steps</h3></div>
        <div className="grid md:grid-cols-3 gap-3">
          {recommendations.map(item => (
            <div key={item.id} className="rounded-xl bg-indigo-50 border-2 border-indigo-100 p-3 flex flex-col gap-2">
              <p className="text-xs font-black text-indigo-950">{item.title}</p>
              <p className="text-[10px] font-bold text-indigo-600">{item.subject === 'general' ? 'Getting started' : labels[item.subject]} · {item.difficulty}</p>
              <p className="text-[11px] text-indigo-900 flex-1">{item.reason}</p>
              {item.id === 'initial-assessment' ? <p className="text-[10px] font-black text-amber-700">Assessment can be restarted from the learner setup screen.</p> : (
                <button onClick={onNavigateToGames} className="rounded-lg bg-indigo-600 text-white px-3 py-2 text-[10px] font-black border border-indigo-950">{item.actionLabel}</button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] font-bold text-indigo-500">Recommendations use transparent rules and recorded activity only; they are not a validated machine-learning prediction.</p>
      </div>

      <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5">
        <div className="flex items-center gap-2 mb-4"><BookOpen className="w-5 h-5 text-indigo-600" /><h3 className="text-lg font-black text-indigo-950">Topic Mastery</h3></div>
        <div className="space-y-3">
          {mastery.map(item => <div key={item.subject} className="grid grid-cols-[90px_1fr_55px] items-center gap-3"><span className="text-xs font-black text-indigo-950">{labels[item.subject]}</span><div className="h-3 rounded-full bg-indigo-100 border border-indigo-200 overflow-hidden"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${item.mastery ?? 0}%` }} /></div><span className="text-xs font-black text-right text-indigo-950">{item.mastery === null ? '—' : `${item.mastery}%`}</span></div>)}
        </div>
        <p className="mt-4 text-[11px] font-bold text-indigo-500">Mastery is calculated from recorded activity scores. A dash means the learner has not completed an activity for that topic yet.</p>
      </div>

      <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5">
        <h3 className="text-lg font-black text-indigo-950 mb-3">Recent Learning Activity</h3>
        {data.activities.length === 0 ? <div className="rounded-xl bg-indigo-50 border-2 border-dashed border-indigo-200 p-5 text-center"><p className="font-black text-indigo-950">No learning activity recorded yet.</p><p className="text-xs font-bold text-indigo-500 mt-1">Complete a quiz or learning game to start building the learner profile.</p></div> : <div className="space-y-2">{data.activities.slice(0, 8).map(item => <div key={item.id} className="flex items-center justify-between rounded-xl bg-indigo-50 border border-indigo-100 p-3"><div><p className="text-xs font-black text-indigo-950">{item.title}</p><p className="text-[10px] font-bold text-indigo-500">{labels[item.subject]} · {item.difficulty} · {item.activityType}</p></div><div className="text-right"><p className="text-sm font-black text-indigo-950">{item.score}%</p><p className="text-[9px] font-bold text-indigo-500">{item.correct ? 'Correct' : 'Needs practice'} · {formatLearningTime(item.responseTimeSec || 0)}</p></div></div>)}</div>}
      </div>
    </div>
  );
};
