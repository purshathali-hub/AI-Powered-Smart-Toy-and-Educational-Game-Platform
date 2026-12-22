import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  Gamepad2,
  BookOpen,
  Sparkles,
  Award,
  Star,
  Zap,
  Volume2,
  Play,
  Lightbulb,
  Headphones,
  CheckCircle2,
  Heart,
  Smile,
  ArrowRight,
  HelpCircle,
  Flame,
  Radio
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ChildProfile, PhysicalToyState } from '../types/toy';
import {
  playChimeSuccess,
  playClickSound,
  playLevelUpFanfare,
  playRobotBeep,
  playSafariSound,
  speakText,
  stopSpeaking
} from '../utils/audio';

interface KidsAdventureHubProps {
  profile: ChildProfile;
  toyState: PhysicalToyState;
  onNavigateTab: (tab: 'hub' | 'companion' | 'games' | 'story' | 'iot_hub' | 'parent' | 'rewards', gameSubTab?: string) => void;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
  onAddStars: (count: number) => void;
  onAddXP: (count: number) => void;
  onAddTelemetry: (type: any, desc: string, data?: any) => void;
}

export const KidsAdventureHub: React.FC<KidsAdventureHubProps> = ({
  profile,
  toyState,
  onNavigateTab,
  onUpdateToyState,
  onAddStars,
  onAddXP,
  onAddTelemetry
}) => {
  // Curiosity questions bank
  const curiosityQuestions = [
    {
      id: 'rainbow_colors',
      emoji: '🌈',
      question: 'Why do rainbows have 7 bright colors?',
      tag: 'Optics & Sunlight',
      color: 'bg-amber-100 hover:bg-amber-200 border-amber-400',
      shortAnswer: 'Sunlight looks white, but it is actually a rainbow mixture of 7 colors! When raindrops act like tiny glass prisms, they bend sunlight and split it into red, orange, yellow, green, blue, indigo, and violet!',
      sound: 'magic'
    },
    {
      id: 'whale_sing',
      emoji: '🐋',
      question: 'How do giant whales talk underwater?',
      tag: 'Ocean Acoustics',
      color: 'bg-sky-100 hover:bg-sky-200 border-sky-400',
      shortAnswer: 'Whales make low-frequency songs that rumble through the ocean water for thousands of miles! Water carries sound four times faster than air!',
      sound: 'whale'
    },
    {
      id: 'volcano_magma',
      emoji: '🌋',
      question: 'Why do volcanoes shoot hot lava?',
      tag: 'Earth Geology',
      color: 'bg-rose-100 hover:bg-rose-200 border-rose-400',
      shortAnswer: 'Deep under Earth’s surface, it gets so hot that solid rocks melt into bubbly liquid rock called magma. Gas bubbles push the magma up until it bursts out like soda pop!',
      sound: 'rocket'
    },
    {
      id: 'ant_strength',
      emoji: '🐜',
      question: 'How can tiny ants lift 50 times their weight?',
      tag: 'Animal Physics',
      color: 'bg-emerald-100 hover:bg-emerald-200 border-emerald-400',
      shortAnswer: 'Ants have super strong external skeletons (exoskeletons) and thick muscle fibers compared to their light weight, giving them superhero lifting strength!',
      sound: 'magic'
    },
    {
      id: 'stars_twinkle',
      emoji: '✨',
      question: 'Why do stars twinkle in the night sky?',
      tag: 'Space Astronomy',
      color: 'bg-purple-100 hover:bg-purple-200 border-purple-400',
      shortAnswer: 'Starlight travels millions of miles peacefully in space, but when it enters Earth’s moving air blanket (atmosphere), the shifting winds bend the beam of light, making it twinkle!',
      sound: 'laser'
    },
    {
      id: 'dolphin_clicks',
      emoji: '🐬',
      question: 'How do dolphins see with their ears?',
      tag: 'Animal Sonar',
      color: 'bg-cyan-100 hover:bg-cyan-200 border-cyan-400',
      shortAnswer: 'Dolphins make clicking ultrasound noises that bounce off underwater rocks and fish like an echo radar, painting a 3D picture in their brain!',
      sound: 'dolphin'
    }
  ];

  const [activeCuriosity, setActiveCuriosity] = useState<typeof curiosityQuestions[0] | null>(null);
  const [answeredCuriosities, setAnsweredCuriosities] = useState<string[]>([]);
  const [dailyTriviaAnswered, setDailyTriviaAnswered] = useState(false);
  const [dailyTriviaSelected, setDailyTriviaSelected] = useState<number | null>(null);

  // Daily Quick Trivia Challenge
  const dailyTrivia = {
    question: 'Which planet in our solar system has the largest volcano (Olympus Mons)?',
    options: ['Mars (The Red Planet)', 'Earth (Our Home)', 'Venus (Cloudy Planet)', 'Mercury (Small Planet)'],
    correctIndex: 0,
    explanation: 'Olympus Mons on Mars is a giant shield volcano nearly 3 times taller than Mount Everest!',
    rewardStars: 10
  };

  const handleCuriosityClick = (item: typeof curiosityQuestions[0]) => {
    playClickSound();
    setActiveCuriosity(item);
    playSafariSound(item.sound);

    if (!answeredCuriosities.includes(item.id)) {
      setAnsweredCuriosities(prev => [...prev, item.id]);
      onAddStars(3);
      onAddXP(15);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
      onAddTelemetry('cloud_sync', `Curiosity Explored: "${item.question}" (+3 stars)`);
    }

    onUpdateToyState({
      oledEmotion: 'curious',
      ledColor: '#f59e0b',
      action: 'wiggle_ears'
    });

    speakText(`${item.question}! ${item.shortAnswer}`, { pitch: 1.3 });
  };

  const handleDailyTriviaChoice = (optIdx: number) => {
    if (dailyTriviaAnswered) return;
    setDailyTriviaSelected(optIdx);
    setDailyTriviaAnswered(true);

    if (optIdx === dailyTrivia.correctIndex) {
      playChimeSuccess();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      onAddStars(dailyTrivia.rewardStars);
      onAddXP(35);
      onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#10b981', action: 'dance' });
      speakText(`Bingo! That is correct! ${dailyTrivia.explanation}`, { pitch: 1.3 });
      onAddTelemetry('cloud_sync', `Daily Knowledge Trivia Solved Correctly! (+${dailyTrivia.rewardStars} stars)`);
    } else {
      playRobotBeep('low');
      onUpdateToyState({ oledEmotion: 'encouraging', ledColor: '#f59e0b', action: 'nod' });
      speakText(`Great try! The right answer is ${dailyTrivia.options[dailyTrivia.correctIndex]}. ${dailyTrivia.explanation}`, { pitch: 1.25 });
    }
  };

  const gameWorlds = [
    {
      id: 'comet_video_lessons',
      title: '☄️ Cosmic Comet Video Lessons',
      subtitle: 'Watch Animated Space Videos & Take Video Quizzes',
      category: 'Astronomy & Physics',
      color: 'bg-gradient-to-r from-sky-400 to-amber-300',
      badge: 'Video Lesson + Quiz',
      iconEmoji: '🎬',
      action: () => onNavigateTab('games', 'comet_video_lessons')
    },
    {
      id: 'wheel_of_wonder',
      title: '🎡 Wheel of Wonder',
      subtitle: 'Spin & Discover Science Secrets',
      category: 'Curiosity & Nature',
      color: 'bg-amber-400',
      badge: 'Daily Spin + Quiz',
      iconEmoji: '🎡',
      action: () => onNavigateTab('games', 'wheel_of_wonder')
    },
    {
      id: 'math_island',
      title: '🏝️ Math Island Quests',
      subtitle: 'Solve Fun Crystal Math Riddles',
      category: 'STEM & Arithmetic',
      color: 'bg-sky-400',
      badge: 'Adaptive Levels',
      iconEmoji: '💎',
      action: () => onNavigateTab('games', 'math_island')
    },
    {
      id: 'word_wizard',
      title: '🧙 Word Wizard Lab',
      subtitle: 'Unscramble Letters & Spell Words',
      category: 'Phonics & Language',
      color: 'bg-purple-300',
      badge: 'Tile Manipulatives',
      iconEmoji: '🪄',
      action: () => onNavigateTab('games', 'word_wizard')
    },
    {
      id: 'code_bot',
      title: '🤖 Junior Code Bot',
      subtitle: 'Sequence Steps to Guide Lumi',
      category: 'Logic & Coding',
      color: 'bg-emerald-300',
      badge: 'Visual Block Path',
      iconEmoji: '🧩',
      action: () => onNavigateTab('games', 'code_bot')
    },
    {
      id: 'science_lab',
      title: '🔬 Planetary Gravity Lab',
      subtitle: 'Test Gravity on Moon, Mars & Jupiter',
      category: 'Physics & Space',
      color: 'bg-pink-300',
      badge: 'Live Physics',
      iconEmoji: '🪐',
      action: () => onNavigateTab('games', 'science_lab')
    },
    {
      id: 'sound_safari',
      title: '🎧 Sound Safari Acoustics',
      subtitle: 'Synthesize Animal & Rocket Sounds',
      category: 'Sound Waves & Audio',
      color: 'bg-orange-300',
      badge: 'Audio Synth Lab',
      iconEmoji: '🦁',
      action: () => onNavigateTab('games', 'sound_safari')
    },
    {
      id: 'story_weaver',
      title: '📖 Magic Story Weaver',
      subtitle: 'Co-Create Illustrated Tales with Lumi',
      category: 'Creative Storytelling',
      color: 'bg-indigo-300',
      badge: 'AI Bedtime Stories',
      iconEmoji: '🦄',
      action: () => onNavigateTab('story')
    },
    {
      id: 'companion_chat',
      title: '🤖 Talk to Lumi Robot',
      subtitle: 'Ask Any Voice Question & Chat',
      category: 'Voice AI Companion',
      color: 'bg-yellow-300',
      badge: 'Real Voice & Speech',
      iconEmoji: '💬',
      action: () => onNavigateTab('companion')
    }
  ];

  return (
    <div id="kids-adventure-hub-container" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">
      {/* Top Playful Header Banner */}
      <div className="px-5 py-4 bg-gradient-to-r from-amber-300 via-sky-300 to-pink-300 border-b-2 border-indigo-950 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white border-2 border-indigo-950 text-indigo-950 flex items-center justify-center text-2xl font-black shadow-[2px_2px_0px_0px_#1e1b4b]">
            🏰
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-indigo-950 text-base md:text-xl tracking-tight">
                🏰 Curiosity Kingdom — {profile.name}’s Adventure!
              </h2>
              <span className="bg-amber-400 text-indigo-950 border border-indigo-950 px-2.5 py-0.5 rounded-full text-xs font-black shadow-[1px_1px_0px_0px_#1e1b4b]">
                Level {profile.level} Explorer 🌟
              </span>
            </div>
            <p className="text-xs text-indigo-950/80 font-bold">
              Play fun games, discover fascinating world secrets, and earn star rewards!
            </p>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playClickSound();
              onNavigateTab('games', 'comet_video_lessons');
            }}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-amber-400 hover:opacity-90 text-indigo-950 border-2 border-indigo-950 font-black text-xs shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
          >
            <span>☄️ Comet Video Lessons</span>
            <span className="bg-amber-300 text-indigo-950 border border-indigo-950 text-[9px] px-1 py-0.2 rounded-full font-black">NEW</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              onNavigateTab('games', 'wheel_of_wonder');
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 border-2 border-indigo-950 font-black text-xs shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Spin Wonder Wheel</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              onNavigateTab('companion');
            }}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-950 border-2 border-indigo-950 font-black text-xs shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Ask Lumi Anything</span>
          </button>
        </div>
      </div>

      {/* Main Content Scroll Viewport */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC] space-y-6">
        {/* 1. BIG FEATURED DAILY KNOWLEDGE TRIVIA CARD */}
        <div className="bg-indigo-950 text-white rounded-2xl border-2 border-indigo-950 p-5 md:p-6 shadow-[4px_4px_0px_0px_#1e1b4b] relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-800 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl bg-amber-400 p-2 rounded-xl border border-indigo-950 text-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]">
                🎯
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-indigo-900 px-2 py-0.5 rounded border border-indigo-700">
                  Daily Knowledge Challenge
                </span>
                <h3 className="font-black text-white text-base md:text-lg">Space Explorer Science Quest</h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-300 bg-amber-400/20 border border-amber-300/40 px-3 py-1 rounded-xl">
                Reward: +10 Stars & +35 XP
              </span>
              <button
                onClick={() => speakText(`${dailyTrivia.question}`, { pitch: 1.3 })}
                className="p-2 rounded-xl bg-amber-400 text-indigo-950 hover:bg-amber-500 border border-white shadow-[1px_1px_0px_0px_#ffffff] cursor-pointer"
                title="Listen to question"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="font-bold text-sm md:text-base text-indigo-100 mb-4">{dailyTrivia.question}</p>

          {/* 4 Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dailyTrivia.options.map((opt, idx) => {
              const isSelected = dailyTriviaSelected === idx;
              const isCorrect = idx === dailyTrivia.correctIndex;

              let btnStyle = 'bg-indigo-900 hover:bg-indigo-800 border-indigo-700 text-white';
              if (dailyTriviaAnswered) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-400 text-indigo-950 font-black border-white shadow-[2px_2px_0px_0px_#ffffff]';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-500 text-white font-bold border-white';
                } else {
                  btnStyle = 'bg-indigo-950/60 border-indigo-900 opacity-50 text-indigo-300';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={dailyTriviaAnswered}
                  onClick={() => handleDailyTriviaChoice(idx)}
                  className={`p-3.5 rounded-xl border-2 text-xs md:text-sm font-black text-left flex items-center justify-between transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {dailyTriviaAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-indigo-950 ml-2 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {dailyTriviaAnswered && (
            <div className="mt-4 p-3.5 bg-white/10 border border-white/20 rounded-xl text-xs text-indigo-100 font-medium flex items-center justify-between gap-3">
              <div>
                <span className="font-black text-amber-300">Lumi’s Explanation: </span>
                {dailyTrivia.explanation}
              </div>
              <button
                onClick={() => onNavigateTab('games', 'wheel_of_wonder')}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-indigo-950 font-black text-xs flex-shrink-0 hover:bg-amber-500 cursor-pointer"
              >
                Play More Games →
              </button>
            </div>
          )}
        </div>

        {/* 2. PLAY & KNOWLEDGE WORLDS GRID */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-indigo-950" />
              <h3 className="font-black text-indigo-950 text-base md:text-lg">Featured Game & Learning Worlds</h3>
            </div>
            <span className="text-xs font-bold text-indigo-900/60">Choose an activity to start playing</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {gameWorlds.map((game) => (
              <div
                key={game.id}
                onClick={game.action}
                className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] p-4 flex flex-col justify-between transition-all hover:-translate-y-1 hover:shadow-[5px_5px_0px_0px_#1e1b4b] cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl p-2 rounded-xl bg-indigo-50 border border-indigo-950 group-hover:scale-110 transition-transform">
                      {game.iconEmoji}
                    </span>
                    <span className="text-[10px] font-black bg-amber-200 border border-indigo-950 px-2 py-0.5 rounded-md text-indigo-950">
                      {game.badge}
                    </span>
                  </div>
                  <h4 className="font-black text-indigo-950 text-sm md:text-base group-hover:text-sky-600 transition-colors">
                    {game.title}
                  </h4>
                  <p className="text-xs text-indigo-900/70 font-medium mt-1 leading-snug">
                    {game.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-indigo-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-indigo-900/50 uppercase">{game.category}</span>
                  <div className="w-7 h-7 rounded-xl bg-amber-400 border border-indigo-950 text-indigo-950 flex items-center justify-center font-black text-xs shadow-[1px_1px_0px_0px_#1e1b4b] group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. CURIOSITY VAULT: "WHY? HOW? WHAT IF?" */}
        <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-indigo-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl p-1.5 bg-amber-300 rounded-xl border border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
                💡
              </span>
              <div>
                <h3 className="font-black text-indigo-950 text-base md:text-lg">
                  Curiosity Vault: "Why, How & What If?"
                </h3>
                <p className="text-xs text-indigo-900/60 font-bold">
                  Tap any mystery question below to hear Lumi explain it out loud with sound effects (+3 Stars each!)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-black text-indigo-950 bg-sky-200 border-2 border-indigo-950 px-3 py-1 rounded-xl shadow-[2px_2px_0px_0px_#1e1b4b]">
              <Sparkles className="w-3.5 h-3.5 text-indigo-950" />
              <span>{answeredCuriosities.length} / {curiosityQuestions.length} Explored</span>
            </div>
          </div>

          {/* Curiosity Questions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {curiosityQuestions.map((item) => {
              const isExplored = answeredCuriosities.includes(item.id);
              const isCurrent = activeCuriosity?.id === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleCuriosityClick(item)}
                  className={`p-4 rounded-xl border-2 border-indigo-950 text-left transition-all cursor-pointer flex flex-col justify-between active:translate-x-0.5 active:translate-y-0.5 ${
                    isCurrent
                      ? 'bg-amber-300 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                      : isExplored
                      ? 'bg-emerald-50 hover:bg-emerald-100 shadow-[2px_2px_0px_0px_#1e1b4b]'
                      : 'bg-white hover:bg-indigo-50 shadow-[2px_2px_0px_0px_#1e1b4b]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{item.emoji}</span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-white border border-indigo-950 text-indigo-950">
                        {item.tag}
                      </span>
                    </div>
                    <h4 className="font-black text-xs md:text-sm text-indigo-950 leading-snug">{item.question}</h4>
                  </div>

                  <div className="mt-3 pt-2 border-t border-indigo-950/10 flex items-center justify-between text-[11px] font-black text-indigo-900/70">
                    <span className="flex items-center gap-1">
                      {isExplored ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Explored (+3 ⭐)</span>
                        </>
                      ) : (
                        <span>Tap to discover</span>
                      )}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-indigo-950" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Curiosity Expanded Answer Box */}
          {activeCuriosity && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 md:p-5 rounded-2xl bg-amber-100 border-2 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{activeCuriosity.emoji}</span>
                  <h4 className="font-black text-indigo-950 text-sm md:text-base">{activeCuriosity.question}</h4>
                </div>
                <button
                  onClick={() => speakText(`${activeCuriosity.shortAnswer}`, { pitch: 1.3 })}
                  className="px-3 py-1 rounded-xl bg-white hover:bg-amber-200 border-2 border-indigo-950 text-xs font-black text-indigo-950 flex items-center gap-1 shadow-[1px_1px_0px_0px_#1e1b4b] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Replay Voice</span>
                </button>
              </div>

              <p className="text-xs md:text-sm text-indigo-950 font-medium leading-relaxed">
                {activeCuriosity.shortAnswer}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
