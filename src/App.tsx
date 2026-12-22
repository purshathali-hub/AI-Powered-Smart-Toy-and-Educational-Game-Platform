

import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { AuthScreen } from './components/AuthScreen';
import { AuthUser, getCurrentUser, logoutUser, saveCurrentProfile } from './utils/auth';
import { SmartToyAvatar } from './components/SmartToyAvatar';
import { KidsAdventureHub } from './components/KidsAdventureHub';
import { ToyCompanionChat } from './components/ToyCompanionChat';
import { EducationalGames } from './components/EducationalGames';
import { StoryWeaver } from './components/StoryWeaver';
import { IoTSimulator } from './components/IoTSimulator';
import { ParentSafetyDashboard } from './components/ParentSafetyDashboard';
import { RewardsAndBadges } from './components/RewardsAndBadges';
import { LearnerProgress } from './components/LearnerProgress';
import { InitialAssessment } from './components/InitialAssessment';
import { getLearnerData } from './utils/learnerData';
import { recordLearningActivity } from './utils/learnerData';
import { ChildProfile, PhysicalToyState, TelemetryLog } from './types/toy';
import { playLevelUpFanfare, playRobotBeep, speakText, playClickSound, playChimeSuccess } from './utils/audio';
import { Sparkles, Heart, Zap, Radio, Smile, Music, Compass, Minimize2, Maximize2, Bot } from 'lucide-react';

