import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  RotateCcw,
  Compass,
  Heart,
  Moon,
  Sun,
  Award
} from 'lucide-react';
import { ChildProfile, PhysicalToyState } from '../types/toy';
import { playClickSound, playLevelUpFanfare, playRobotBeep, speakText, stopSpeaking } from '../utils/audio';

interface StoryWeaverProps {
  profile: ChildProfile;
  toyState: PhysicalToyState;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
  onAddStars: (count: number) => void;
  onAddTelemetry: (type: any, desc: string, data?: any) => void;
}

interface StoryChapterData {
  title: string;
  chapterNumber: number;
  isEnding: boolean;
  storyText: string;
  illustrationPromptDesc: string;
  toyReaction: {
    emotion: 'happy' | 'curious' | 'celebrating' | 'thinking' | 'sleepy' | 'encouraging';
    ledColor: string;
    soundEffect: string;
  };
  choices: Array<{
    id: string;
    label: string;
    emoji: string;
  }>;
  moralLesson?: string;
}

export const StoryWeaver: React.FC<StoryWeaverProps> = ({
  profile,
  toyState,
  onUpdateToyState,
  onAddStars,
  onAddTelemetry
}) => {
  const [selectedTheme, setSelectedTheme] = useState('Enchanted Starlight Forest');
  const [heroName, setHeroName] = useState(profile.name);
  const [companionName] = useState('Lumi the Smart Robot');
  const [isStoryStarted, setIsStoryStarted] = useState(false);
  const [currentChapterNum, setCurrentChapterNum] = useState(1);
  const [choiceHistory, setChoiceHistory] = useState<string[]>([]);
  const [currentChapter, setCurrentChapter] = useState<StoryChapterData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);

  const storyThemes = [
    { id: 'Enchanted Starlight Forest', name: 'Enchanted Starlight Forest', icon: '🌲', color: 'from-emerald-500 to-teal-700' },
    { id: 'Galaxy Space Station Mystery', name: 'Galaxy Space Station Mystery', icon: '🚀', color: 'from-indigo-600 to-purple-800' },
    { id: 'Friendly Ocean Coral Reef', name: 'Friendly Ocean Coral Reef', icon: '🐬', color: 'from-cyan-500 to-blue-700' },
    { id: 'Gentle Bedtime Dream Safari', name: 'Gentle Bedtime Dream Safari', icon: '🌙', color: 'from-purple-600 to-indigo-900' }
  ];

  const handleStartStory = async () => {
    playClickSound();
    setIsStoryStarted(true);
    setCurrentChapterNum(1);
    setChoiceHistory([]);
    loadChapter(1, []);
  };

  const loadChapter = async (chapNum: number, history: string[]) => {
    setIsLoading(true);
    stopSpeaking();
    setIsNarrating(false);

    try {
      const res = await fetch('/api/toy/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: heroName,
          age: profile.age,
          theme: selectedTheme,
          hero: heroName,
          companion: companionName,
          choiceHistory: history,
          currentChapter: chapNum
        })
      });

      if (!res.ok) throw new Error('Story generation error');
      const data: StoryChapterData = await res.json();
      setCurrentChapter(data);

      // React physical smart toy
      onUpdateToyState({
        oledEmotion: data.toyReaction.emotion || 'curious',
        ledColor: data.toyReaction.ledColor || '#a855f7',
        action: 'glow_softly'
      });

      onAddTelemetry('cloud_sync', `Story Chapter ${chapNum} generated: "${data.title}"`);

      // Auto narrate
      handleToggleNarration(data.storyText);
    } catch (e) {
      console.error(e);
      // Fallback chapter
      const fallback: StoryChapterData = {
        title: 'The Whispering Star Grove',
        chapterNumber: chapNum,
        isEnding: chapNum >= 3,
        storyText: `Under the warm twilight glow, ${heroName} and ${companionName} stepped onto a shimmering moss path. The trees softly hummed with gentle lullabies, and friendly fireflies danced in glowing amber circles. Ahead, a tiny magical door glowed on an ancient oak tree.`,
        illustrationPromptDesc: 'A glowing magical forest path under starlight with warm friendly fireflies.',
        toyReaction: {
          emotion: 'curious',
          ledColor: '#a855f7',
          soundEffect: 'mystery'
        },
        choices: [
          { id: 'knock_door', label: 'Gently knock on the tiny glowing oak door', emoji: '🚪' },
          { id: 'follow_fireflies', label: 'Follow the dancing fireflies toward the crystal pond', emoji: '✨' }
        ],
        moralLesson: 'Every journey begins with curiosity and a kind heart.'
      };
      setCurrentChapter(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectChoice = (choiceLabel: string) => {
    playClickSound();
    const nextChap = currentChapterNum + 1;
    const nextHistory = [...choiceHistory, choiceLabel];
    setCurrentChapterNum(nextChap);
    setChoiceHistory(nextHistory);
    loadChapter(nextChap, nextHistory);
  };

  const handleToggleNarration = (text?: string) => {
    const textToRead = text || currentChapter?.storyText;
    if (!textToRead) return;

    if (isNarrating) {
      stopSpeaking();
      setIsNarrating(false);
      onUpdateToyState({ isSpeaking: false });
    } else {
      setIsNarrating(true);
      speakText(textToRead, {
        pitch: 1.15,
        rate: 0.95,
        onStart: () => onUpdateToyState({ isSpeaking: true }),
        onEnd: () => {
          setIsNarrating(false);
          onUpdateToyState({ isSpeaking: false });
        }
      });
    }
  };

  const handleFinishStory = () => {
    playLevelUpFanfare();
    onAddStars(20);
    onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#ec4899', action: 'dance' });
    setIsStoryStarted(false);
    setCurrentChapter(null);
  };

  return (
    <div id="story-weaver-view" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">
      {/* Top Banner */}
      <div className="px-5 py-4 bg-gradient-to-r from-emerald-100 via-sky-100 to-purple-100 border-b-2 border-indigo-950 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-400 border-2 border-indigo-950 text-indigo-950 flex items-center justify-center text-xl font-black shadow-[2px_2px_0px_0px_#1e1b4b]">
            📖
          </div>
          <div>
            <h2 className="font-black text-indigo-950 text-base md:text-lg">Interactive Bedtime Story Weaver</h2>
            <p className="text-xs text-indigo-900/70 font-semibold">Co-create branching adventures where Lumi reacts with sound & light!</p>
          </div>
        </div>

        {isStoryStarted && (
          <button
            onClick={() => {
              playClickSound();
              setIsStoryStarted(false);
              stopSpeaking();
            }}
            className="px-3.5 py-1.5 rounded-xl border-2 border-indigo-950 bg-white hover:bg-indigo-50 text-indigo-950 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Story</span>
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC]">
        {!isStoryStarted ? (
          /* Story Creation Setup */
          <div className="max-w-xl mx-auto space-y-6 py-4">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-indigo-950">Choose Your Magical Adventure!</h3>
              <p className="text-xs md:text-sm text-indigo-900/70 font-semibold">Select a realm for {profile.name} and Lumi to explore:</p>
            </div>

            {/* Themes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {storyThemes.map((theme) => {
                const isSelected = selectedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      playClickSound();
                      setSelectedTheme(theme.id);
                    }}
                    className={`p-4 rounded-2xl border-2 border-indigo-950 text-left transition-all flex items-center gap-3.5 ${
                      isSelected
                        ? 'bg-amber-300 shadow-[4px_4px_0px_0px_#1e1b4b] -translate-y-0.5'
                        : 'bg-white hover:bg-indigo-50 shadow-[2px_2px_0px_0px_#1e1b4b]'
                    }`}
                  >
                    <div className="text-3xl bg-white p-2 rounded-xl border border-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b]">{theme.icon}</div>
                    <div>
                      <h4 className="font-black text-indigo-950 text-sm">{theme.name}</h4>
                      <p className="text-[11px] text-indigo-900/70 font-bold">Interactive choices & audio</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Hero Name Input */}
            <div className="bg-white p-4 rounded-2xl border-2 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] space-y-2">
              <label className="text-xs font-black text-indigo-950 uppercase tracking-wider">Hero Explorer's Name:</label>
              <input
                type="text"
                value={heroName}
                onChange={(e) => setHeroName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-indigo-950 text-sm font-bold text-indigo-950 bg-indigo-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {/* Launch Story Button */}
            <button
              onClick={handleStartStory}
              className="w-full py-4 rounded-2xl bg-amber-400 hover:bg-amber-500 border-2 border-indigo-950 text-indigo-950 font-black text-base shadow-[4px_4px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-indigo-950" />
              <span>Begin Bedtime Adventure</span>
            </button>
          </div>
        ) : (
          /* Active Story Reading View */
          <div className="max-w-2xl mx-auto space-y-6">
            {isLoading ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 border-2 border-indigo-950 animate-spin mx-auto flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_#1e1b4b]">
                  ✨
                </div>
                <p className="text-sm font-black text-indigo-950">Lumi is weaving Chapter {currentChapterNum}...</p>
              </div>
            ) : currentChapter ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-6 md:p-8 space-y-6"
              >
                {/* Chapter Title Bar */}
                <div className="flex items-center justify-between border-b-2 border-indigo-100 pb-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider bg-purple-200 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full shadow-[1px_1px_0px_0px_#1e1b4b]">
                      Chapter {currentChapter.chapterNumber} {currentChapter.isEnding ? '• The Finale' : ''}
                    </span>
                    <h3 className="text-2xl font-black text-indigo-950 mt-2">{currentChapter.title}</h3>
                  </div>

                  <button
                    onClick={() => handleToggleNarration()}
                    className={`p-2.5 rounded-xl border-2 border-indigo-950 transition-all flex items-center gap-1.5 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                      isNarrating
                        ? 'bg-amber-300 text-indigo-950'
                        : 'bg-indigo-50 text-indigo-950 hover:bg-indigo-100'
                    }`}
                  >
                    {isNarrating ? <Volume2 className="w-4 h-4 text-indigo-950 animate-pulse" /> : <VolumeX className="w-4 h-4 text-indigo-950" />}
                    <span>{isNarrating ? 'Reading...' : 'Listen'}</span>
                  </button>
                </div>

                {/* Story Paragraph */}
                <div className="text-base md:text-lg leading-relaxed text-indigo-950 font-serif bg-amber-50/60 p-5 rounded-2xl border-2 border-indigo-950/20 shadow-inner">
                  {currentChapter.storyText}
                </div>

                {/* Toy Ambient Reaction */}
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-950 bg-sky-100 px-3.5 py-2.5 rounded-xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
                  <span className="text-base">🤖</span>
                  <span>
                    <strong>Toy Ambient Sync:</strong> Eyes set to <span className="capitalize text-sky-800 underline">{currentChapter.toyReaction.emotion}</span> with glowing {currentChapter.toyReaction.ledColor} halo!
                  </span>
                </div>

                {/* Branching Choices OR Ending */}
                {!currentChapter.isEnding ? (
                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-black text-indigo-950 uppercase tracking-wider text-center">What should {heroName} do next?</p>
                    <div className="grid grid-cols-1 gap-3">
                      {currentChapter.choices.map((choice) => (
                        <button
                          key={choice.id}
                          onClick={() => handleSelectChoice(choice.label)}
                          className="p-4 rounded-2xl bg-white hover:bg-amber-200 border-2 border-indigo-950 text-indigo-950 text-left font-black text-sm transition-all flex items-center justify-between group shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl bg-indigo-50 p-1.5 rounded-xl border border-indigo-950">{choice.emoji}</span>
                            <span>{choice.label}</span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-indigo-950 group-hover:translate-x-1 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Finale & Moral Lesson */
                  <div className="pt-4 border-t-2 border-indigo-100 space-y-4 text-center">
                    <div className="bg-amber-200 border-2 border-indigo-950 rounded-2xl p-4 text-indigo-950 text-sm shadow-[3px_3px_0px_0px_#1e1b4b]">
                      <p className="font-black mb-1 flex items-center justify-center gap-1.5">
                        <Heart className="w-4 h-4 text-rose-600 fill-rose-500" />
                        <span>Moral of the Story:</span>
                      </p>
                      <p className="italic font-bold">{currentChapter.moralLesson || 'Kindness, friendship, and curiosity light up any dark forest.'}</p>
                    </div>

                    <button
                      onClick={handleFinishStory}
                      className="px-6 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-500 border-2 border-indigo-950 text-indigo-950 font-black text-sm shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 mx-auto"
                    >
                      <Award className="w-5 h-5 text-indigo-950" />
                      <span>Finish Story (+20 Stars!)</span>
                    </button>
                  </div>
                )}
              </motion.div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
