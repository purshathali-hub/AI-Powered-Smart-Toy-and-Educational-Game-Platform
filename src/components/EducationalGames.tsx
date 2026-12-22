import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Calculator,
  BookOpen,
  Code2,
  Atom,
  Sparkles,
  Award,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Volume2,
  ArrowRight,
  ArrowUp,
  ArrowLeft,
  Flame,
  Lightbulb,
  Check,
  Disc,
  Headphones,
  Compass,
  Zap,
  Star,
  Music,
  Radio,
  Film
} from 'lucide-react';
import { ChildProfile, PhysicalToyState, EducationalQuest } from '../types/toy';
import { CometVideoLessons } from './CometVideoLessons';
import { getAdaptiveDifficulty } from '../utils/learningEngine';
import {
  playChimeSuccess,
  playClickSound,
  playLevelUpFanfare,
  playPuzzleStep,
  playRobotBeep,
  playSafariSound,
  playWheelTick,
  speakText
} from '../utils/audio';

interface EducationalGamesProps {
  userId: string;
  profile: ChildProfile;
  toyState: PhysicalToyState;
  initialGameMode?: GameMode;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
  onAddStars: (count: number) => void;
  onAddXP: (count: number) => void;
  onAddTelemetry: (type: any, desc: string, data?: any) => void;
  onRecordActivity: (subject: any, title: string, score: number, correct: boolean, difficulty: any, xpEarned: number, starsEarned: number, responseTimeSec?: number) => void;
}

type GameMode = 'comet_video_lessons' | 'wheel_of_wonder' | 'math_island' | 'word_wizard' | 'code_bot' | 'science_lab' | 'sound_safari';