export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [isParentView, setIsParentView] = useState(false);
  const [assessmentCompleted, setAssessmentCompleted] = useState(() => {
    const user = getCurrentUser();
    return user ? getLearnerData(user.id).assessment?.completed === true : false;
  });
  const [activeTab, setActiveTab] = useState<'hub' | 'companion' | 'games' | 'story' | 'iot_hub' | 'parent' | 'rewards' | 'progress'>('hub');
  const [activeGameSubTab, setActiveGameSubTab] = useState<any>('wheel_of_wonder');
  // Let learners collapse Lumi on any page to give the activity more room.
  const [isToyMinimized, setIsToyMinimized] = useState(false);
  const activeSecondsRef = useRef(0);
  const lastTickRef = useRef(Date.now());

  const [profile, setProfile] = useState<ChildProfile>(() => {
    const saved = getCurrentUser()?.profile;
    if (saved) return saved;
    return {
    name: 'Alex',
    age: 7,
    avatar: '🚀',
    learningFocus: 'STEM Curiosity & Math Foundations',
    dailyScreenTimeLimitMins: 60,
    screenTimeUsedMins: 28,
    bedtimeHour: 20,
    stars: 65,
    xp: 320,
    level: 3,
    unlockedSkins: ['classic_cyan', 'space_gold'],
    activeSkin: 'classic_cyan',
    unlockedHats: ['none', 'explorer_hat'],
    activeHat: 'explorer_hat'
    };
  });

  const [toyState, setToyState] = useState<PhysicalToyState>({
    connected: true,
    batteryLevel: 94,
    batteryVoltage: 4.12,
    wifiRssi: -42,
    temperatureC: 23.8,
    ledColor: '#38bdf8',
    ledPattern: 'pulse',
    oledEmotion: 'happy',
    isSpeaking: false,
    isListening: false,
    earLeftAngle: 90,
    earRightAngle: 90,
    headTilt: 0,
    touchHeadTriggered: false,
    hugSensorTriggered: false,
    micDecibels: 38,
    latencyMs: 135,
    firmwareVersion: 'CuriosityKingdom.OS v2.4',
    deviceName: 'Lumi-CuriosityKingdom-01'
  });

  const [telemetryLogs, setTelemetryLogs] = useState<TelemetryLog[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      type: 'cloud_sync',
      description: 'CuriosityKingdom.OS connected to Safe AI Cloud Brain (Gemini 3.7 Flash)'
    },
    {
      id: 'init-2',
      timestamp: new Date().toLocaleTimeString(),
      type: 'sensor',
      description: 'LiPo Battery Status: 4.12V (94% charged, normal temp 23.8°C)'
    }
  ]);

  const addTelemetry = (type: any, desc: string, data?: any) => {
    const newLog: TelemetryLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString(),
      type,
      description: desc,
      data
    };
    setTelemetryLogs(prev => [newLog, ...prev.slice(0, 49)]);
  };

  const updateToyState = (updates: Partial<PhysicalToyState>) => {
    setToyState(prev => ({ ...prev, ...updates }));
  };

  const updateProfile = (updates: Partial<ChildProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const recordProgressActivity = (subject: any, title: string, score: number, correct: boolean, difficulty: any, xpEarned: number, starsEarned: number, responseTimeSec = 0, hintsUsed = 0) => {
    if (!authUser) return;
    recordLearningActivity(authUser.id, { subject, activityType: 'game', title, score, correct, attempts: 1, responseTimeSec, hintsUsed, difficulty, xpEarned, starsEarned });
  };

  const addStars = (count: number) => {
    setProfile(prev => {
      const newStars = prev.stars + count;
      return { ...prev, stars: newStars };
    });
  };

  const addXP = (count: number) => {
    setProfile(prev => {
      const newXP = prev.xp + count;
      const calculatedLevel = Math.floor(newXP / 150) + 1;
      if (calculatedLevel > prev.level) {
        playLevelUpFanfare();
        updateToyState({ oledEmotion: 'celebrating', action: 'dance', ledColor: '#f59e0b' });
        speakText(`Level Up! ${prev.name} reached Level ${calculatedLevel}!`, { pitch: 1.3 });
      }
      return { ...prev, xp: newXP, level: calculatedLevel };
    });
  };

  const handlePetHead = () => {
    playRobotBeep('high');
    updateToyState({
      oledEmotion: 'giggling',
      ledColor: '#ec4899',
      action: 'wiggle_ears'
    });
    addTelemetry('sensor', `Capacitive Head Touch sensor triggered by ${profile.name}`);
    speakText(`Hehe! That tickles, ${profile.name}! You are the best explorer!`, { pitch: 1.35 });
  };

  useEffect(() => {
    if (authUser) saveCurrentProfile(profile);
  }, [profile, authUser]);
  // Track active learner playtime across the platform.
useEffect(() => {
  if (!authUser || isParentView) return;

  lastTickRef.current = Date.now();

  const trackPlaytime = () => {
    if (document.hidden) {
      lastTickRef.current = Date.now();
      return;
    }

    const now = Date.now();
    const elapsedSeconds = Math.floor((now - lastTickRef.current) / 1000);
    lastTickRef.current = now;

    if (elapsedSeconds <= 0) return;

    activeSecondsRef.current += elapsedSeconds;

    if (activeSecondsRef.current >= 60) {
      const completedMinutes = Math.floor(activeSecondsRef.current / 60);
      activeSecondsRef.current %= 60;

      setProfile(prev => ({
        ...prev,
        screenTimeUsedMins: prev.screenTimeUsedMins + completedMinutes
      }));
    }
  };

  const interval = window.setInterval(trackPlaytime, 1000);

  const handleVisibilityChange = () => {
    lastTickRef.current = Date.now();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    window.clearInterval(interval);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}, [authUser, isParentView]);

  const handleAuthenticated = (user: AuthUser, destination: 'learner' | 'parent' = 'learner') => {
    setAuthUser(user);
    setProfile(user.profile);
    setIsParentView(destination === 'parent');
    setAssessmentCompleted(getLearnerData(user.id).assessment?.completed === true);
    setActiveTab(destination === 'parent' ? 'parent' : 'hub');
  };

const handleLogout = () => {
  if (authUser && !isParentView) {
    const elapsedSeconds = document.hidden
      ? 0
      : Math.floor((Date.now() - lastTickRef.current) / 1000);

    const totalSeconds = activeSecondsRef.current + elapsedSeconds;
    const completedMinutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    const updatedProfile = {
      ...profile,
      screenTimeUsedMins: profile.screenTimeUsedMins + completedMinutes
    };

    // Save the final profile before clearing the login.
    saveCurrentProfile(updatedProfile);

    // Preserve leftover seconds for this learner.
    localStorage.setItem(
      `curiosity_kingdom_playtime_remainder_${authUser.id}`,
      String(remainingSeconds)
    );

    setProfile(updatedProfile);
  }

  activeSecondsRef.current = 0;
  logoutUser();
  setAuthUser(null);
  setIsParentView(false);
  setAssessmentCompleted(false);
};
// Restore saved playtime seconds for the current learner.
useEffect(() => {
  if (!authUser) {
    activeSecondsRef.current = 0;
    return;
  }

  const remainderKey = `curiosity_kingdom_playtime_remainder_${authUser.id}`;
  const savedRemainder = localStorage.getItem(remainderKey);

  activeSecondsRef.current = savedRemainder
    ? Math.max(0, Number(savedRemainder) || 0)
    : 0;

  localStorage.removeItem(remainderKey);
  lastTickRef.current = Date.now();
}, [authUser?.id]);

  useEffect(() => {
    if (!authUser || typeof window === 'undefined') return;
    const refreshAssessmentState = (event: Event) => {
      const customEvent = event as CustomEvent<{ userId?: string }>;
      if (customEvent.detail?.userId && customEvent.detail.userId !== authUser.id) return;
      setAssessmentCompleted(getLearnerData(authUser.id).assessment?.completed === true);
    };
    window.addEventListener('curiosity-learner-data-updated', refreshAssessmentState);
    return () => window.removeEventListener('curiosity-learner-data-updated', refreshAssessmentState);
  }, [authUser]);

  const handleHugBody = () => {
    playRobotBeep('mid');
    updateToyState({
      oledEmotion: 'happy',
      ledColor: '#38bdf8',
      action: 'dance'
    });
    addTelemetry('sensor', `Chest Hug Pressure sensor triggered by ${profile.name}`);
    speakText(`Big warm hug! My heart circuits are glowing!`, { pitch: 1.3 });
  };

  if (!authUser) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  if (isParentView) {
    return (
      <div className="min-h-screen bg-[#F0F4FF] p-3 sm:p-6 text-indigo-950">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 mb-5">
          <div><p className="text-xs font-black uppercase tracking-wider text-indigo-500">Curiosity Kingdom</p><h1 className="text-2xl font-black">Parent Portal</h1></div>
          <button type="button" onClick={handleLogout} className="rounded-xl border-2 border-indigo-950 bg-amber-300 px-4 py-2 font-black shadow-[2px_2px_0px_0px_#1e1b4b]">Logout</button>
        </div>
        <div className="max-w-7xl mx-auto min-h-[75vh]">
          <ParentSafetyDashboard userId={authUser.id} profile={profile} onUpdateProfile={updateProfile} toyState={toyState} />
        </div>
      </div>
    );
  }

  if (!assessmentCompleted) {
    return (
      <div id="smart-toy-platform-root" className="min-h-screen bg-[#F0F4FF] flex flex-col font-sans text-indigo-950">
        <div className="max-w-4xl w-full mx-auto p-4 sm:p-8 flex-1">
          <div className="flex items-center justify-between mb-5">
            <div><p className="text-[10px] font-black uppercase tracking-wider text-indigo-500">Curiosity Kingdom</p><h1 className="text-2xl font-black text-indigo-950">Build Your Learner Profile</h1></div>
            <div className="bg-amber-300 border-2 border-indigo-950 rounded-xl px-3 py-2 text-xs font-black">Age {profile.age}</div>
          </div>
          <InitialAssessment userId={authUser.id} profile={profile} onComplete={() => { setAssessmentCompleted(true); setActiveTab('hub'); }} />
        </div>
      </div>
    );
  }

  return (
    <div id="smart-toy-platform-root" className="min-h-screen bg-[#F0F4FF] flex flex-col font-sans text-indigo-950 selection:bg-amber-200">

      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={profile}
        toyState={toyState}
        onLogout={handleLogout}
      />


      <button
        type="button"
        onClick={() => setIsToyMinimized((minimized) => !minimized)}
        aria-pressed={isToyMinimized}
        aria-label={isToyMinimized ? 'Show Lumi robot panel' : 'Minimize Lumi robot panel'}
        title={isToyMinimized ? 'Show Lumi robot' : 'Minimize Lumi robot'}
        className="fixed right-4 top-[5.25rem] z-50 inline-flex items-center gap-2 rounded-full border-2 border-indigo-950 bg-amber-300 px-3 py-2 text-xs font-black text-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
      >
        {isToyMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
        <span>{isToyMinimized ? 'Show Lumi' : 'Minimize Lumi'}</span>
      </button>

      <main className={`flex-1 w-full mx-auto p-3 sm:p-5 grid grid-cols-1 ${isToyMinimized ? 'max-w-none' : 'max-w-7xl lg:grid-cols-12'} gap-5 items-start`}>

        {!isToyMinimized && <aside className="lg:col-span-4 flex flex-col gap-4 sticky top-24">

          <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 flex flex-col items-center justify-center relative overflow-hidden">

            <div
              className="absolute -top-12 left-1/2 -translate-x-1/2 w-44 h-44 rounded-full filter blur-2xl opacity-20 pointer-events-none transition-colors duration-700"
              style={{ backgroundColor: toyState.ledColor }}
            />


            <div className="w-full flex items-center justify-between text-xs text-indigo-950 mb-2 z-10">
              <div className="flex items-center gap-1.5 font-black text-indigo-950">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-indigo-950 animate-pulse" />
                <span className="tracking-tight">Lumi @ Curiosity Kingdom</span>
              </div>
              <span className="bg-amber-300 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full font-mono text-[10px] font-black shadow-[1px_1px_0px_0px_#1e1b4b]">
                {toyState.firmwareVersion}
              </span>
            </div>


            <div className="py-2">
              <SmartToyAvatar
                emotion={toyState.oledEmotion}
                ledColor={toyState.ledColor}
                action={toyState.action || 'nod'}
                isSpeaking={toyState.isSpeaking}
                isListening={toyState.isListening}
                earLeftAngle={toyState.earLeftAngle}
                earRightAngle={toyState.earRightAngle}
                activeHat={profile.activeHat}
                activeSkin={profile.activeSkin}
                batteryLevel={toyState.batteryLevel}
                wifiConnected={toyState.connected}
                onPetHead={handlePetHead}
                onHugBody={handleHugBody}
                size="md"
              />
            </div>


            <div className="w-full grid grid-cols-2 gap-2 mt-3 pt-3 border-t-2 border-indigo-100 z-10">
              <button
                id="toy-pet-head-btn"
                onClick={handlePetHead}
                className="py-2 px-2.5 rounded-xl bg-pink-200 hover:bg-pink-300 border-2 border-indigo-950 text-indigo-950 text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <span>💆</span>
                <span>Pet Head</span>
              </button>

              <button
                id="toy-hug-belly-btn"
                onClick={handleHugBody}
                className="py-2 px-2.5 rounded-xl bg-sky-200 hover:bg-sky-300 border-2 border-indigo-950 text-indigo-950 text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-400" />
                <span>Hug Lumi</span>
              </button>
            </div>


            <div className="w-full grid grid-cols-3 gap-1.5 mt-2 z-10">
              <button
                onClick={() => {
                  playRobotBeep('high');
                  updateToyState({ oledEmotion: 'celebrating', action: 'dance', ledColor: '#f59e0b' });
                  speakText("Woohoo! Dance party time!", { pitch: 1.35 });
                }}
                className="py-1.5 px-1 rounded-lg bg-amber-200 hover:bg-amber-300 border border-indigo-950 text-[10px] font-black text-indigo-950 flex items-center justify-center gap-1 shadow-[1px_1px_0px_0px_#1e1b4b]"
                title="Dance Party"
              >
                <span>💃</span>
                <span>Dance</span>
              </button>

              <button
                onClick={() => {
                  playRobotBeep('mid');
                  updateToyState({ oledEmotion: 'curious', action: 'wiggle_ears', ledColor: '#ec4899' });
                  speakText("Wiggle wiggle! My antenna ears are picking up star signals!", { pitch: 1.35 });
                }}
                className="py-1.5 px-1 rounded-lg bg-purple-200 hover:bg-purple-300 border border-indigo-950 text-[10px] font-black text-indigo-950 flex items-center justify-center gap-1 shadow-[1px_1px_0px_0px_#1e1b4b]"
                title="Wiggle Ears"
              >
                <span>👂</span>
                <span>Wiggle</span>
              </button>

              <button
                onClick={() => {
                  playClickSound();
                  const jokes = [
                    "Why did the math book look sad? Because it had too many problems! Hehehe!",
                    "What is a robot's favorite snack? Micro-chips and dip! Beep boop!",
                    "Why do birds fly south for winter? Because walking would take too long!"
                  ];
                  const pick = jokes[Math.floor(Math.random() * jokes.length)];
                  updateToyState({ oledEmotion: 'giggling', action: 'dance', ledColor: '#10b981' });
                  speakText(pick, { pitch: 1.35 });
                }}
                className="py-1.5 px-1 rounded-lg bg-emerald-200 hover:bg-emerald-300 border border-indigo-950 text-[10px] font-black text-indigo-950 flex items-center justify-center gap-1 shadow-[1px_1px_0px_0px_#1e1b4b]"
                title="Tell a Silly Joke"
              >
                <span>😂</span>
                <span>Joke</span>
              </button>
            </div>
          </div>


          <div className="bg-indigo-950 text-white rounded-2xl border-2 border-indigo-950 p-4 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl bg-amber-400 p-1.5 rounded-xl border border-indigo-950 shadow-[2px_2px_0px_0px_#000]">{profile.avatar}</span>
                <div>
                  <h3 className="font-black text-xs text-amber-300">{profile.name}'s Explorer Passport</h3>
                  <p className="text-[10px] text-indigo-200 font-bold">Level {profile.level} Space Cadet</p>
                </div>
              </div>
              <div className="text-right bg-amber-400 text-indigo-950 border border-indigo-950 px-2 py-1 rounded-xl shadow-[2px_2px_0px_0px_#000]">
                <span className="text-xs font-mono font-black">{profile.xp} XP</span>
              </div>
            </div>


            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-indigo-200 font-bold">
                <span>Next Rank: Level {profile.level + 1}</span>
                <span>{profile.xp % 150} / 150 XP</span>
              </div>
              <div className="w-full h-3 bg-indigo-900 border border-indigo-800 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-500 shadow-xs"
                  style={{ width: `${((profile.xp % 150) / 150) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </aside>}


        <section className={`${isToyMinimized ? 'w-full' : 'lg:col-span-8'} h-[calc(100vh-140px)] min-h-[580px] flex flex-col`}>
          {activeTab === 'hub' && (
            <KidsAdventureHub
              profile={profile}
              toyState={toyState}
              onNavigateTab={(tab, gameSubTab) => {
                if (gameSubTab) setActiveGameSubTab(gameSubTab);
                setActiveTab(tab);
              }}
              onUpdateToyState={updateToyState}
              onAddStars={addStars}
              onAddXP={addXP}
              onAddTelemetry={addTelemetry}
            />
          )}

          {activeTab === 'progress' && (
            <LearnerProgress userId={authUser.id} profile={profile} onUpdateProfile={updateProfile} onNavigateToGames={() => setActiveTab('games')} />
          )}

          {activeTab === 'companion' && (
            <ToyCompanionChat
              profile={profile}
              toyState={toyState}
              onUpdateToyState={updateToyState}
              onAddStars={addStars}
              onAddTelemetry={addTelemetry}
            />
          )}

          {activeTab === 'games' && (
            <EducationalGames
              userId={authUser.id}
              profile={profile}
              toyState={toyState}
              initialGameMode={activeGameSubTab}
              onUpdateToyState={updateToyState}
              onAddStars={addStars}
              onAddXP={addXP}
              onAddTelemetry={addTelemetry}
              onRecordActivity={recordProgressActivity}
            />
          )}

          {activeTab === 'story' && (
            <StoryWeaver
              profile={profile}
              toyState={toyState}
              onUpdateToyState={updateToyState}
              onAddStars={addStars}
              onAddTelemetry={addTelemetry}
            />
          )}

          {activeTab === 'iot_hub' && (
            <IoTSimulator
              toyState={toyState}
              onUpdateToyState={updateToyState}
              telemetryLogs={telemetryLogs}
              onAddTelemetry={addTelemetry}
            />
          )}

          {activeTab === 'parent' && (
            <ParentSafetyDashboard
              userId={authUser.id}
              profile={profile}
              onUpdateProfile={updateProfile}
              toyState={toyState}
            />
          )}

          {activeTab === 'rewards' && (
            <RewardsAndBadges
              profile={profile}
              onUpdateProfile={updateProfile}
              toyState={toyState}
              onUpdateToyState={updateToyState}
            />
          )}
        </section>
      </main>
    </div>
  );
}
