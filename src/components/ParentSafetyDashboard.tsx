import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  TrendingUp,
  Clock,
  Lock,
  Sparkles,
  Award,
  BookOpen,
  BrainCircuit,
  Heart,
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  Save
} from 'lucide-react';
import { ChildProfile, PhysicalToyState } from '../types/toy';
import { playClickSound, playLevelUpFanfare } from '../utils/audio';
import { getAllTopicMastery, getLearnerData } from '../utils/learnerData';

interface ParentSafetyDashboardProps {
  userId: string;
  profile: ChildProfile;
  onUpdateProfile: (updates: Partial<ChildProfile>) => void;
  toyState: PhysicalToyState;
}

export const ParentSafetyDashboard: React.FC<ParentSafetyDashboardProps> = ({
  userId,
  profile,
  onUpdateProfile,
  toyState
}) => {
  const [learningFocusInput, setLearningFocusInput] = useState(profile.learningFocus || 'STEM Curiosity & Math Foundations');
  const [screenLimitInput, setScreenLimitInput] = useState(profile.dailyScreenTimeLimitMins || 60);
  const [bedtimeHourInput, setBedtimeHourInput] = useState(profile.bedtimeHour || 20);
  const [isSaved, setIsSaved] = useState(false);
  const learnerData = getLearnerData(userId);
  const topicMastery = getAllTopicMastery(userId);
  const recordedAverage = learnerData.activities.length
    ? Math.round(learnerData.activities.reduce((sum, item) => sum + item.score, 0) / learnerData.activities.length)
    : null;
  const scoreFor = (subject: string) => topicMastery.find(item => item.subject === subject)?.mastery ?? null;

  // AI Parent Report
  const [reportData, setReportData] = useState<any>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);

  const fetchAIReport = async () => {
    setIsLoadingReport(true);
    try {
      const res = await fetch('/api/toy/parent-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: profile.name,
          age: profile.age,
          sessionStats: {
            totalPlayMinutes: profile.screenTimeUsedMins,
            completedQuests: learnerData.activities.length,
            mathScore: scoreFor('math'),
            scienceScore: scoreFor('science'),
            languageScore: scoreFor('vocabulary'),
            codingScore: scoreFor('coding'),
            logicScore: scoreFor('logic'),
            averageScore: recordedAverage,
            questionsAskedCount: learnerData.activities.filter(item => item.activityType === 'quiz').length,
            recentTopics: learnerData.activities.slice(0, 5).map(item => item.title)
          }
        })
      });
      const data = await res.json();
      setReportData(data);
    } catch (e) {
      console.error(e);
      setReportData({
        summary: learnerData.activities.length
          ? `The report service is unavailable. ${learnerData.activities.length} recorded activities are available locally, with an average score of ${recordedAverage}%.`
          : 'The report service is unavailable and no learning activities have been recorded in this browser profile yet.',
        strengths: topicMastery.filter(item => item.mastery !== null && (item.mastery ?? 0) >= 75).map(item => `${item.subject} practice score: ${item.mastery}%`),
        recommendedActivities: topicMastery.filter(item => item.mastery === null || (item.mastery ?? 0) < 70).map(item => `Practice ${item.subject}`),
        curiosityHighlights: `${learnerData.activities.length} activity records are currently available in this browser profile.`,
        emotionalWellbeingInsight: 'Emotional wellbeing is not inferred from the current activity data.',
        nextMilestone: learnerData.activities.length ? 'Complete more activities to improve the reliability of the learning summary.' : 'Complete the initial assessment to establish a starting point.'
      });
    } finally {
      setIsLoadingReport(false);
    }
  };

  useEffect(() => {
    fetchAIReport();
  }, [profile.name, profile.age]);

  const handleSaveSettings = () => {
    playClickSound();
    onUpdateProfile({
      learningFocus: learningFocusInput,
      dailyScreenTimeLimitMins: screenLimitInput,
      bedtimeHour: bedtimeHourInput
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div id="parent-safety-dashboard-view" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">
      {/* Top Banner */}
      <div className="px-5 py-4 bg-indigo-950 text-white border-b-2 border-indigo-950 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-amber-300 text-indigo-950 flex items-center justify-center text-xl font-black shadow-[2px_2px_0px_0px_#ffffff]">
            🛡️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-white text-base md:text-lg">Parent Guardian & Learning Analytics</h2>
              <span className="bg-amber-300 text-indigo-950 border border-amber-400 text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-950" />
                Prototype safety controls
              </span>
            </div>
            <p className="text-xs text-indigo-200 font-medium">
              Child safety controls, adaptive skill radar, screen limits, and developmental insights for {profile.name}.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC] space-y-6">
        {/* Row 1: Skill Mastery & Screen Time */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 max-w-5xl mx-auto">
          {/* Skill Mastery Overview (7 cols) */}
          <div className="md:col-span-7 bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-4">
            <h3 className="font-black text-indigo-950 text-sm flex items-center gap-2 border-b-2 border-indigo-100 pb-3">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Skill Mastery & Developmental Growth</span>
            </h3>

            <div className="space-y-3.5">
              {[
                { name: 'Science & Planetary Curiosity', score: scoreFor('science'), color: 'bg-amber-400', icon: '🪐' },
                { name: 'Logic & Reasoning', score: scoreFor('logic'), color: 'bg-emerald-400', icon: '🧩' },
                { name: 'Mathematics & Arithmetic', score: scoreFor('math'), color: 'bg-sky-400', icon: '📐' },
                { name: 'Vocabulary & Language', score: scoreFor('vocabulary'), color: 'bg-pink-400', icon: '📚' },
                { name: 'Coding', score: scoreFor('coding'), color: 'bg-purple-400', icon: '💻' }
              ].map((skill, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-black text-indigo-950">
                    <span className="flex items-center gap-1.5">
                      <span>{skill.icon}</span>
                      <span>{skill.name}</span>
                    </span>
                    <span className="font-mono">{skill.score === null ? 'No data' : `${skill.score}%`}</span>
                  </div>
                  <div className="w-full h-3 bg-indigo-50 border-2 border-indigo-950 rounded-full overflow-hidden p-0.5">
                    <div
                      className={`h-full ${skill.color} border border-indigo-950 rounded-full transition-all duration-700`}
                      style={{ width: `${skill.score ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Screen Time & Safety Controls (5 cols) */}
          <div className="md:col-span-5 bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="font-black text-indigo-950 text-sm flex items-center gap-2 border-b-2 border-indigo-100 pb-3">
                <Clock className="w-4 h-4 text-sky-600" />
                <span>Playtime & Curfew Guardian</span>
              </h3>

              <div className="space-y-4 pt-2">
                {/* Time gauge */}
                <div className="bg-sky-100 rounded-2xl p-4 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] text-center">
                  <div className="text-2xl font-black text-indigo-950">{profile.screenTimeUsedMins} / {screenLimitInput} min</div>
                  <p className="text-xs text-indigo-900/70 font-bold">Daily Smart Toy Play Limit</p>
                  <div className="w-full h-3 bg-white border-2 border-indigo-950 rounded-full mt-2 overflow-hidden p-0.5">
                    <div
                      className="h-full bg-amber-400 border border-indigo-950 rounded-full"
                      style={{ width: `${Math.min(100, (profile.screenTimeUsedMins / screenLimitInput) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Settings inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-black text-indigo-950 block mb-1">Max Daily Play Limit (Minutes):</label>
                    <input
                      type="number"
                      value={screenLimitInput}
                      onChange={(e) => setScreenLimitInput(parseInt(e.target.value) || 30)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-indigo-950 text-sm font-black text-indigo-950 bg-indigo-50/50 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-indigo-950 block mb-1">Bedtime Curfew Hour (24h format):</label>
                    <input
                      type="number"
                      min="18"
                      max="22"
                      value={bedtimeHourInput}
                      onChange={(e) => setBedtimeHourInput(parseInt(e.target.value) || 20)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-indigo-950 text-sm font-black text-indigo-950 bg-indigo-50/50 focus:bg-white"
                    />
                    <span className="text-[11px] text-indigo-900/60 font-bold">At {bedtimeHourInput}:00, Lumi prompts gentle bedtime stories and goes to sleep.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Learning Focus */}
            <div className="pt-3 border-t-2 border-indigo-100 space-y-2">
              <label className="text-xs font-black text-indigo-950 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>Custom Learning Focus / Parent Prompt:</span>
              </label>
              <input
                type="text"
                value={learningFocusInput}
                onChange={(e) => setLearningFocusInput(e.target.value)}
                placeholder="e.g. Focus on mental math & bedtime routine"
                className="w-full px-3 py-2 rounded-xl border-2 border-indigo-950 text-xs font-bold text-indigo-950 bg-indigo-50/50 focus:bg-white"
              />

              <button
                onClick={handleSaveSettings}
                className="w-full py-2.5 bg-amber-400 hover:bg-amber-500 border-2 border-indigo-950 text-indigo-950 rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
              >
                {isSaved ? <CheckCircle2 className="w-4 h-4 text-indigo-950" /> : <Save className="w-4 h-4 text-indigo-950" />}
                <span>{isSaved ? 'Settings Saved!' : 'Save Parent Settings'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: AI Developmental Pedagogical Report */}
        <div className="max-w-5xl mx-auto bg-white p-6 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-5">
          <div className="flex items-center justify-between border-b-2 border-indigo-100 pb-4">
            <div>
              <h3 className="font-black text-indigo-950 text-base flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-indigo-600" />
                <span>AI Child Development Insight Report</span>
              </h3>
              <p className="text-xs text-indigo-900/60 font-bold">Uses recorded browser activity where available; AI-generated text depends on server configuration.</p>
            </div>

            <button
              onClick={fetchAIReport}
              disabled={isLoadingReport}
              className="px-3.5 py-2 rounded-xl border-2 border-indigo-950 bg-indigo-50 hover:bg-indigo-100 text-xs font-black text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
            >
              {isLoadingReport ? 'Refreshing Report...' : 'Refresh Insights'}
            </button>
          </div>

          {isLoadingReport ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-8 h-8 rounded-full border-4 border-amber-400 border-t-indigo-950 animate-spin mx-auto" />
              <p className="text-xs font-black text-indigo-950">Synthesizing educational insights...</p>
            </div>
          ) : reportData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs md:text-sm">
              <div className="space-y-4">
                <div className="bg-[#F0F4FF] p-4 rounded-2xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
                  <p className="font-black text-indigo-950 mb-1">Executive Summary:</p>
                  <p className="text-indigo-900 leading-relaxed font-medium">{reportData.summary}</p>
                </div>

                <div className="bg-emerald-100 p-4 rounded-2xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] text-indigo-950">
                  <p className="font-black mb-1.5 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-950" />
                    <span>Observed Key Strengths:</span>
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-indigo-900 font-bold">
                    {reportData.strengths?.map((s: string, idx: number) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-pink-100 p-4 rounded-2xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] text-indigo-950">
                  <p className="font-black mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-950" />
                    <span>Recommended Parent-Child Activities:</span>
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-indigo-900 font-bold">
                    {reportData.recommendedActivities?.map((act: string, idx: number) => (
                      <li key={idx}>{act}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-100 p-4 rounded-2xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] text-indigo-950">
                  <p className="font-black mb-1 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-600" />
                    <span>Emotional Wellbeing & Curiosity:</span>
                  </p>
                  <p className="text-indigo-900 font-medium">{reportData.emotionalWellbeingInsight}</p>
                  <p className="mt-2 text-[11px] font-black text-indigo-950 bg-amber-200/80 p-1.5 rounded-lg border border-amber-300">
                    🎯 Next Target Milestone: {reportData.nextMilestone}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