export const EducationalGames: React.FC<EducationalGamesProps> = ({
  userId,
  profile,
  toyState,
  initialGameMode,
  onUpdateToyState,
  onAddStars,
  onAddXP,
  onAddTelemetry,
  onRecordActivity
}) => {
  const [activeGame, setActiveGame] = useState<GameMode>(initialGameMode || (profile.age >= 13 ? 'code_bot' : profile.age >= 9 ? 'science_lab' : 'wheel_of_wonder'));
  const [gameLevel, setGameLevel] = useState(1);
  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(1);
  const [stageCorrectCount, setStageCorrectCount] = useState(0);
  const activityElapsedRef = useRef(0);

  // Count active, visible time in the current game. Hidden-tab time is excluded.
  useEffect(() => {
    activityElapsedRef.current = 0;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') activityElapsedRef.current += 1;
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeGame]);

  const recordTimedActivity = (subject: any, title: string, score: number, correct: boolean, difficulty: any, xpEarned: number, starsEarned: number) => {
    const elapsedSeconds = Math.max(1, activityElapsedRef.current);
    onRecordActivity(subject, title, score, correct, difficulty, xpEarned, starsEarned, elapsedSeconds);
    activityElapsedRef.current = 0;
  };
  const STAGE_CORRECT_REQUIRED = 3;
  const recommendedGames: GameMode[] = profile.age <= 5
    ? ['wheel_of_wonder', 'sound_safari', 'math_island']
    : profile.age <= 8
      ? ['math_island', 'word_wizard', 'wheel_of_wonder']
      : profile.age <= 12
        ? ['science_lab', 'word_wizard', 'math_island']
        : ['code_bot', 'science_lab', 'comet_video_lessons'];
  const ageBandLabel = profile.age <= 5 ? 'Little Explorers (3–5)' : profile.age <= 8 ? 'Curious Adventurers (6–8)' : profile.age <= 12 ? 'Quest Masters (9–12)' : profile.age <= 15 ? 'Innovation League (13–15)' : 'Future Innovators (16–18)';
  const levelNames = ['Launch Pad', 'Explorer', 'Trailblazer', 'Puzzle Pilot', 'Quest Master', 'Brain Builder', 'Challenge Core', 'Skill Storm', 'Genius Gate', 'Legend Lab', 'Master Quest', 'Grand Champion'];
  const levelDifficulty = gameLevel <= 4 ? 'beginner' : gameLevel <= 8 ? 'intermediate' : 'advanced';
  const levelRewardMultiplier = 1 + (gameLevel - 1) * 0.15;

  useEffect(() => {
    const saved = Number(localStorage.getItem(`curiosity_game_level_v3_${profile.name}_${activeGame}`) || '1');
    // Versioned progress keys prevent old prototype values from unlocking every stage.
    const unlocked = Number(localStorage.getItem(`curiosity_game_unlocked_v3_${profile.name}_${activeGame}`) || '1');
    const safeUnlocked = Number.isFinite(unlocked) ? Math.max(1, Math.min(12, unlocked)) : 1;
    const safeLevel = Number.isFinite(saved) ? Math.max(1, Math.min(safeUnlocked, saved)) : 1;
    setMaxUnlockedLevel(safeUnlocked);
    setGameLevel(safeLevel);
    const correctKey = `curiosity_game_stage_correct_v1_${profile.name}_${activeGame}_${safeLevel}`;
    const savedCorrect = Number(localStorage.getItem(correctKey) || '0');
    setStageCorrectCount(Number.isFinite(savedCorrect) ? Math.max(0, Math.min(STAGE_CORRECT_REQUIRED, savedCorrect)) : 0);
  }, [profile.name, activeGame]);

  const changeGame = (mode: GameMode) => {
    playClickSound();
    setActiveGame(mode);
  };

  const advanceLevel = () => {
    setGameLevel(current => {
      const next = Math.min(12, current + 1);
      localStorage.setItem(`curiosity_game_level_v3_${profile.name}_${activeGame}`, String(next));
      const storedUnlocked = Number(localStorage.getItem(`curiosity_game_unlocked_v3_${profile.name}_${activeGame}`) || '1');
      const unlocked = Math.max(1, Math.min(12, Math.max(Number.isFinite(storedUnlocked) ? storedUnlocked : 1, next)));
      localStorage.setItem(`curiosity_game_unlocked_v3_${profile.name}_${activeGame}`, String(unlocked));
      setMaxUnlockedLevel(unlocked);
      return next;
    });
    setStageCorrectCount(0);
  };

  // A stage requires three correct answers; one lucky guess cannot unlock the next stage.
  const registerCorrectStageAnswer = () => {
    const correctKey = `curiosity_game_stage_correct_v1_${profile.name}_${activeGame}_${gameLevel}`;
    const savedCorrect = Number(localStorage.getItem(correctKey) || '0');
    const nextCount = Math.min(STAGE_CORRECT_REQUIRED, (Number.isFinite(savedCorrect) ? savedCorrect : 0) + 1);
    if (gameLevel < 12 && nextCount >= STAGE_CORRECT_REQUIRED) {
      localStorage.removeItem(correctKey);
      advanceLevel();
    } else {
      localStorage.setItem(correctKey, String(nextCount));
      setStageCorrectCount(nextCount);
    }
  };


  useEffect(() => {
    if (initialGameMode) {
      setActiveGame(initialGameMode);
    }
  }, [initialGameMode]);

  const wonderCards = [
    {
      id: 'space_saturn',
      topic: 'Space & Astronomy',
      title: 'Saturn’s Magical Ice Rings',
      emoji: '🪐',
      color: 'bg-amber-400',
      tagColor: 'bg-amber-200',
      fact: 'Saturn has spectacular rings made of billions of floating pieces of water ice, dust, and space pebbles! Some are as small as sugar grains, while others are as big as houses!',
      quiz: {
        question: 'What are Saturn’s shining rings primarily made of?',
        options: ['Water Ice and Space Dust', 'Solid Gold Metal', 'Cheese and Butter', 'Pink Cotton Candy'],
        correctIndex: 0,
        explanation: 'Saturn’s rings are 99% pure water ice particles reflecting bright sunlight!'
      }
    },
    {
      id: 'dino_giant',
      topic: 'Dinosaurs & Fossils',
      title: 'The Titan Argentinosaurus',
      emoji: '🦖',
      color: 'bg-emerald-400',
      tagColor: 'bg-emerald-200',
      fact: 'The Argentinosaurus was so huge that it measured nearly 100 feet long—equal to three school buses parked together—and weighed over 70 metric tons!',
      quiz: {
        question: 'How long was the giant Argentinosaurus titan?',
        options: ['As long as 3 school buses', 'Size of a golden retriever', 'As tall as a pencil', 'Smaller than a duck'],
        correctIndex: 0,
        explanation: 'It was one of the largest land animals that ever walked on planet Earth!'
      }
    },
    {
      id: 'ocean_whale',
      topic: 'Ocean Giants',
      title: 'The Blue Whale’s Heart & Song',
      emoji: '🐋',
      color: 'bg-sky-400',
      tagColor: 'bg-sky-200',
      fact: 'A Blue Whale’s heart is as big as a small car! Their deep underwater songs can travel thousands of miles through the ocean to talk to other whales.',
      quiz: {
        question: 'How large is the heart of a giant Blue Whale?',
        options: ['As big as a small car', 'Size of a grape', 'Size of a football', 'As small as an ant'],
        correctIndex: 0,
        explanation: 'Their heart pumps over 220 liters of blood with each single heartbeat!'
      }
    },
    {
      id: 'robot_binary',
      topic: 'Robots & AI Magic',
      title: 'The Secret Language of 1s and 0s',
      emoji: '🤖',
      color: 'bg-purple-400',
      tagColor: 'bg-purple-200',
      fact: 'All computers and smart robots think using "Binary Code"—a secret language made of only two digits: 0 (switched off) and 1 (switched on)!',
      quiz: {
        question: 'What two digits form the binary code language of computers?',
        options: ['0 and 1', '7 and 9', '4 and 8', '10 and 100'],
        correctIndex: 0,
        explanation: 'Billions of rapid 0 and 1 electrical switches let computers play videos, run AI, and build games!'
      }
    },
    {
      id: 'brain_energy',
      topic: 'Human Superpowers',
      title: 'Your Electric Thinking Brain',
      emoji: '🧠',
      color: 'bg-pink-400',
      tagColor: 'bg-pink-200',
      fact: 'When you are thinking and solving puzzles, your brain generates about 12 to 25 watts of electricity—enough to power a glowing LED light bulb!',
      quiz: {
        question: 'What could your brain’s electric thinking energy power?',
        options: ['A small glowing LED bulb', 'A full-size airplane', 'A nuclear submarine', 'A diesel freight train'],
        correctIndex: 0,
        explanation: 'Billions of active neurons send electrical spark signals across your brain every second!'
      }
    },
    {
      id: 'earth_volcano',
      topic: 'Earth & Volcanoes',
      title: 'Volcanic Crystals & Gemstones',
      emoji: '🌋',
      color: 'bg-orange-400',
      tagColor: 'bg-orange-200',
      fact: 'Some Hawaiian volcanic eruptions create glittering green crystals called "Olivine" (Peridot), literally raining sparkling gemstone sand onto the beach!',
      quiz: {
        question: 'What glittering green crystals can volcanic lava bring to the surface?',
        options: ['Olivine / Peridot crystals', 'Plastic beads', 'Chocolate chips', 'Marshmallow cubes'],
        correctIndex: 0,
        explanation: 'Olivine mineral forms deep in Earth’s mantle and is carried up by volcanic magma!'
      }
    }
  ];

  const [wheelAngle, setWheelAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedWonder, setSelectedWonder] = useState(wonderCards[0]);
  const [wonderQuizSelected, setWonderQuizSelected] = useState<number | null>(null);
  const [wonderQuizAnswered, setWonderQuizAnswered] = useState(false);

  const safariSounds = [
    {
      id: 'whale',
      name: 'Blue Whale Deep Call',
      emoji: '🐋',
      category: 'Ocean Acoustics',
      decibels: '188 dB',
      frequency: '14 - 20 Hz (Infrasound)',
      soundKey: 'whale',
      explanation: 'Blue whales produce low-frequency infrasound pulses that can travel across entire oceans through underwater sound channels!'
    },
    {
      id: 'rocket',
      name: 'Saturn V Rocket Launch',
      emoji: '🚀',
      category: 'Combustion Shockwave',
      decibels: '190+ dB',
      frequency: '20 - 400 Hz (Supersonic)',
      soundKey: 'rocket',
      explanation: 'Massive burning liquid oxygen creates supersonic shockwaves of pressurized expanding gases escaping the nozzle!'
    },
    {
      id: 'dolphin',
      name: 'Dolphin Sonar Clicks',
      emoji: '🐬',
      category: 'Echolocation Radar',
      decibels: '160 dB',
      frequency: '40 - 150 kHz (Ultrasound)',
      soundKey: 'dolphin',
      explanation: 'Dolphins bounce ultrasound clicks off fish and rocks to "see" underwater with their sound ears, just like a submarine radar!'
    },
    {
      id: 'laser',
      name: 'Laser Pulse Oscillator',
      emoji: '⚡',
      category: 'Photonics & Waves',
      decibels: 'Digital Synthesis',
      frequency: '1.6 kHz downsweep',
      soundKey: 'laser',
      explanation: 'In sci-fi movies, laser sounds are created by rapidly sliding sound wave frequencies downwards through synthesizer filters!'
    },
    {
      id: 'magic',
      name: 'Magic Crystal Harp',
      emoji: '✨',
      category: 'Harmonic Resonance',
      decibels: '75 dB',
      frequency: 'C5 - G5 Pentatonic',
      soundKey: 'magic',
      explanation: 'Crystal glass vibrates at harmonic resonant frequencies to produce shimmering musical overtone chords that sound magical!'
    },
    {
      id: 'lion',
      name: 'African Lion Roar',
      emoji: '🦁',
      category: 'Animal Vocal Resonator',
      decibels: '114 dB',
      frequency: '60 - 120 Hz (Low Bass)',
      soundKey: 'lion',
      explanation: 'Lions have square vocal cords that allow them to produce deep, loud low-pitch roars heard up to 5 miles away without hurting their throat!'
    }
  ];

  const [activeSafari, setActiveSafari] = useState(safariSounds[0]);
  const [isPlayingSafari, setIsPlayingSafari] = useState(false);

  const [currentQuest, setCurrentQuest] = useState<EducationalQuest | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const hasAnsweredRef = useRef(false);
  const questRequestCountRef = useRef(0);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(3);
  const [isLoadingQuest, setIsLoadingQuest] = useState(false);

  const [wordTarget, setWordTarget] = useState({ word: 'PLANET', hint: 'A giant sphere in space that orbits a star!', emoji: '🪐' });
  const [scrambledLetters, setScrambledLetters] = useState<string[]>(['T', 'P', 'E', 'L', 'N', 'A']);
  const [spelledLetters, setSpelledLetters] = useState<string[]>([]);
  const [isWordCorrect, setIsWordCorrect] = useState(false);

  const [gridSize] = useState(5);
  const [botPos, setBotPos] = useState({ x: 0, y: 0, dir: 0 }); // dir: 0: East, 1: South, 2: West, 3: North
  const [starPos, setStarPos] = useState({ x: 3, y: 2 });
  const [obstacles] = useState([{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }]);
  const [codeCommands, setCodeCommands] = useState<string[]>([]);
  const [isExecutingCode, setIsExecutingCode] = useState(false);
  const [codeSuccess, setCodeSuccess] = useState(false);

  const [selectedPlanetGravity, setSelectedPlanetGravity] = useState<'earth' | 'moon' | 'jupiter' | 'mars'>('earth');
  const [scienceQuestion, setScienceQuestion] = useState('');
  const [scienceAnswer, setScienceAnswer] = useState<string | null>(null);
  const [isScienceLoading, setIsScienceLoading] = useState(false);

  useEffect(() => {
    // Generate a fresh quest when either age suitability or the selected level changes.
    // This makes the level selector affect the actual challenge, not just its label.
    fetchNewQuest('math');
  }, [profile.age, gameLevel]);

  const fetchNewQuest = async (subject: 'math' | 'science' | 'vocabulary' | 'coding' | 'logic') => {
    setIsLoadingQuest(true);
    setSelectedOption(null);
    setHasAnswered(false);
    hasAnsweredRef.current = false;
    setShowHint(false);
    questRequestCountRef.current += 1;
    const questNonce = `${Date.now()}-${questRequestCountRef.current}`;
    const previousQuestion = currentQuest?.question || '';

    try {
      const difficulty = getAdaptiveDifficulty(profile.age, userId, subject, levelDifficulty);
      const res = await fetch('/api/toy/quest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          difficulty,
          childAge: profile.age,
          level: gameLevel,
          questNonce,
          previousQuestion
        })
      });

      if (!res.ok) throw new Error('Quest fetch failed');
      const data: EducationalQuest = await res.json();
      setCurrentQuest(data);

      onUpdateToyState({
        oledEmotion: 'curious',
        ledColor: '#38bdf8',
        action: 'nod'
      });
    } catch (e) {
      console.error(e);

      // Keep the game playable without an API key, and vary fallback challenges by stage.
      const variation = (questRequestCountRef.current - 1) % 5;
      const left = (profile.age <= 5 ? gameLevel + 1 : gameLevel + 2) + variation;
      const right = (profile.age <= 5 ? 1 + (gameLevel % 3) : gameLevel * 2 + 3) + ((variation + 2) % 5);
      const answer = left + right;
      setCurrentQuest({
        id: `fallback_math_level_${gameLevel}_age_${profile.age}_attempt_${questRequestCountRef.current}`,
        subject: 'math',
        difficulty: levelDifficulty,
        title: `Level ${gameLevel}: Star Crystal Addition`,
        storyPrompt: `Captain Lumi is practising a Level ${gameLevel} crystal challenge.`,
        visualIcon: '💎',
        question: `Lumi has ${left} blue crystals and discovers ${right} gold crystals. How many crystals are there altogether?`,
        options: [`${answer - 2} crystals`, `${answer - 1} crystals`, `${answer} crystals`, `${answer + 2} crystals`],
        correctAnswerIndex: 2,
        explanation: `${left} + ${right} = ${answer}. Great problem-solving, explorer!`,
        funFact: 'Breaking a big problem into smaller steps makes it easier to solve.',
        toyRewardAction: 'dance',
        xpReward: 40,
        coinReward: 8
      });
    } finally {
      setIsLoadingQuest(false);
    }
  };
  const handleOptionSubmit = (optionIndex: number) => {
    if (hasAnsweredRef.current || hasAnswered || !currentQuest) return;
    hasAnsweredRef.current = true;
    setSelectedOption(optionIndex);
    setHasAnswered(true);

    const isCorrect = optionIndex === currentQuest.correctAnswerIndex;
    recordTimedActivity(currentQuest.subject, currentQuest.title, isCorrect ? 100 : 0, isCorrect, currentQuest.difficulty, isCorrect ? Math.round(currentQuest.xpReward * levelRewardMultiplier) : 0, isCorrect ? Math.round(currentQuest.coinReward * levelRewardMultiplier) : 0);

    if (isCorrect) {
      playChimeSuccess();
      registerCorrectStageAnswer();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      const newStreak = streak + 1;
      setStreak(newStreak);

      const bonusCoins = currentQuest.coinReward + (newStreak > 3 ? 5 : 0);
      onAddStars(Math.round(bonusCoins * levelRewardMultiplier));
      onAddXP(Math.round(currentQuest.xpReward * levelRewardMultiplier));

      onUpdateToyState({
        oledEmotion: 'celebrating',
        ledColor: '#22c55e',
        action: 'dance'
      });

      onAddTelemetry('sensor', `Completed ${currentQuest.subject} quest correctly! Earned ${bonusCoins} stars.`);

      speakText(`Awesome job ${profile.name}! ${currentQuest.explanation}`, { pitch: 1.3 });
    } else {
      playRobotBeep('low');
      setStreak(0);
      onUpdateToyState({
        oledEmotion: 'encouraging',
        ledColor: '#f59e0b',
        action: 'nod'
      });
      speakText(`Nice try! Let's look at the clue together.`, { pitch: 1.2 });
    }
  };

  const handleTileClick = (letter: string, index: number) => {
    if (isWordCorrect) return;
    playPuzzleStep();
    const newScrambled = [...scrambledLetters];
    newScrambled.splice(index, 1);
    setScrambledLetters(newScrambled);

    const newSpelled = [...spelledLetters, letter];
    setSpelledLetters(newSpelled);

    if (newSpelled.join('') === wordTarget.word) {
      setIsWordCorrect(true);
      playLevelUpFanfare();
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      onAddStars(10);
      onAddXP(50);
      recordTimedActivity('vocabulary', `Word Wizard Lab · ${wordTarget.word}`, 100, true, levelDifficulty, 50, 10);
      registerCorrectStageAnswer();
      onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#a855f7', action: 'dance' });
      speakText(`You spelled ${wordTarget.word}! Fantastic work, Word Wizard!`, { pitch: 1.3 });
    }
  };

  const handleResetWord = () => {
    playClickSound();
    setScrambledLetters(wordTarget.word.split('').sort(() => 0.5 - Math.random()));
    setSpelledLetters([]);
    setIsWordCorrect(false);
  };

  const handleNextWord = () => {
    playClickSound();
    const wordsList = [
      { word: 'GALAXY', hint: 'A swirling collection of billions of stars and solar systems!', emoji: '🌌' },
      { word: 'ROBOT', hint: 'An automated machine buddy that can follow smart code!', emoji: '🤖' },
      { word: 'COMET', hint: 'An icy celestial snowball that leaves a glowing tail in space!', emoji: '☄️' },
      { word: 'NATURE', hint: 'The magical outdoors with trees, animals, rivers and mountains!', emoji: '🌲' },
      { word: 'ENERGY', hint: 'The superpower that powers lights, rockets, and living things!', emoji: '⚡' }
    ];
    const next = wordsList[Math.floor(Math.random() * wordsList.length)];
    setWordTarget(next);
    setScrambledLetters(next.word.split('').sort(() => 0.5 - Math.random()));
    setSpelledLetters([]);
    setIsWordCorrect(false);
  };

  const addCodeCommand = (cmd: string) => {
    playPuzzleStep();
    setCodeCommands(prev => [...prev, cmd]);
  };

  const clearCode = () => {
    playClickSound();
    setCodeCommands([]);
    setBotPos({ x: 0, y: 0, dir: 0 });
    setCodeSuccess(false);
  };

  const runCodeBotProgram = async () => {
    if (isExecutingCode || codeCommands.length === 0) return;
    setIsExecutingCode(true);
    setCodeSuccess(false);

    let curX = 0;
    let curY = 0;
    let curDir = 0; // 0: East, 1: South, 2: West, 3: North
    setBotPos({ x: curX, y: curY, dir: curDir });

    for (let i = 0; i < codeCommands.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      const cmd = codeCommands[i];
      playRobotBeep('high');

      if (cmd === 'FORWARD') {
        let nx = curX;
        let ny = curY;
        if (curDir === 0) nx = Math.min(gridSize - 1, curX + 1);
        if (curDir === 1) ny = Math.min(gridSize - 1, curY + 1);
        if (curDir === 2) nx = Math.max(0, curX - 1);
        if (curDir === 3) ny = Math.max(0, curY - 1);

        const hitObstacle = obstacles.some(o => o.x === nx && o.y === ny);
        if (!hitObstacle) {
          curX = nx;
          curY = ny;
          setBotPos({ x: curX, y: curY, dir: curDir });
        } else {
          playRobotBeep('low');
        }
      } else if (cmd === 'TURN_LEFT') {
        curDir = (curDir + 3) % 4;
        setBotPos({ x: curX, y: curY, dir: curDir });
      } else if (cmd === 'TURN_RIGHT') {
        curDir = (curDir + 1) % 4;
        setBotPos({ x: curX, y: curY, dir: curDir });
      }
    }

    setIsExecutingCode(false);

    if (curX === starPos.x && curY === starPos.y) {
      setCodeSuccess(true);
      playLevelUpFanfare();
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
      onAddStars(15);
      onAddXP(60);
      recordTimedActivity('coding', `${profile.age >= 13 ? 'Algorithm Studio' : 'Junior Code Bot'} · Star collection`, 100, true, levelDifficulty, 60, 15);
      registerCorrectStageAnswer();
      onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#10b981', action: 'dance' });
      speakText('Algorithmic code executed perfectly! You collected the star!', { pitch: 1.3 });
    } else {
      recordTimedActivity('coding', `${profile.age >= 13 ? 'Algorithm Studio' : 'Junior Code Bot'} · Navigation attempt`, 0, false, levelDifficulty, 0, 0);
      playRobotBeep('mid');
    }
  };

  const handleAskScience = async () => {
    if (!scienceQuestion.trim() || isScienceLoading) return;
    playClickSound();
    setIsScienceLoading(true);
    setScienceAnswer(null);

    try {
      const res = await fetch('/api/toy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: profile.name,
          age: profile.age,
          message: `In our Curiosity Science Lab: "${scienceQuestion}". Please explain in a fun, visual, simple way!`,
          toyPersonality: 'Lumi Science Buddy'
        })
      });
      const data = await res.json();
      setScienceAnswer(data.reply);
      onUpdateToyState({ oledEmotion: 'curious', ledColor: '#8b5cf6', action: 'wiggle_ears' });
      speakText(data.reply, { pitch: 1.25 });
    } catch (e) {
      setScienceAnswer('Magnets have invisible magnetic fields with north and south poles that attract and repel like magic!');
    } finally {
      setIsScienceLoading(false);
    }
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWonderQuizSelected(null);
    setWonderQuizAnswered(false);
    playClickSound();

    const targetIdx = Math.floor(Math.random() * wonderCards.length);
    const extraSpins = 360 * 5;
    const segmentAngle = 360 / wonderCards.length;
    const targetAngle = wheelAngle + extraSpins + targetIdx * segmentAngle + segmentAngle / 2;

    let tickCount = 0;
    const tickInterval = setInterval(() => {
      playWheelTick();
      tickCount++;
      if (tickCount > 18) clearInterval(tickInterval);
    }, 120);

    setWheelAngle(targetAngle);

    setTimeout(() => {
      clearInterval(tickInterval);
      setIsSpinning(false);
      const landed = wonderCards[targetIdx];
      setSelectedWonder(landed);
      playLevelUpFanfare();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onAddStars(5);
      onAddXP(20);
      onUpdateToyState({
        oledEmotion: 'celebrating',
        ledColor: '#f59e0b',
        action: 'dance'
      });
      onAddTelemetry('sensor', `Spun Wheel of Wonder: Discovered "${landed.title}"! (+5 stars)`);
      speakText(`Hooray! You landed on ${landed.topic}: ${landed.title}! ${landed.fact}`, { pitch: 1.3 });
    }, 2400);
  };

  const handleWonderQuizSubmit = (optIdx: number) => {
    if (wonderQuizAnswered) return;
    setWonderQuizSelected(optIdx);
    setWonderQuizAnswered(true);

    const isCorrect = optIdx === selectedWonder.quiz.correctIndex;
    recordTimedActivity('science', selectedWonder.title, isCorrect ? 100 : 0, isCorrect, 'beginner', isCorrect ? 40 : 0, isCorrect ? 10 : 0);
    if (isCorrect) {
      playChimeSuccess();
      registerCorrectStageAnswer();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      onAddStars(10);
      onAddXP(40);
      onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#10b981', action: 'dance' });
      speakText(`Correct! ${selectedWonder.quiz.explanation}`, { pitch: 1.3 });
    } else {
      playRobotBeep('low');
      onUpdateToyState({ oledEmotion: 'encouraging', ledColor: '#f59e0b', action: 'nod' });
      speakText(`Nice try! ${selectedWonder.quiz.explanation}`, { pitch: 1.2 });
    }
  };

  const handleTriggerSafariSound = (soundItem: typeof safariSounds[0]) => {
    setActiveSafari(soundItem);
    setIsPlayingSafari(true);
    playSafariSound(soundItem.soundKey);
    onUpdateToyState({
      oledEmotion: 'curious',
      ledColor: '#38bdf8',
      action: 'wiggle_ears'
    });
    onAddTelemetry('sensor', `Acoustic Safari: Played "${soundItem.name}" (${soundItem.category})`);
    setTimeout(() => setIsPlayingSafari(false), 1200);
  };

  const getGravityMultiplier = () => {
    switch (selectedPlanetGravity) {
      case 'moon':
        return 0.16; // Very high slow bounce
      case 'mars':
        return 0.38;
      case 'jupiter':
        return 2.5; // Very heavy low bounce
      case 'earth':
      default:
        return 1.0;
    }
  };

  return (
    <div id="educational-games-module" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">

      <div id="games-tab-bar" className="p-3.5 bg-gradient-to-r from-sky-100 via-purple-100 to-amber-100 border-b-2 border-indigo-950 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            id="tab-comet-video-lessons"
            onClick={() => changeGame('comet_video_lessons')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'comet_video_lessons'
                ? 'bg-gradient-to-r from-sky-400 to-amber-400 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <Film className="w-4 h-4 text-indigo-950 animate-pulse" />
            <span>☄️ Comet Video Lessons</span>{recommendedGames.includes('comet_video_lessons') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
            <span className="bg-amber-300 text-indigo-950 border border-indigo-950 text-[9px] px-1.5 py-0.2 rounded-full font-black">NEW</span>
          </button>

          <button
            id="tab-wheel-of-wonder"
            onClick={() => changeGame('wheel_of_wonder')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'wheel_of_wonder'
                ? 'bg-amber-400 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <Compass className="w-4 h-4 text-indigo-950 animate-spin-slow" />
            <span>🎡 Wheel of Wonder</span>{recommendedGames.includes('wheel_of_wonder') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
          </button>

          <button
            id="tab-math-island"
            onClick={() => changeGame('math_island')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'math_island'
                ? 'bg-sky-400 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <Calculator className="w-4 h-4 text-indigo-950" />
            <span>Math Island</span>{recommendedGames.includes('math_island') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
          </button>

          <button
            id="tab-word-wizard"
            onClick={() => changeGame('word_wizard')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'word_wizard'
                ? 'bg-purple-300 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <BookOpen className="w-4 h-4 text-indigo-950" />
            <span>Word Wizard</span>{recommendedGames.includes('word_wizard') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
          </button>

          <button
            id="tab-code-bot"
            onClick={() => changeGame('code_bot')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'code_bot'
                ? 'bg-emerald-300 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <Code2 className="w-4 h-4 text-indigo-950" />
            <span>{profile.age >= 13 ? 'Algorithm Studio' : 'Junior Code Bot'}</span>{recommendedGames.includes('code_bot') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
          </button>

          <button
            id="tab-science-lab"
            onClick={() => changeGame('science_lab')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'science_lab'
                ? 'bg-pink-300 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <Atom className="w-4 h-4 text-indigo-950" />
            <span>Science Lab</span>{recommendedGames.includes('science_lab') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
          </button>

          <button
            id="tab-sound-safari"
            onClick={() => changeGame('sound_safari')}
            className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-1.5 transition-all border-2 ${
              activeGame === 'sound_safari'
                ? 'bg-amber-300 text-indigo-950 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5'
                : 'bg-white text-indigo-900 hover:bg-indigo-50 border-indigo-950/20'
            }`}
          >
            <Headphones className="w-4 h-4 text-indigo-950" />
            <span>Sound Safari</span>{recommendedGames.includes('sound_safari') && <span className="rounded-full bg-emerald-300 px-1.5 py-0.5 text-[9px] text-indigo-950">FOR YOU</span>}
          </button>
        </div>


        <div className="flex items-center gap-1.5 bg-amber-300 border-2 border-indigo-950 px-3 py-1.5 rounded-xl text-xs font-black text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
          <Flame className="w-4 h-4 text-amber-600 fill-amber-500" />
          <span>{streak} Streak!</span>
        </div>
      </div>


      <div className="px-4 md:px-6 py-3 bg-white border-b-2 border-indigo-100">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-900"><span className="rounded-full bg-indigo-100 px-3 py-1">Age group: {ageBandLabel}</span><span className="text-indigo-700">Recommended games are highlighted for this age group; difficulty still adapts to performance.</span></div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest font-black text-indigo-500">Adventure Progress</p>
            <p className="text-sm font-black text-indigo-950">Level {gameLevel} of 12 · {levelNames[gameLevel - 1]} · {levelDifficulty}</p>
          </div>
          <div className="flex gap-1.5 flex-wrap justify-end">
            {levelNames.map((name, index) => {
              const level = index + 1;
              const selected = level === gameLevel;
              return (
                <button key={name} onClick={() => { if (level > maxUnlockedLevel) return; setGameLevel(level); localStorage.setItem(`curiosity_game_level_v3_${profile.name}_${activeGame}`, String(level)); const savedCorrect = Number(localStorage.getItem(`curiosity_game_stage_correct_v1_${profile.name}_${activeGame}_${level}`) || '0'); setStageCorrectCount(Number.isFinite(savedCorrect) ? Math.max(0, Math.min(STAGE_CORRECT_REQUIRED, savedCorrect)) : 0); }} disabled={level > maxUnlockedLevel} title={level > maxUnlockedLevel ? `Complete previous levels to unlock ${name}` : `Replay Level ${level}: ${name}`} aria-pressed={selected} className={`w-7 h-7 rounded-lg border-2 text-[10px] font-black transition-all disabled:cursor-not-allowed disabled:opacity-35 ${selected ? 'bg-amber-400 border-indigo-950 text-indigo-950 scale-110' : level <= maxUnlockedLevel ? 'bg-emerald-200 border-indigo-950 text-indigo-950 hover:bg-emerald-300' : 'bg-slate-200 border-slate-400 text-slate-500'}`}>{level > maxUnlockedLevel ? '🔒' : level}</button>
              );
            })}
          </div>
        </div>
        <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden border border-indigo-100">
          <div className="h-full bg-gradient-to-r from-sky-400 via-purple-400 to-amber-400 transition-all" style={{ width: `${(gameLevel / 12) * 100}%` }} />
        </div>
        <p className="mt-1 text-[10px] text-indigo-900/60 font-bold">Stage mastery: {stageCorrectCount}/{STAGE_CORRECT_REQUIRED} correct answers. Answer three challenges correctly to unlock the next stage. Progress is saved separately for each game; unlocked stages can be replayed.</p>
      </div>

      <div id="game-active-viewport" className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC]">

        {activeGame === 'comet_video_lessons' && (
          <div id="game-comet-video-lessons-view" className="h-full">
            <CometVideoLessons
              profile={profile}
              toyState={toyState}
              onUpdateToyState={onUpdateToyState}
              onAddStars={onAddStars}
              onAddXP={onAddXP}
              onAddTelemetry={onAddTelemetry}
            />
          </div>
        )}


        {activeGame === 'wheel_of_wonder' && (
          <div id="game-wheel-wonder-view" className="max-w-4xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              <div className="lg:col-span-5 bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 flex flex-col items-center justify-center space-y-4">
                <div className="text-center">
                  <h3 className="font-black text-indigo-950 text-base flex items-center justify-center gap-1.5">
                    <span>🎡 Spin the Wonder Wheel!</span>
                  </h3>
                  <p className="text-xs text-indigo-900/60 font-bold">Discover fascinating science & nature secrets</p>
                </div>


                <div className="relative w-56 h-56 flex items-center justify-center my-2">

                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[22px] border-t-rose-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />


                  <motion.div
                    animate={{ rotate: wheelAngle }}
                    transition={{
                      duration: isSpinning ? 2.4 : 0,
                      ease: [0.2, 0.8, 0.2, 1]
                    }}
                    className="w-52 h-52 rounded-full border-4 border-indigo-950 shadow-[0_0_15px_rgba(0,0,0,0.15)] relative overflow-hidden flex items-center justify-center bg-indigo-950"
                  >

                    {wonderCards.map((card, idx) => {
                      const rotation = idx * 60;
                      return (
                        <div
                          key={card.id}
                          className={`absolute w-full h-full top-0 left-0 flex flex-col items-center pt-2 origin-center`}
                          style={{
                            transform: `rotate(${rotation}deg)`,
                            clipPath: 'polygon(50% 50%, 21% 0%, 79% 0%)',
                            backgroundColor:
                              idx === 0
                                ? '#f59e0b'
                                : idx === 1
                                ? '#10b981'
                                : idx === 2
                                ? '#38bdf8'
                                : idx === 3
                                ? '#a855f7'
                                : idx === 4
                                ? '#ec4899'
                                : '#f97316'
                          }}
                        >
                          <span className="text-2xl mt-1 select-none filter drop-shadow-sm">{card.emoji}</span>
                        </div>
                      );
                    })}


                    <div className="w-14 h-14 rounded-full bg-white border-2 border-indigo-950 z-10 flex items-center justify-center shadow-[2px_2px_0px_0px_#1e1b4b] text-base font-black text-indigo-950">
                      ⭐
                    </div>
                  </motion.div>
                </div>


                <button
                  id="spin-wonder-wheel-btn"
                  onClick={handleSpinWheel}
                  disabled={isSpinning}
                  className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 border-2 border-indigo-950 text-indigo-950 font-black text-sm shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-indigo-950" />
                  <span>{isSpinning ? 'Spinning the Wheel...' : 'Spin The Wonder Wheel!'}</span>
                </button>
              </div>


              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 md:p-6 space-y-5">

                  <div className="flex items-center justify-between border-b-2 border-indigo-100 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl bg-amber-100 p-2 rounded-2xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
                        {selectedWonder.emoji}
                      </span>
                      <div>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border border-indigo-950 ${selectedWonder.tagColor} text-indigo-950`}>
                          {selectedWonder.topic}
                        </span>
                        <h4 className="font-black text-indigo-950 text-base md:text-lg mt-0.5">{selectedWonder.title}</h4>
                      </div>
                    </div>

                    <button
                      onClick={() => speakText(`${selectedWonder.title}! ${selectedWonder.fact}`, { pitch: 1.3 })}
                      className="p-2.5 rounded-xl bg-sky-200 hover:bg-sky-300 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer"
                      title="Read Aloud with Lumi"
                    >
                      <Volume2 className="w-5 h-5 text-indigo-950" />
                    </button>
                  </div>


                  <div className="bg-indigo-50/80 border-2 border-indigo-950 rounded-2xl p-4 text-indigo-950 text-sm leading-relaxed shadow-[2px_2px_0px_0px_#1e1b4b]">
                    <div className="flex items-center gap-2 mb-1.5 font-black text-xs text-indigo-950">
                      <span>💡 Amazing Wonder Fact:</span>
                    </div>
                    <p className="font-medium">{selectedWonder.fact}</p>
                  </div>


                  <div className="pt-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs md:text-sm text-indigo-950 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" />
                        <span>Quick Knowledge Quiz (+10 Stars)</span>
                      </span>
                      {wonderQuizAnswered && (
                        <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-lg border border-indigo-950">
                          {wonderQuizSelected === selectedWonder.quiz.correctIndex ? '🌟 Correct!' : '💡 Reviewed'}
                        </span>
                      )}
                    </div>

                    <p className="font-bold text-xs md:text-sm text-indigo-950">{selectedWonder.quiz.question}</p>


                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedWonder.quiz.options.map((opt, idx) => {
                        const isSelected = wonderQuizSelected === idx;
                        const isCorrect = idx === selectedWonder.quiz.correctIndex;

                        let btnClass = 'bg-white hover:bg-amber-50 border-2 border-indigo-950 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]';
                        if (wonderQuizAnswered) {
                          if (isCorrect) {
                            btnClass = 'bg-emerald-300 border-2 border-indigo-950 text-indigo-950 font-black shadow-[2px_2px_0px_0px_#1e1b4b]';
                          } else if (isSelected && !isCorrect) {
                            btnClass = 'bg-rose-200 border-2 border-indigo-950 text-indigo-950 font-black shadow-[2px_2px_0px_0px_#1e1b4b]';
                          } else {
                            btnClass = 'bg-slate-100 border border-slate-200 opacity-60 text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={wonderQuizAnswered}
                            onClick={() => handleWonderQuizSubmit(idx)}
                            className={`p-3 rounded-xl text-xs font-black text-left transition-all flex items-center justify-between active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer ${btnClass}`}
                          >
                            <span>{opt}</span>
                            {wonderQuizAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-indigo-950 flex-shrink-0 ml-1" />}
                            {wonderQuizAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-indigo-950 flex-shrink-0 ml-1" />}
                          </button>
                        );
                      })}
                    </div>

                    {wonderQuizAnswered && (
                      <div className="bg-emerald-100 border-2 border-indigo-950 rounded-xl p-3 text-xs font-medium text-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b] mt-2">
                        <span className="font-black">Lumi says: </span>
                        {selectedWonder.quiz.explanation}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {activeGame === 'sound_safari' && (
          <div id="game-sound-safari-view" className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 md:p-6 space-y-5">
              <div className="border-b-2 border-indigo-100 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-indigo-950 text-base md:text-lg flex items-center gap-2">
                    <Headphones className="w-5 h-5 text-amber-500" />
                    <span>Curiosity Sound Safari & Acoustics Lab</span>
                  </h3>
                  <p className="text-xs text-indigo-900/60 font-bold">
                    Tap sound pads to hear real synthesized acoustic frequencies and discover the science behind each sound!
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-amber-300 border-2 border-indigo-950 px-3 py-1 rounded-xl text-xs font-black text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
                  <Music className="w-3.5 h-3.5" />
                  <span>Audio Synthesizer Ready</span>
                </div>
              </div>


              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {safariSounds.map(item => {
                  const isSelected = activeSafari.id === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTriggerSafariSound(item)}
                      className={`p-3.5 rounded-2xl border-2 border-indigo-950 flex flex-col items-center justify-center text-center transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                        isSelected
                          ? 'bg-amber-300 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-1'
                          : 'bg-white hover:bg-indigo-50 shadow-[2px_2px_0px_0px_#1e1b4b]'
                      }`}
                    >
                      <span className="text-3xl mb-1.5">{item.emoji}</span>
                      <span className="font-black text-xs text-indigo-950 leading-tight">{item.name}</span>
                      <span className="text-[10px] text-indigo-900/60 font-bold mt-1">{item.category}</span>
                    </button>
                  );
                })}
              </div>


              <div className="bg-indigo-950 text-white rounded-2xl border-2 border-indigo-950 p-5 shadow-[3px_3px_0px_0px_#1e1b4b] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-800 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-amber-400 p-1.5 rounded-xl border border-indigo-950 text-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]">
                      {activeSafari.emoji}
                    </span>
                    <div>
                      <h4 className="font-black text-amber-300 text-base">{activeSafari.name}</h4>
                      <p className="text-xs text-indigo-200 font-bold">{activeSafari.category}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleTriggerSafariSound(activeSafari)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 font-black text-xs border-2 border-white shadow-[2px_2px_0px_0px_#ffffff] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-indigo-950" />
                    <span>Replay Acoustic Frequency</span>
                  </button>
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-indigo-900/80 border border-indigo-800 p-3 rounded-xl space-y-1">
                    <span className="text-[10px] uppercase font-black tracking-wider text-amber-300">Acoustic Loudness & Pressure</span>
                    <p className="font-mono text-sm font-black text-white">{activeSafari.decibels}</p>
                  </div>

                  <div className="bg-indigo-900/80 border border-indigo-800 p-3 rounded-xl space-y-1">
                    <span className="text-[10px] uppercase font-black tracking-wider text-sky-300">Vibration Frequency Wave</span>
                    <p className="font-mono text-sm font-black text-white">{activeSafari.frequency}</p>
                  </div>
                </div>


                <div className="bg-white/10 border border-white/10 rounded-xl p-3.5 text-xs text-indigo-100 leading-relaxed font-medium">
                  <p className="font-black text-amber-300 mb-1">🔬 Acoustic Science for Kids:</p>
                  <p>{activeSafari.explanation}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeGame === 'math_island' && (
          <div id="game-math-island-view" className="max-w-2xl mx-auto space-y-5">
            {isLoadingQuest ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-400 border-2 border-indigo-950 animate-spin mx-auto flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_#1e1b4b]">
                  💎
                </div>
                <p className="text-sm font-black text-indigo-950">Lumi is generating your adaptive math quest...</p>
              </div>
            ) : currentQuest ? (
              <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 md:p-7 space-y-6">

                <div className="flex items-center justify-between border-b-2 border-indigo-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-amber-100 p-1.5 rounded-xl border border-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b]">{currentQuest.visualIcon}</span>
                    <div>
                      <h3 className="font-black text-indigo-950 text-lg">{currentQuest.title}</h3>
                      <p className="text-xs text-indigo-900/60 font-bold capitalize">{currentQuest.difficulty} Level • {currentQuest.subject}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="bg-amber-300 text-indigo-950 border-2 border-indigo-950 text-xs font-black px-3 py-1 rounded-xl flex items-center gap-1 shadow-[2px_2px_0px_0px_#1e1b4b]">
                      <Award className="w-4 h-4 text-indigo-950" />
                      +{Math.round(currentQuest.coinReward * levelRewardMultiplier)} Stars
                    </span>
                  </div>
                </div>


                <div className="bg-sky-100 border-2 border-indigo-950 rounded-xl p-3.5 text-indigo-950 text-sm font-medium flex items-start gap-2.5 shadow-[2px_2px_0px_0px_#1e1b4b]">
                  <Sparkles className="w-4 h-4 text-sky-700 flex-shrink-0 mt-0.5" />
                  <p>{currentQuest.storyPrompt}</p>
                </div>


                <div className="text-center py-3">
                  <h4 className="text-lg md:text-xl font-black text-indigo-950 leading-snug">{currentQuest.question}</h4>
                </div>


                <div className="flex flex-wrap justify-center gap-2.5 py-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      onClick={() => playPuzzleStep()}
                      className="w-11 h-11 rounded-xl bg-amber-300 border-2 border-indigo-950 text-indigo-950 flex items-center justify-center text-lg shadow-[2px_2px_0px_0px_#1e1b4b] cursor-pointer select-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                    >
                      💎
                    </motion.div>
                  ))}
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {currentQuest.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuest.correctAnswerIndex;

                    let btnClass = 'bg-white hover:bg-amber-100 border-2 border-indigo-950 text-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b]';
                    if (hasAnswered) {
                      if (isCorrect) {
                        btnClass = 'bg-emerald-300 border-2 border-indigo-950 text-indigo-950 font-black shadow-[3px_3px_0px_0px_#1e1b4b]';
                      } else if (isSelected && !isCorrect) {
                        btnClass = 'bg-rose-300 border-2 border-indigo-950 text-indigo-950 font-black shadow-[3px_3px_0px_0px_#1e1b4b]';
                      } else {
                        btnClass = 'bg-slate-100 border-2 border-slate-300 opacity-60 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        id={`math-option-btn-${idx}`}
                        disabled={hasAnswered}
                        onClick={() => handleOptionSubmit(idx)}
                        className={`p-4 rounded-xl text-sm md:text-base font-black text-left transition-all flex items-center justify-between active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${btnClass}`}
                      >
                        <span>{option}</span>
                        {hasAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-indigo-950" />}
                        {hasAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-indigo-950" />}
                      </button>
                    );
                  })}
                </div>


                {hasAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="pt-4 border-t-2 border-indigo-100 space-y-4"
                  >
                    <div className="bg-emerald-100 border-2 border-indigo-950 rounded-xl p-4 text-indigo-950 text-sm shadow-[2px_2px_0px_0px_#1e1b4b]">
                      <p className="font-black mb-1">💡 Solution & Explanation:</p>
                      <p className="font-medium">{currentQuest.explanation}</p>
                      {currentQuest.funFact && (
                        <p className="mt-2 text-xs text-emerald-900 font-bold italic border-t border-emerald-300 pt-2">
                          🌟 Fun Fact: {currentQuest.funFact}
                        </p>
                      )}
                    </div>

                    <button
                      id="next-quest-btn"
                      onClick={() => {
                        playClickSound();
                        fetchNewQuest('math');
                      }}
                      className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-500 border-2 border-indigo-950 text-indigo-950 font-black text-sm md:text-base shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>Next Math Adventure</span>
                      <ArrowRight className="w-4 h-4 text-indigo-950" />
                    </button>
                  </motion.div>
                )}


                {!hasAnswered && (
                  <div className="pt-2 flex justify-between items-center text-xs text-indigo-900/60 font-bold">
                    <button
                      onClick={() => {
                        playClickSound();
                        setShowHint(!showHint);
                      }}
                      className="text-indigo-950 hover:text-amber-600 font-black flex items-center gap-1"
                    >
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                    </button>
                    {showHint && (
                      <span className="text-indigo-950 font-bold bg-amber-200 px-3 py-1 rounded-xl border border-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b]">
                        Try counting the space gems one by one!
                      </span>
                    )}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}


        {activeGame === 'word_wizard' && (
          <div id="game-word-wizard-view" className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 md:p-7 space-y-6">
              <div className="flex items-center justify-between border-b-2 border-indigo-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl bg-purple-100 p-1.5 rounded-xl border border-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b]">{wordTarget.emoji}</span>
                  <div>
                    <h3 className="font-black text-indigo-950 text-lg">Phonics Word Speller</h3>
                    <p className="text-xs text-indigo-900/60 font-bold">Tap letters in the correct order to spell the word!</p>
                  </div>
                </div>
                <button
                  onClick={() => speakText(`The word is ${wordTarget.word}. Clue: ${wordTarget.hint}`)}
                  className="p-2.5 rounded-xl bg-purple-200 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  title="Hear Clue"
                >
                  <Volume2 className="w-5 h-5 text-indigo-950" />
                </button>
              </div>


              <div className="bg-purple-100 border-2 border-indigo-950 rounded-xl p-3.5 text-indigo-950 text-sm font-medium flex items-start gap-2.5 shadow-[2px_2px_0px_0px_#1e1b4b]">
                <Sparkles className="w-4 h-4 text-purple-700 flex-shrink-0 mt-0.5" />
                <p><strong>Clue:</strong> {wordTarget.hint}</p>
              </div>


              <div className="flex justify-center gap-2.5 py-4">
                {wordTarget.word.split('').map((letter, idx) => {
                  const filledLetter = spelledLetters[idx];
                  return (
                    <div
                      key={idx}
                      className={`w-12 h-14 md:w-14 md:h-16 rounded-2xl border-2 flex items-center justify-center text-xl md:text-2xl font-black transition-all ${
                        filledLetter
                          ? isWordCorrect
                            ? 'bg-emerald-400 border-indigo-950 text-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b]'
                            : 'bg-amber-300 border-indigo-950 text-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b]'
                          : 'bg-slate-100 border-dashed border-indigo-950/40 text-slate-300'
                      }`}
                    >
                      {filledLetter || '_'}
                    </div>
                  );
                })}
              </div>


              <div className="space-y-2">
                <p className="text-xs font-black text-indigo-950 text-center uppercase tracking-wider">Available Letter Tiles</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {scrambledLetters.map((letter, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleTileClick(letter, idx)}
                      disabled={isWordCorrect}
                      className="w-12 h-14 md:w-14 md:h-16 rounded-2xl bg-white border-2 border-indigo-950 hover:bg-amber-100 text-indigo-950 text-xl md:text-2xl font-black shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center cursor-pointer transition-all"
                    >
                      {letter}
                    </motion.button>
                  ))}
                </div>
              </div>


              <div className="pt-4 border-t-2 border-indigo-100 flex items-center justify-between gap-3">
                <button
                  onClick={handleResetWord}
                  className="px-4 py-2 rounded-xl text-xs font-black text-indigo-950 bg-white hover:bg-indigo-50 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Letters</span>
                </button>

                {isWordCorrect && (
                  <button
                    onClick={handleNextWord}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 border-2 border-indigo-950 font-black text-sm shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Next Mystery Word</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}


        {activeGame === 'code_bot' && (
          <div id="game-code-bot-view" className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5">

            <div className="md:col-span-7 bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-4 space-y-3 flex flex-col items-center justify-center">
              <div className="w-full flex items-center justify-between text-xs text-indigo-950 font-black">
                <span>{profile.age >= 13 ? 'Algorithm Studio: plan and debug a command sequence' : 'Maze Target: Guide Lumi to the Star 🌟'}</span>
                <span className="bg-emerald-300 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full font-black shadow-[1px_1px_0px_0px_#1e1b4b]">Level {gameLevel}</span>
              </div>


              <div className="grid grid-cols-5 gap-1.5 bg-indigo-50 p-2.5 rounded-2xl border-2 border-indigo-950 shadow-inner">
                {Array.from({ length: gridSize * gridSize }).map((_, i) => {
                  const x = i % gridSize;
                  const y = Math.floor(i / gridSize);
                  const isBot = botPos.x === x && botPos.y === y;
                  const isStar = starPos.x === x && starPos.y === y;
                  const isObstacle = obstacles.some(o => o.x === x && o.y === y);

                  return (
                    <div
                      key={i}
                      className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center text-lg md:text-xl font-bold transition-all relative border-2 ${
                        isObstacle
                          ? 'bg-slate-300 border-indigo-950 text-slate-700 shadow-[1px_1px_0px_0px_#1e1b4b]'
                          : 'bg-white border-indigo-950/60'
                      }`}
                    >
                      {isBot && (
                        <motion.div
                          animate={{
                            rotate: botPos.dir * 90,
                            scale: isExecutingCode ? [1, 1.15, 1] : 1
                          }}
                          className="text-2xl"
                        >
                          🤖
                        </motion.div>
                      )}
                      {isStar && !isBot && (
                        <span className="text-2xl animate-pulse">🌟</span>
                      )}
                      {isObstacle && (
                        <span className="text-base">🪨</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {codeSuccess && (
                <div className="w-full bg-emerald-300 border-2 border-indigo-950 text-indigo-950 text-xs p-2.5 rounded-xl text-center font-black flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_#1e1b4b]">
                  <Check className="w-4 h-4 text-indigo-950" />
                  <span>Mission Accomplished! You earned +15 Stars!</span>
                </div>
              )}
            </div>


            <div className="md:col-span-5 bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-4 space-y-4 flex flex-col justify-between">
              <div>
                <h4 className="font-black text-indigo-950 text-sm">{profile.age >= 13 ? 'Algorithm Builder' : 'Visual Code Program'}</h4>
                <p className="text-xs text-indigo-900/60 font-bold mb-3">{profile.age >= 13 ? `Level ${gameLevel}: sequence commands carefully, test the route, and debug the result.` : 'Add directional blocks to build an algorithm:'}</p>


                <div className="grid grid-cols-3 gap-1.5 mb-4">
                  <button
                    onClick={() => addCodeCommand('FORWARD')}
                    className="p-2 rounded-xl bg-sky-200 hover:bg-sky-300 border-2 border-indigo-950 text-indigo-950 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex flex-col items-center gap-1"
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>Forward</span>
                  </button>
                  <button
                    onClick={() => addCodeCommand('TURN_LEFT')}
                    className="p-2 rounded-xl bg-purple-200 hover:bg-purple-300 border-2 border-indigo-950 text-indigo-950 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex flex-col items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Turn Left</span>
                  </button>
                  <button
                    onClick={() => addCodeCommand('TURN_RIGHT')}
                    className="p-2 rounded-xl bg-amber-200 hover:bg-amber-300 border-2 border-indigo-950 text-indigo-950 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex flex-col items-center gap-1"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>Turn Right</span>
                  </button>
                </div>


                <div className="bg-indigo-50 border-2 border-indigo-950 rounded-xl p-3 min-h-[140px] max-h-[180px] overflow-y-auto space-y-1.5">
                  {codeCommands.length === 0 ? (
                    <p className="text-xs text-indigo-900/40 font-bold italic text-center py-6">Your code list is empty. Tap commands above!</p>
                  ) : (
                    codeCommands.map((cmd, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white border-2 border-indigo-950 px-2.5 py-1.5 rounded-lg text-xs font-mono font-black text-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b]">
                        <span className="text-indigo-400 text-[10px]">#{idx + 1}</span>
                        <span>{cmd}</span>
                        <span className="text-emerald-600 font-bold">▶</span>
                      </div>
                    ))
                  )}
                </div>
              </div>


              <div className="flex gap-2 pt-2 border-t-2 border-indigo-100">
                <button
                  onClick={clearCode}
                  className="p-2.5 rounded-xl border-2 border-indigo-950 text-indigo-950 bg-white hover:bg-indigo-50 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  onClick={runCodeBotProgram}
                  disabled={isExecutingCode || codeCommands.length === 0}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-500 border-2 border-indigo-950 disabled:opacity-50 text-indigo-950 font-black text-xs shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-indigo-950" />
                  <span>{isExecutingCode ? 'Running Program...' : 'Run Code'}</span>
                </button>
              </div>
            </div>
          </div>
        )}


        {activeGame === 'science_lab' && (
          <div id="game-science-lab-view" className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 md:p-7 space-y-6">
              <div className="border-b-2 border-indigo-100 pb-4">
                <h3 className="font-black text-indigo-950 text-lg flex items-center gap-2">
                  <Atom className="w-5 h-5 text-amber-500" />
                  <span>Cosmic Planetary Gravity Lab</span>
                </h3>
                <p className="text-xs text-indigo-900/60 font-bold">See how gravity changes on different worlds in our solar system!</p>
              </div>


              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { id: 'earth', name: 'Earth', emoji: '🌍', g: '1.0g' },
                  { id: 'moon', name: 'Moon', emoji: '🌕', g: '0.16g' },
                  { id: 'mars', name: 'Mars', emoji: '🔴', g: '0.38g' },
                  { id: 'jupiter', name: 'Jupiter', emoji: '🪐', g: '2.5g' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      playClickSound();
                      setSelectedPlanetGravity(p.id as any);
                    }}
                    className={`p-3 rounded-2xl border-2 border-indigo-950 text-center transition-all ${
                      selectedPlanetGravity === p.id
                        ? 'bg-amber-300 text-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5 font-black'
                        : 'bg-white text-indigo-950 hover:bg-indigo-50 shadow-[2px_2px_0px_0px_#1e1b4b]'
                    }`}
                  >
                    <div className="text-2xl mb-1">{p.emoji}</div>
                    <div className="font-black text-xs">{p.name}</div>
                    <div className="text-[10px] text-indigo-900/70 font-bold">{p.g}</div>
                  </button>
                ))}
              </div>


              <div className="h-44 bg-indigo-950 rounded-2xl relative overflow-hidden flex flex-col justify-end p-4 border-2 border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b]">
                <div className="absolute top-3 left-4 text-xs text-amber-300 font-mono font-bold">
                  Gravity: {selectedPlanetGravity.toUpperCase()} • Bouncing Space Rock
                </div>


                <motion.div
                  animate={{
                    y: [0, selectedPlanetGravity === 'moon' ? -100 : selectedPlanetGravity === 'jupiter' ? -25 : -65, 0],
                    rotate: [0, 180, 360]
                  }}
                  transition={{
                    duration: selectedPlanetGravity === 'moon' ? 2.2 : selectedPlanetGravity === 'jupiter' ? 0.6 : 1.1,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="w-12 h-12 rounded-full bg-amber-400 border-2 border-indigo-950 text-indigo-950 flex items-center justify-center text-xl shadow-lg mx-auto"
                >
                  🚀
                </motion.div>


                <div className="w-full h-2.5 bg-amber-400 border border-indigo-950 rounded-full mt-2" />
              </div>


              <div className="pt-4 border-t-2 border-indigo-100 space-y-3">
                <h4 className="font-black text-indigo-950 text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Ask Lumi any "Why is...?" Science Question:</span>
                </h4>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scienceQuestion}
                    onChange={(e) => setScienceQuestion(e.target.value)}
                    placeholder="e.g. Why do magnets stick? How do rainbows form?"
                    className="flex-1 px-4 py-2.5 rounded-xl border-2 border-indigo-950 text-sm font-bold text-indigo-950 placeholder-indigo-900/40 bg-indigo-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    onClick={handleAskScience}
                    disabled={!scienceQuestion.trim() || isScienceLoading}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 border-2 border-indigo-950 disabled:opacity-50 text-indigo-950 font-black text-xs shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap cursor-pointer"
                  >
                    {isScienceLoading ? 'Thinking...' : 'Discover!'}
                  </button>
                </div>

                {scienceAnswer && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-amber-100 border-2 border-indigo-950 rounded-xl p-4 text-indigo-950 text-sm leading-relaxed shadow-[2px_2px_0px_0px_#1e1b4b]"
                  >
                    <p className="font-black text-indigo-950 mb-1 flex items-center gap-1.5">
                      <span>🤖 Lumi's Science Discovery:</span>
                    </p>
                    <p className="font-medium">{scienceAnswer}</p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
