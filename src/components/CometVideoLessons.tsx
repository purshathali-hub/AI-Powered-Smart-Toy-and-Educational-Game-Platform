import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Award,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  Flame,
  Star,
  Film,
  Zap,
  BookOpen,
  Sliders,
  Check,
  Shield,
  Swords,
  Rocket,
  Compass,
  Radio,
  Eye,
  Maximize2
} from 'lucide-react';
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

interface CometVideoLessonsProps {
  profile: ChildProfile;
  toyState: PhysicalToyState;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
  onAddStars: (count: number) => void;
  onAddXP: (count: number) => void;
  onAddTelemetry: (type: any, desc: string, data?: any) => void;
}

export interface VideoLesson {
  id: string;
  title: string;
  heroCodename: string;
  badge: string;
  durationSec: number;
  thumbnailEmoji: string;
  superpowerTag: string;
  description: string;
  scenes: {
    title: string;
    chapterNumber: number;
    startSec: number;
    endSec: number;
    heroSubtitle: string;
    narration: string;
    visualPhase: 'outer_space' | 'icy_nucleus' | 'approaching_sun' | 'solar_wind_tails' | 'halley_orbit' | 'meteor_comparison' | 'water_ocean';
    highlightLabel: string;
    hologramPrompt: string;
    heroActionText: string;
    screenFx: 'quantum_warp' | 'energy_surge' | 'solar_flare' | 'vibranium_shield' | 'hyper_boost';
  }[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    sceneReferenceIdx: number;
    explanation: string;
    videoClue: string;
    heroSecretIntel: string;
  }[];
}

export const CometVideoLessons: React.FC<CometVideoLessonsProps> = ({
  profile,
  toyState,
  onUpdateToyState,
  onAddStars,
  onAddXP,
  onAddTelemetry
}) => {
  // Avengers-Themed Cosmic Lessons
  const lessons: VideoLesson[] = [
    {
      id: 'lesson_comet_basics',
      title: 'Cosmic Avengers: Origin of the Frozen Infinity Snowball',
      heroCodename: 'MISSION ARCHIVE #01: THE ICY CORE',
      badge: 'Episode 1 • Cosmic Avengers',
      durationSec: 48,
      thumbnailEmoji: '☄️',
      superpowerTag: 'Cryo-Kinetic Super Armor',
      description: 'Join the Cosmic Avengers Initiative! Discover how deep-space icy titans forge impenetrable nuclei, vaporize into glowing comas, and ignite unstoppable photon tails near the Sun!',
      scenes: [
        {
          chapterNumber: 1,
          title: 'Deep Space Quantum Cryo-Zone',
          startSec: 0,
          endSec: 12,
          heroSubtitle: 'LOCATION: Kuiper Belt & Oort Cloud Outer Perimeter',
          narration: 'Calling all Space Avengers! Beyond Neptune in the freezing dark Oort Cloud and Kuiper Belt, billions of ancient frozen icy titans sleep in deep space waiting for their cosmic launch signal!',
          visualPhase: 'outer_space',
          highlightLabel: 'Freezing Cryo-Vault: Kuiper Belt & Oort Cloud',
          hologramPrompt: 'CLASSIFIED: Oort Cloud contains 1 Trillion Comets!',
          heroActionText: 'WARP DRIVE ENGAGED',
          screenFx: 'quantum_warp'
        },
        {
          chapterNumber: 2,
          title: 'The Vibranium Icy Core: "The Nucleus"',
          startSec: 12,
          endSec: 24,
          heroSubtitle: 'SCANNING INTERNAL STRUCTURE: Solid Frozen Heart',
          narration: 'Target locked! The solid frozen heart of every comet is called the Nucleus! It is forged of frozen water ice, carbon dioxide, dust, and rock. That is why cosmic scientists call comets Dirty Cosmic Snowballs!',
          visualPhase: 'icy_nucleus',
          highlightLabel: 'Solid Icy Core: "The Nucleus" (Frozen Ice + Cosmic Dust)',
          hologramPrompt: 'ENERGY SIGNATURE: Pure Frozen Ice + Rock Core',
          heroActionText: 'CORE ARMOR ACTIVATED',
          screenFx: 'energy_surge'
        },
        {
          chapterNumber: 3,
          title: 'Solar Contact: Glowing Plasma Coma Ignites!',
          startSec: 24,
          endSec: 36,
          heroSubtitle: 'ALERT: Solar Radiation Approaching Critical Heat',
          narration: 'Warning: Approaching the scorching Star of our Galaxy! As the comet dives toward the hot Sun, the ice vaporizes in a flash of energy, wrapping the nucleus in a giant glowing sphere called the Coma!',
          visualPhase: 'approaching_sun',
          highlightLabel: 'Glowing Plasma Shield: "The Coma"',
          hologramPrompt: 'COMA RADIUS: Over 100,000 Kilometers Wide!',
          heroActionText: 'PLASMA SHIELD ONLINE',
          screenFx: 'solar_flare'
        },
        {
          chapterNumber: 4,
          title: 'Solar Wind Blast: The Twin Photon Tails!',
          startSec: 36,
          endSec: 48,
          heroSubtitle: 'DEFENSE MATRIX: Solar Photon Pressure Blast',
          narration: 'Maximum Power! Relentless solar wind and sunlight radiation blast the gas and dust backward at cosmic speed, firing two glorious glowing tails that ALWAYS point away from the Sun!',
          visualPhase: 'solar_wind_tails',
          highlightLabel: 'Solar Wind drives Photon Tails ALWAYS AWAY from Sun!',
          hologramPrompt: 'DIRECTION LOCK: Pushed 180° Directly Away from Sun',
          heroActionText: 'TWIN ION BLASTERS FULL POWER',
          screenFx: 'hyper_boost'
        }
      ],
      quiz: [
        {
          question: 'In the Avengers cosmic mission, what is the solid frozen icy center of a comet called?',
          options: ['The Nucleus', 'The Infinity Engine', 'The Star Base', 'The Reactor Crust'],
          correctIndex: 0,
          sceneReferenceIdx: 1,
          explanation: 'As detected in Mission Scene 2, the solid frozen heart forged of ice and cosmic dust is called the Nucleus!',
          videoClue: 'Rewatch Mission Scene 2: The solid frozen heart is the Nucleus.',
          heroSecretIntel: 'Avengers Intel: The Nucleus is the indestructible icy core of every space comet!'
        },
        {
          question: 'Why does the Avengers Academy nickname comets "Dirty Cosmic Snowballs"?',
          options: [
            'Because they are made of frozen water ice mixed with rocky dust particles',
            'Because alien superheroes threw them in a snow fight',
            'Because they got dusty on the Moon',
            'Because they only fly in December'
          ],
          correctIndex: 0,
          sceneReferenceIdx: 1,
          explanation: 'In our cosmic intel feed, comets are forged from frozen water ice, carbon dioxide, and dark cosmic dust grains!',
          videoClue: 'Rewatch Mission Scene 2: Comets are chunks of ice and dark rocky dust traveling through space.',
          heroSecretIntel: 'Avengers Intel: Ice + Dark Rock = The ultimate cosmic snowball recipe!'
        },
        {
          question: 'What is the glowing plasma gas cloud that explodes around the nucleus when diving near the Sun called?',
          options: ['The Coma', 'The Stark Shield', 'The Sun Halo', 'The Nebula Ring'],
          correctIndex: 0,
          sceneReferenceIdx: 2,
          explanation: 'As revealed in Mission Scene 3, heating ice boils into a massive glowing gas atmosphere called the Coma!',
          videoClue: 'Rewatch Mission Scene 3: The glowing vaporized gas atmosphere is the Coma.',
          heroSecretIntel: 'Avengers Intel: The Coma can expand larger than Jupiter!'
        },
        {
          question: 'In which tactical direction do the blazing twin tails ALWAYS point?',
          options: [
            'Always pointing directly away from the Sun (pushed by Solar Wind)',
            'Always pointing directly towards the Sun',
            'Straight down towards Earth',
            'In random spiral loops'
          ],
          correctIndex: 0,
          sceneReferenceIdx: 3,
          explanation: 'As proven in Mission Scene 4, high-velocity solar wind blasts the tails outward, pointing directly away from the Sun!',
          videoClue: 'Rewatch Mission Scene 4: Solar wind pushes gas and dust away, so tails always face away from the Sun.',
          heroSecretIntel: 'Avengers Intel: Solar Wind is the Sun\'s cosmic repulsor beam!'
        }
      ]
    },
    {
      id: 'lesson_two_tails',
      title: 'The Dual Blaster Tails: Electric Ion vs. Golden Dust',
      heroCodename: 'MISSION ARCHIVE #02: WEAPONS & TAIL PHYSICS',
      badge: 'Episode 2 • Cosmic Avengers',
      durationSec: 36,
      thumbnailEmoji: '⚡',
      superpowerTag: 'Ion Pulse & Stardust Beam',
      description: 'Avengers Assemble! Analyze the dual-beam propulsion system of comets: The laser-sharp blue Ion Plasma Tail vs. The curved Golden Stardust Tail!',
      scenes: [
        {
          chapterNumber: 1,
          title: 'The Electric Blue Ion Plasma Tail',
          startSec: 0,
          endSec: 12,
          heroSubtitle: 'SCANNING BEAM 1: High Energy Ionized Gas Stream',
          narration: 'Avengers, witness Tail Number One! The Ion Tail is charged with electrified gas molecules glowing neon blue, slicing through space in a laser-sharp straight beam!',
          visualPhase: 'solar_wind_tails',
          highlightLabel: 'Laser-Sharp Glowing Neon Blue Ion Tail (Gas + Plasma)',
          hologramPrompt: 'ENERGY: Fluorescing CO+ Gas Ions at 400 km/s',
          heroActionText: 'BLUE ION BEAM ENGAGED',
          screenFx: 'quantum_warp'
        },
        {
          chapterNumber: 2,
          title: 'The Curved Golden Stardust Tail',
          startSec: 12,
          endSec: 24,
          heroSubtitle: 'SCANNING BEAM 2: Heavy Reflected Solar Stardust',
          narration: 'Now behold Tail Number Two! The Dust Tail is packed with microscopic rock crystals and pebble grains that reflect sunlight with a golden glow, curving along the comet\'s flight path!',
          visualPhase: 'solar_wind_tails',
          highlightLabel: 'Curved Golden-White Dust Tail (Follows Orbit Track)',
          hologramPrompt: 'SPECTRAL SIGNATURE: Golden Silicate Stardust',
          heroActionText: 'GOLDEN DUST SWORD DRAWN',
          screenFx: 'energy_surge'
        },
        {
          chapterNumber: 3,
          title: 'Intergalactic Mega-Scale: 100 Million Miles!',
          startSec: 24,
          endSec: 36,
          heroSubtitle: 'RANGE COMPUTATION: Cosmic Scale Beyond Imagination',
          narration: 'Sensors report unprecedented magnitude! A single comet\'s glowing tail can stretch over 100 million miles across the Solar System—longer than the distance from Earth to the Sun!',
          visualPhase: 'halley_orbit',
          highlightLabel: 'Tails stretch over 100 MILLION MILES through Space!',
          hologramPrompt: 'SCALE: Longer than Earth-to-Sun Distance (1 AU)!',
          heroActionText: 'COSMIC SCALE UNLOCKED',
          screenFx: 'hyper_boost'
        }
      ],
      quiz: [
        {
          question: 'What color does the straight laser-like gas Ion Tail glow in the Avengers video?',
          options: ['Electric Neon Blue', 'Bright Red Stripes', 'Pitch Black', 'Neon Pink Polka Dots'],
          correctIndex: 0,
          sceneReferenceIdx: 0,
          explanation: 'As detected in Mission Scene 1, ionized gas molecules glow in a brilliant electric neon blue laser stream!',
          videoClue: 'Rewatch Scene 1: The straight gas Ion Tail glows bright neon blue!',
          heroSecretIntel: 'Avengers Intel: Electric neon blue is the hallmark of solar-ionized gases!'
        },
        {
          question: 'Why does the golden Dust Tail curve instead of traveling in a straight line?',
          options: [
            'Because heavier dust grains follow the comet’s curved orbital flight path',
            'Because the comet is doing superhero barrel rolls',
            'Because space wind is looping in circles',
            'Because stardust is made of bouncy springs'
          ],
          correctIndex: 0,
          sceneReferenceIdx: 1,
          explanation: 'As revealed in Mission Scene 2, heavier dust grains lag slightly behind along the comet’s orbital trajectory!',
          videoClue: 'Rewatch Scene 2: Heavier dust particles curve behind the comet along its orbital trajectory.',
          heroSecretIntel: 'Avengers Intel: Momentum keeps heavier dust curving along the orbital track!'
        },
        {
          question: 'How gigantic can a superhero comet\'s glowing tail stretch across space?',
          options: [
            'Over 100 million miles (longer than Earth all the way to the Sun!)',
            'Only 10 feet long',
            'The size of a school bus',
            'Just 1 kilometer'
          ],
          correctIndex: 0,
          sceneReferenceIdx: 2,
          explanation: 'In Mission Scene 3, cosmic sensors proved tails can stretch across 100 million miles of outer space!',
          videoClue: 'Rewatch Scene 3: Comet tails can stretch for over 100 million miles through space!',
          heroSecretIntel: 'Avengers Intel: 100,000,000 miles is one of the largest structures in our Solar System!'
        }
      ]
    },
    {
      id: 'lesson_halley_orbit',
      title: 'Halley\'s Legend: The 76-Year Cosmic Loop',
      heroCodename: 'MISSION ARCHIVE #03: ORBITAL DEFENSE & SHOOTING STARS',
      badge: 'Episode 3 • Cosmic Avengers',
      durationSec: 36,
      thumbnailEmoji: '🪐',
      superpowerTag: 'Elliptical Hyper-Loop',
      description: 'Track the most legendary space titan in history: Halley\'s Comet! Learn how its 76-year oval hyper-loop triggers spectacular annual shooting star showers on Earth!',
      scenes: [
        {
          chapterNumber: 1,
          title: 'Halley\'s Epic 76-Year Return Loop',
          startSec: 0,
          endSec: 12,
          heroSubtitle: 'LEGENDARY TITAN: 1P/Halley Orbital Tracking',
          narration: 'Behold the most legendary cosmic wanderer! Halley\'s Comet rockets across deep space, returning to visit Earth and the Sun once every 75 to 76 years!',
          visualPhase: 'halley_orbit',
          highlightLabel: 'Halley\'s Comet Returns to Earth Every 75-76 Years!',
          hologramPrompt: 'PERIODICITY: 75.3 Earth Years per Loop',
          heroActionText: 'TIME-LOOP SENSORS ACTIVE',
          screenFx: 'quantum_warp'
        },
        {
          chapterNumber: 2,
          title: 'The Great Stretched Elliptical Orbit',
          startSec: 12,
          endSec: 24,
          heroSubtitle: 'ORBITAL MECHANICS: Stretched Oval Trajectory',
          narration: 'Comets do not move in basic circles! They fly in hyper-stretched cosmic ovals called elliptical orbits, spending decades in the deep freeze before swooping past the Sun!',
          visualPhase: 'halley_orbit',
          highlightLabel: 'Giant Stretched Oval Trajectory: "Ellipse"',
          hologramPrompt: 'ECCENTRICITY: 0.967 Super-Stretched Oval',
          heroActionText: 'HYPER-ORBIT TRACER ONLINE',
          screenFx: 'energy_surge'
        },
        {
          chapterNumber: 3,
          title: 'Meteor Showers: The Stardust Legacy on Earth',
          startSec: 24,
          endSec: 36,
          heroSubtitle: 'DEFENSE GRID: Earth Enters Comet Debris Trail',
          narration: 'When planet Earth flies through the dusty debris left behind by Halley\'s Comet, the tiny specks burn up in our sky, igniting breathtaking shooting star meteor showers!',
          visualPhase: 'meteor_comparison',
          highlightLabel: 'Leftover Comet Trails Create Annual Meteor Showers on Earth!',
          hologramPrompt: 'EVENT: Orionid & Eta Aquariid Meteor Showers!',
          heroActionText: 'METEOR SHOWER SPECTACLE',
          screenFx: 'hyper_boost'
        }
      ],
      quiz: [
        {
          question: 'How many years does it take for the legendary Halley’s Comet to complete its orbit and return to Earth?',
          options: ['Every 75 to 76 years', 'Every 2 days', 'Every 1,000 years', 'Every 6 months'],
          correctIndex: 0,
          sceneReferenceIdx: 0,
          explanation: 'In Mission Scene 1, our cosmic monitors confirmed Halley\'s Comet completes its circuit every 75 to 76 years!',
          videoClue: 'Rewatch Scene 1: Halley\'s comet returns approximately every 75 to 76 years.',
          heroSecretIntel: 'Avengers Intel: Halley\'s next flyby is predicted for the year 2061!'
        },
        {
          question: 'What shape is a superhero comet\'s orbital trajectory around the Sun?',
          options: ['A giant stretched-out oval (ellipse)', 'A perfect square', 'A zig-zag triangle', 'A spiral corkscrew'],
          correctIndex: 0,
          sceneReferenceIdx: 1,
          explanation: 'As tracked in Mission Scene 2, comet paths are extreme stretched ovals called elliptical orbits!',
          videoClue: 'Rewatch Scene 2: Comets travel in giant stretched-out ovals called elliptical orbits.',
          heroSecretIntel: 'Avengers Intel: Gravity catapults the comet around the Sun like a cosmic slingshot!'
        },
        {
          question: 'What creates the dazzling shooting star meteor showers visible in Earth’s night sky?',
          options: [
            'Earth flying through the leftover dust trails shed by comets',
            'Space satellites turning on their high-beams',
            'Alien laser light shows',
            'Clouds bumping into the Moon'
          ],
          correctIndex: 0,
          sceneReferenceIdx: 2,
          explanation: 'As explained in Mission Scene 3, meteor showers occur when Earth passes through cosmic dust trails left by comets!',
          videoClue: 'Rewatch Scene 3: Earth passes through comet debris, creating meteor showers.',
          heroSecretIntel: 'Avengers Intel: Every shooting star is a microscopic piece of a comet burning in Earth\'s upper sky!'
        }
      ]
    },
    {
      id: 'lesson_comet_vs_meteor',
      title: 'Comet Titan vs. Meteor Flash: The Battle for Earth\'s Oceans',
      heroCodename: 'MISSION ARCHIVE #04: THE ANCIENT OCEAN DELIVERY',
      badge: 'Episode 4 • Cosmic Avengers',
      durationSec: 36,
      thumbnailEmoji: '🌊',
      superpowerTag: 'Ocean Genesis Cannon',
      description: 'Discover the epic difference between a 1-second shooting star meteor and a massive space comet, and how ancient icy comet strikes delivered the water for Earth\'s oceans!',
      scenes: [
        {
          chapterNumber: 1,
          title: 'Meteor Flash: The 1-Second Atmospheric Burn',
          startSec: 0,
          endSec: 12,
          heroSubtitle: 'ATMOSPHERIC SCAN: Microscopic Pebble Friction',
          narration: 'Attention Avengers! A shooting star or meteor is merely a tiny speck of dust burning up in Earth\'s upper atmosphere for just one quick second of flash!',
          visualPhase: 'meteor_comparison',
          highlightLabel: 'Meteor: Tiny dust pebble burning in Earth atmosphere (1-2 seconds)',
          hologramPrompt: 'SPEED: 70 km/s Atmospheric Vaporization',
          heroActionText: 'METEOR FLASH CAPTURED',
          screenFx: 'quantum_warp'
        },
        {
          chapterNumber: 2,
          title: 'Comet Titan: The Mountain That Shines For Months',
          startSec: 12,
          endSec: 24,
          heroSubtitle: 'SPACE SURVEILLANCE: Massive Kilometers-Wide Icy World',
          narration: 'In contrast, a true comet is a gigantic icy mountain kilometers wide traveling far out in deep space, shining brilliantly in the night sky for weeks or months!',
          visualPhase: 'outer_space',
          highlightLabel: 'Comet: Giant icy mountain in deep space (visible for months)',
          hologramPrompt: 'SIZE: 1 to 50 Kilometers in Diameter!',
          heroActionText: 'TITAN SENSORS ENGAGED',
          screenFx: 'energy_surge'
        },
        {
          chapterNumber: 3,
          title: 'Ocean Genesis: Comets Delivered Earth\'s Water!',
          startSec: 24,
          endSec: 36,
          heroSubtitle: 'HISTORIC ARCHIVE: Early Solar System Heavy Bombardment',
          narration: 'Epic Discovery! Billions of years ago when Earth was young, millions of icy comets impacted our planet, delivering the precious water that created our vast blue oceans!',
          visualPhase: 'water_ocean',
          highlightLabel: 'Ancient Icy Comet Impacts Delivered Water to Earth\'s Oceans!',
          hologramPrompt: 'IMPACT: Provided Essential Water for Earth\'s Oceans!',
          heroActionText: 'LIFE ORIGIN MATRIX ACTIVATED',
          screenFx: 'hyper_boost'
        }
      ],
      quiz: [
        {
          question: 'How long does a shooting star meteor flash compared to a massive space comet in our sky?',
          options: [
            'A meteor flashes for 1-2 seconds, while a comet shines in space for weeks or months',
            'Both disappear in 1 millisecond',
            'Meteors last for 100 years and comets only 1 second',
            'Neither can ever be seen from Earth'
          ],
          correctIndex: 0,
          sceneReferenceIdx: 0,
          explanation: 'In Mission Scene 1 and 2, we learned meteors flash in 1 second in our atmosphere, while giant comets shine in deep space for months!',
          videoClue: 'Rewatch Scene 1 & 2: Meteors burn in 1 second; comets shine in space for weeks or months.',
          heroSecretIntel: 'Avengers Intel: Meteors burn in our sky; comets orbit far out in the Solar System!'
        },
        {
          question: 'What vital liquid did ancient icy comets help deliver to planet Earth billions of years ago?',
          options: ['Water that filled our giant blue oceans', 'Liquid strawberry soda', 'Green radioactive goo', 'Hot liquid magma'],
          correctIndex: 0,
          sceneReferenceIdx: 2,
          explanation: 'As discovered in Mission Scene 3, comets are rich in water ice, and ancient impacts helped fill Earth\'s oceans!',
          videoClue: 'Rewatch Scene 3: Icy comets crashed into young Earth, bringing water for our oceans.',
          heroSecretIntel: 'Avengers Intel: The water in your drinking glass may have come from an ancient comet!'
        }
      ]
    }
  ];

  // Active Lesson State
  const [selectedLesson, setSelectedLesson] = useState<VideoLesson>(lessons[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'video' | 'quiz' | 'simulator'>('video');
  const [heroHologramMode, setHeroHologramMode] = useState(true);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);

  // Quiz State
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  // Simulator State
  const [simDistanceToSun, setSimDistanceToSun] = useState(45);
  const [simIceContent, setSimIceContent] = useState(80);
  const [simSolarWindSpeed, setSimSolarWindSpeed] = useState(65);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Current Scene helper
  const currentScene = selectedLesson.scenes.find(
    s => currentTimeSec >= s.startSec && currentTimeSec < s.endSec
  ) || selectedLesson.scenes[selectedLesson.scenes.length - 1];

  // Video Playback Timer Loop
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTimeSec(prev => {
          const next = prev + 0.25 * playbackSpeed;
          if (next >= selectedLesson.durationSec) {
            setIsPlaying(false);
            stopSpeaking();
            playSafariSound('hero_fanfare');
            confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });
            onAddStars(10);
            onAddXP(50);
            onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#38bdf8', action: 'dance' });
            return selectedLesson.durationSec;
          }
          return next;
        });
      }, 250);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, selectedLesson.durationSec]);

  // Handle Speech Narration on Scene Change
  const lastNarratedSceneTitle = useRef<string>('');
  useEffect(() => {
    if (isPlaying && currentScene && currentScene.title !== lastNarratedSceneTitle.current) {
      lastNarratedSceneTitle.current = currentScene.title;
      playSafariSound('laser');
      if (!isMuted) {
        speakText(currentScene.narration, { pitch: 1.15, rate: 1.05 });
      }
      onUpdateToyState({
        oledEmotion: 'curious',
        ledColor: '#38bdf8',
        action: 'wiggle_ears'
      });
      onAddTelemetry('voice_out', `Avengers Cosmic Video Scene: "${currentScene.title}"`);
    }
  }, [currentScene?.title, isPlaying, isMuted]);

  // Canvas 2D Avengers Cinematic Cosmic Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const render = () => {
      time += 0.035;
      const width = canvas.width;
      const height = canvas.height;

      // 1. Deep Space Cosmic Quantum Gradient
      const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, width * 0.7);
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(0.5, '#090d1f');
      bgGrad.addColorStop(1, '#020617');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Quantum Grid Gridlines (Avengers HUD Style)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Starfield with Warp Streaks
      for (let i = 0; i < 90; i++) {
        const starX = (Math.sin(i * 99 + time * 0.08) * 0.5 + 0.5) * width;
        const starY = (Math.cos(i * 33 + time * 0.04) * 0.5 + 0.5) * height;
        const radius = (Math.sin(i * 12 + time * 2.5) * 0.5 + 0.5) * 1.8 + 0.6;

        ctx.beginPath();
        ctx.arc(starX, starY, radius, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? '#38bdf8' : i % 5 === 0 ? '#fbbf24' : '#f43f5e';
        ctx.fill();

        // Warp Streak
        if (i % 6 === 0) {
          ctx.beginPath();
          ctx.moveTo(starX, starY);
          ctx.lineTo(starX - 18, starY);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // 2. The Radiant Sun (Nuclear Plasma Reactor Core)
      const sunX = width * 0.12;
      const sunY = height * 0.5;
      const sunRadius = 45;

      // Sun Corona Shockwave Flares
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 160);
      sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
      sunGlow.addColorStop(0.3, 'rgba(249, 115, 22, 0.55)');
      sunGlow.addColorStop(0.7, 'rgba(239, 68, 68, 0.25)');
      sunGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 160, 0, Math.PI * 2);
      ctx.fill();

      // Sun Body
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRadius + Math.sin(time * 3.5) * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();

      // Solar Corona Plasma Arcs
      for (let a = 0; a < 12; a++) {
        const angle = a * (Math.PI / 6) + time * 0.7;
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(angle) * (sunRadius + 2), sunY + Math.sin(angle) * (sunRadius + 2));
        ctx.lineTo(sunX + Math.cos(angle) * (sunRadius + 28), sunY + Math.sin(angle) * (sunRadius + 28));
        ctx.strokeStyle = a % 2 === 0 ? '#fde047' : '#f97316';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Avengers HUD Target Ring on Sun
      ctx.beginPath();
      ctx.arc(sunX, sunY, 65, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fef08a';
      ctx.font = 'black 11px sans-serif';
      ctx.fillText('☀️ THE SUN [PLASMA REACTOR]', sunX - 45, sunY + sunRadius + 28);

      // 3. Solar Wind Photon Stream Beams (Laser Stream Moving Right)
      for (let l = 0; l < 7; l++) {
        const lineY = height * 0.15 + l * (height * 0.12);
        const waveX = ((time * 85 + l * 45) % (width - sunX)) + sunX;
        const beamGrad = ctx.createLinearGradient(waveX, lineY, waveX + 35, lineY);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
        beamGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.8)');
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0.9)');
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(waveX, lineY);
        ctx.lineTo(waveX + 35, lineY);
        ctx.stroke();
      }

      // 4. Comet Position calculation along high-speed orbit
      const progressFrac = Math.min(1, Math.max(0, currentTimeSec / (selectedLesson.durationSec || 1)));
      const cometX = width * 0.45 + Math.sin(progressFrac * Math.PI) * (width * 0.42);
      const cometY = height * 0.22 + (progressFrac * height * 0.55);

      const dx = cometX - sunX;
      const dy = cometY - sunY;
      const distToSun = Math.sqrt(dx * dx + dy * dy);
      const normalizedSunDist = Math.max(0.15, Math.min(1.0, distToSun / (width * 0.7)));

      const awayAngle = Math.atan2(dy, dx);
      const tailLength = Math.max(90, (1.25 - normalizedSunDist) * (width * 0.6));

      // 5. DRAW ION TAIL (Avengers Neon Blue Photon Blaster Beam)
      ctx.save();
      ctx.translate(cometX, cometY);
      ctx.rotate(awayAngle);

      // Outer Ion Glow
      const ionGlow = ctx.createLinearGradient(0, 0, tailLength * 1.25, 0);
      ionGlow.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
      ionGlow.addColorStop(0.2, 'rgba(14, 165, 233, 0.75)');
      ionGlow.addColorStop(0.6, 'rgba(99, 102, 241, 0.4)');
      ionGlow.addColorStop(1, 'rgba(3, 105, 161, 0)');

      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(tailLength * 1.25, -2);
      ctx.lineTo(tailLength * 1.25, 2);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fillStyle = ionGlow;
      ctx.fill();

      // Core Laser Line in Ion Tail
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(tailLength * 1.15, 0);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'black 11px sans-serif';
      ctx.fillText('⚡ 1. ION PLASMA TAIL (GAS)', tailLength * 0.45, -14);
      ctx.restore();

      // 6. DRAW DUST TAIL (Curved Golden Stardust Blaster)
      ctx.save();
      ctx.translate(cometX, cometY);
      const curveOffsetAngle = awayAngle - 0.32;
      ctx.rotate(curveOffsetAngle);

      const dustGrad = ctx.createLinearGradient(0, 0, tailLength * 0.95, 0);
      dustGrad.addColorStop(0, 'rgba(253, 230, 138, 0.95)');
      dustGrad.addColorStop(0.4, 'rgba(251, 191, 36, 0.6)');
      dustGrad.addColorStop(0.8, 'rgba(245, 158, 11, 0.25)');
      dustGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(tailLength * 0.5, 34, tailLength * 0.95, 42);
      ctx.lineTo(tailLength * 0.95, 54);
      ctx.quadraticCurveTo(tailLength * 0.5, 38, 0, 12);
      ctx.closePath();
      ctx.fillStyle = dustGrad;
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.font = 'black 11px sans-serif';
      ctx.fillText('✨ 2. CURVED DUST TAIL', tailLength * 0.4, 45);
      ctx.restore();

      // 7. DRAW COMA (Vibranium Glowing Cyan Energy Shield)
      const comaRadius = Math.max(20, (1.25 - normalizedSunDist) * 44);
      const comaGlow = ctx.createRadialGradient(cometX, cometY, 2, cometX, cometY, comaRadius);
      comaGlow.addColorStop(0, 'rgba(52, 211, 153, 0.98)');
      comaGlow.addColorStop(0.4, 'rgba(56, 189, 248, 0.7)');
      comaGlow.addColorStop(0.8, 'rgba(16, 185, 129, 0.2)');
      comaGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');

      ctx.fillStyle = comaGlow;
      ctx.beginPath();
      ctx.arc(cometX, cometY, comaRadius, 0, Math.PI * 2);
      ctx.fill();

      // Coma Plasma Pulse Rings
      ctx.beginPath();
      ctx.arc(cometX, cometY, comaRadius * 0.85 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 8. DRAW NUCLEUS (Iron-Clad Icy Vibranium Mountain)
      ctx.beginPath();
      ctx.arc(cometX, cometY, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      // Micro Craters on Nucleus
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(cometX - 3, cometY - 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cometX + 3, cometY + 3, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Avengers HUD Targeting Reticle over Nucleus
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      // Reticle Box
      const boxSize = 22;
      ctx.strokeRect(cometX - boxSize, cometY - boxSize, boxSize * 2, boxSize * 2);
      // Reticle Corners
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cometX - boxSize - 3, cometY - boxSize + 6);
      ctx.lineTo(cometX - boxSize - 3, cometY - boxSize - 3);
      ctx.lineTo(cometX - boxSize + 6, cometY - boxSize - 3);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'black 11px sans-serif';
      ctx.fillText('☄️ CORE NUCLEUS', cometX - 36, cometY - 26);

      // 9. Top Avengers HUD Mission Bar
      ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
      ctx.fillRect(10, 10, width - 20, 36);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(10, 10, width - 20, 36);

      // Avengers Emblem
      ctx.fillStyle = '#ef4444';
      ctx.font = 'black 14px sans-serif';
      ctx.fillText('🅰️ AVENGERS HUD', 20, 33);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`SCENE 0${currentScene.chapterNumber}: ${currentScene.title.toUpperCase()}`, 160, 33);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(currentScene.heroActionText, width - 220, 33);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentTimeSec, selectedLesson, currentScene]);

  // Video Controls
  const handleTogglePlay = () => {
    playSafariSound('laser');
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeaking();
    } else {
      if (currentTimeSec >= selectedLesson.durationSec) {
        setCurrentTimeSec(0);
      }
      setIsPlaying(true);
    }
  };

  const handleRestartVideo = () => {
    playSafariSound('hero_fanfare');
    stopSpeaking();
    setCurrentTimeSec(0);
    setIsPlaying(true);
  };

  const handleSeekScene = (sceneIdx: number) => {
    playSafariSound('laser');
    stopSpeaking();
    const targetSec = selectedLesson.scenes[sceneIdx].startSec;
    setCurrentTimeSec(targetSec);
    setIsPlaying(true);
  };

  const handleSelectLesson = (lesson: VideoLesson) => {
    playSafariSound('hero_fanfare');
    stopSpeaking();
    setSelectedLesson(lesson);
    setCurrentTimeSec(0);
    setIsPlaying(true);
    setCurrentQuizIdx(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setQuizScore(0);
  };

  // Quiz Handling
  const handleQuizAnswer = (optIdx: number) => {
    if (hasAnswered) return;
    setSelectedOption(optIdx);
    setHasAnswered(true);

    const currentQ = selectedLesson.quiz[currentQuizIdx];
    const isCorrect = optIdx === currentQ.correctIndex;

    if (isCorrect) {
      playSafariSound('hero_fanfare');
      confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
      setQuizScore(prev => prev + 1);
      onAddStars(10);
      onAddXP(35);
      onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#10b981', action: 'dance' });
      speakText(`Avengers Objective Accomplished! ${currentQ.explanation}`, { pitch: 1.25 });
      onAddTelemetry('cloud_sync', `Avengers Comet Quiz Mastered: "${currentQ.question}" (+10 stars)`);
    } else {
      playRobotBeep('low');
      onUpdateToyState({ oledEmotion: 'encouraging', ledColor: '#f59e0b', action: 'nod' });
      speakText(`Recalibrating sensors! In our Avengers video lesson: ${currentQ.explanation}`, { pitch: 1.15 });
    }
  };

  const handleNextQuizQuestion = () => {
    playClickSound();
    if (currentQuizIdx + 1 < selectedLesson.quiz.length) {
      setCurrentQuizIdx(prev => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      playSafariSound('hero_fanfare');
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
      if (!completedLessons.includes(selectedLesson.id)) {
        setCompletedLessons(prev => [...prev, selectedLesson.id]);
        onAddStars(30);
        onAddXP(120);
      }
      onUpdateToyState({ oledEmotion: 'celebrating', ledColor: '#a855f7', action: 'dance' });
      speakText(`Cosmic Avenger Badge Awarded! You conquered the ${selectedLesson.title} video quiz!`, { pitch: 1.3 });
    }
  };

  const handleRewatchQuizScene = (sceneIdx: number) => {
    playSafariSound('laser');
    setActiveTab('video');
    handleSeekScene(sceneIdx);
  };

  return (
    <div id="comet-video-lessons-root" className={`flex flex-col ${isVideoFullscreen ? 'fixed inset-0 z-[100] h-[100dvh] w-screen max-w-none rounded-none' : 'relative h-full rounded-2xl'} bg-slate-950 border-3 border-cyan-400 shadow-[0_0_25px_rgba(56,189,248,0.3)] overflow-y-auto overflow-x-hidden text-white`}>
      {/* Top Avengers Cinematic Header Banner */}
      <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b-2 border-cyan-500/50 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => setIsVideoFullscreen(v => !v)} className="order-last ml-auto inline-flex items-center gap-2 rounded-xl border border-cyan-300 bg-slate-800 px-3 py-2 text-xs font-black text-cyan-100 hover:bg-slate-700" aria-label={isVideoFullscreen ? 'Exit video full screen' : 'Expand video to full screen'}><Maximize2 className="h-4 w-4" />{isVideoFullscreen ? 'Exit Full Screen' : 'Full Screen Video'}</button>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 via-rose-600 to-amber-500 border-2 border-yellow-300 text-white flex items-center justify-center text-2xl font-black shadow-[0_0_15px_rgba(239,68,68,0.6)]">
            🅰️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-white text-base md:text-xl tracking-wider uppercase font-sans flex items-center gap-2">
                <span>COSMIC AVENGERS ACADEMY</span>
                <span className="text-yellow-400 font-mono text-sm">[COMET PROTOCOL]</span>
              </h2>
              <span className="bg-red-500/90 text-white border border-yellow-300 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shadow-sm animate-pulse">
                Cinematic Sci-Fi Video Lessons
              </span>
            </div>
            <p className="text-xs text-cyan-200 font-medium">
              Watch superhero-grade animated comet videos with HUD telemetry — all quiz answers are forged directly inside the video!
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-cyan-500/40">
          <button
            onClick={() => {
              playClickSound();
              setActiveTab('video');
            }}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'video'
                ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black shadow-[0_0_10px_rgba(56,189,248,0.6)]'
                : 'text-cyan-200 hover:bg-white/10'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>1. Watch Avengers Video</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveTab('quiz');
            }}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black shadow-[0_0_10px_rgba(52,211,153,0.6)]'
                : 'text-emerald-200 hover:bg-white/10'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>2. Video Mission Quiz ({selectedLesson.quiz.length} Qs)</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveTab('simulator');
            }}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black shadow-[0_0_10px_rgba(251,191,36,0.6)]'
                : 'text-amber-200 hover:bg-white/10'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>3. Quantum Orbit Lab</span>
          </button>
        </div>
      </div>

      {/* Main Content Viewport */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-900/60 space-y-6">
        {/* Avengers Episode Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {lessons.map((lesson) => {
            const isSelected = selectedLesson.id === lesson.id;
            const isCompleted = completedLessons.includes(lesson.id);

            return (
              <motion.div
                key={lesson.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectLesson(lesson)}
                className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(56,189,248,0.4)] -translate-y-0.5'
                    : 'bg-slate-950/70 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-2xl">{lesson.thumbnailEmoji}</span>
                  {isCompleted ? (
                    <span className="bg-emerald-400 text-slate-950 px-2 py-0.5 rounded-md text-[10px] font-black flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>MISSION PASSED</span>
                    </span>
                  ) : (
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold">
                      {lesson.badge}
                    </span>
                  )}
                </div>
                <h4 className="font-black text-white text-xs md:text-sm line-clamp-1 mb-1 font-sans">
                  {lesson.title}
                </h4>
                <p className="text-[11px] text-cyan-200/60 font-medium line-clamp-2 leading-tight">
                  {lesson.description}
                </p>
                <div className="mt-2 text-[10px] font-mono text-yellow-300 flex items-center gap-1 font-bold">
                  <Zap className="w-3 h-3 text-yellow-400" />
                  <span>{lesson.superpowerTag}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* VIEW 1: AVENGERS CINEMATIC VIDEO PLAYER */}
        {activeTab === 'video' && (
          <div className={`${isVideoFullscreen ? 'mx-auto w-full max-w-none px-2' : 'mx-auto max-w-4xl'} space-y-4`}>
            <div className="bg-black rounded-2xl border-2 border-cyan-500/60 shadow-[0_0_30px_rgba(56,189,248,0.25)] overflow-hidden flex flex-col relative">
              {/* Top Avengers Video HUD Bar */}
              <div className="px-4 py-2.5 bg-slate-950 border-b border-cyan-500/40 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                  <span className="font-mono text-cyan-300 font-black tracking-wider uppercase">
                    {selectedLesson.heroCodename}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-slate-900 text-yellow-300 border border-yellow-300/40 px-2.5 py-0.5 rounded-md font-mono text-[11px] font-black">
                    ⏱️ {Math.floor(currentTimeSec)}s / {selectedLesson.durationSec}s
                  </span>
                  <button
                    onClick={() => {
                      playClickSound();
                      setIsMuted(!isMuted);
                    }}
                    className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                    title={isMuted ? 'Unmute Jarvis/Lumi Voice' : 'Mute Voice'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                  </button>
                </div>
              </div>

              {/* 2D Canvas Animated Space Display */}
              <div className={`${isVideoFullscreen ? 'relative h-[58vh] md:h-[68vh] w-full' : 'relative w-full aspect-video'} bg-black flex items-center justify-center`}>
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={450}
                  className="h-full w-full object-contain"
                />

                {/* Hologram Intel Box Overlay (Avengers Style) */}
                <div className="absolute top-4 right-4 bg-slate-950/80 border border-cyan-400/80 rounded-xl p-2.5 text-xs text-cyan-200 font-mono backdrop-blur-md shadow-lg max-w-[240px] hidden sm:block">
                  <div className="flex items-center gap-1.5 text-yellow-300 font-black text-[10px] uppercase mb-1">
                    <Radio className="w-3 h-3 text-yellow-400 animate-pulse" />
                    <span>JARVIS / LUMI HUD INTEL</span>
                  </div>
                  <p className="text-[11px] text-cyan-100 font-medium">
                    {currentScene.hologramPrompt}
                  </p>
                </div>

                {/* Avengers Subtitle Dialogue Banner */}
                <div className="absolute bottom-3 left-3 right-3 bg-slate-950/95 border-2 border-cyan-400 rounded-xl p-3 text-white backdrop-blur-md shadow-2xl">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-gradient-to-r from-red-600 to-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                        🅰️ JARVIS / LUMI AI COMMANDER:
                      </span>
                      <span className="text-yellow-300 font-mono text-[11px] font-bold">
                        {currentScene.heroSubtitle}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-black">
                      STATUS: {currentScene.heroActionText}
                    </span>
                  </div>
                  <p className="text-sm md:text-base font-bold text-cyan-50 leading-snug">
                    "{currentScene.narration}"
                  </p>
                </div>
              </div>

              {/* Avengers Control & Timeline Bar */}
              <div className="p-4 bg-slate-950 border-t border-cyan-500/40 space-y-3">
                {/* Timeline Bar with Avengers Glowing Gradient */}
                <div className="space-y-1">
                  <div className="relative w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-cyan-500/40 cursor-pointer">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-cyan-400 transition-all shadow-[0_0_10px_rgba(56,189,248,0.8)]"
                      style={{ width: `${(currentTimeSec / selectedLesson.durationSec) * 100}%` }}
                    />
                  </div>

                  {/* Scene Select Buttons */}
                  <div className="flex justify-between text-[10px] text-cyan-300/80 font-mono font-bold pt-1">
                    {selectedLesson.scenes.map((scene, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSeekScene(idx)}
                        className={`hover:text-yellow-300 transition-colors cursor-pointer ${
                          currentTimeSec >= scene.startSec && currentTimeSec < scene.endSec
                            ? 'text-yellow-400 font-black underline'
                            : ''
                        }`}
                      >
                        Chapter 0{scene.chapterNumber}: {scene.title} ({scene.startSec}s)
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Playback Buttons */}
                <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleTogglePlay}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:opacity-90 text-white font-black text-xs shadow-[0_0_12px_rgba(239,68,68,0.6)] flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                      <span>{isPlaying ? 'Pause Mission' : 'Play Avengers Video'}</span>
                    </button>

                    <button
                      onClick={handleRestartVideo}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-200 border border-cyan-500/40 font-black text-xs flex items-center gap-1.5 cursor-pointer uppercase font-mono"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Replay</span>
                    </button>

                    {/* Speed Selector */}
                    <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 px-2 py-1 rounded-xl text-white text-xs font-mono font-bold">
                      <span className="text-cyan-300">Warp:</span>
                      {[1, 1.25, 1.5].map((spd) => (
                        <button
                          key={spd}
                          onClick={() => {
                            playClickSound();
                            setPlaybackSpeed(spd);
                          }}
                          className={`px-1.5 py-0.5 rounded cursor-pointer ${
                            playbackSpeed === spd ? 'bg-cyan-400 text-slate-950 font-black' : 'text-slate-400'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Jump To Quiz Button */}
                  <button
                    onClick={() => {
                      playClickSound();
                      setActiveTab('quiz');
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:opacity-90 text-slate-950 font-black text-xs shadow-[0_0_15px_rgba(52,211,153,0.5)] flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    <span>Launch Mission Quiz ({selectedLesson.quiz.length} Qs)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tactical Mission Intel Cards */}
            <div className="bg-slate-950 rounded-2xl border-2 border-cyan-500/40 p-4 shadow-lg space-y-2">
              <h4 className="font-black text-cyan-300 text-sm flex items-center gap-1.5 uppercase font-mono tracking-wider">
                <Shield className="w-4 h-4 text-yellow-400" />
                <span>Avengers Tactical Intel Briefing (Taught in this Video):</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-cyan-100 font-medium">
                {selectedLesson.scenes.map((scene, i) => (
                  <div
                    key={i}
                    onClick={() => handleSeekScene(i)}
                    className="p-2.5 bg-slate-900 rounded-xl border border-cyan-500/30 hover:border-cyan-400 hover:bg-slate-800 cursor-pointer transition-colors flex items-start gap-2"
                  >
                    <span className="text-base font-black text-yellow-400 font-mono">0{scene.chapterNumber}</span>
                    <div>
                      <strong className="block text-white font-bold">{scene.title}</strong>
                      <span className="text-cyan-300/70">{scene.highlightLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: VIDEO-LINKED QUIZ */}
        {activeTab === 'quiz' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-slate-950 rounded-2xl border-2 border-cyan-500/50 shadow-[0_0_25px_rgba(56,189,248,0.2)] p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-cyan-500/30 pb-4">
                <div>
                  <span className="text-[10px] bg-red-600 text-white font-mono font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                    Avengers Mission • Question {currentQuizIdx + 1} of {selectedLesson.quiz.length}
                  </span>
                  <h3 className="font-black text-white text-lg mt-2 font-sans">
                    {selectedLesson.quiz[currentQuizIdx].question}
                  </h3>
                </div>

                <button
                  onClick={() => handleRewatchQuizScene(selectedLesson.quiz[currentQuizIdx].sceneReferenceIdx)}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:opacity-90 text-slate-950 font-black text-xs shadow-[0_0_10px_rgba(251,191,36,0.5)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap uppercase font-mono"
                  title="Rewatch the exact scene in the Avengers video"
                >
                  <Film className="w-3.5 h-3.5 text-slate-950" />
                  <span>🎬 Rewatch Video Clue</span>
                </button>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {selectedLesson.quiz[currentQuizIdx].options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === selectedLesson.quiz[currentQuizIdx].correctIndex;

                  let btnStyle = 'bg-slate-900 text-cyan-100 border-slate-800 hover:border-cyan-400 hover:bg-slate-850';

                  if (hasAnswered) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-950/80 text-emerald-200 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.4)] font-black';
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-950/80 text-rose-200 border-rose-500 opacity-90 font-bold';
                    } else {
                      btnStyle = 'bg-slate-950 text-slate-600 border-slate-900 opacity-40';
                    }
                  }

                  return (
                    <motion.button
                      key={idx}
                      whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                      whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                      onClick={() => handleQuizAnswer(idx)}
                      disabled={hasAnswered}
                      className={`w-full p-4 rounded-2xl border-2 text-left font-bold text-sm md:text-base transition-all flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-slate-800 border border-cyan-500/40 text-cyan-300 font-mono font-black flex items-center justify-center text-xs flex-shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{option}</span>
                      </div>

                      {hasAnswered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      )}
                      {hasAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Video Answer Explanation Banner */}
              {hasAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-2xl border-2 text-xs font-medium space-y-1.5 ${
                    selectedOption === selectedLesson.quiz[currentQuizIdx].correctIndex
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                      : 'bg-amber-950/90 border-amber-400 text-amber-100'
                  }`}
                >
                  <p className="font-black text-yellow-300 flex items-center gap-1.5 font-mono uppercase">
                    <span>🎬 Forged in the Avengers Video:</span>
                  </p>
                  <p className="leading-relaxed font-bold text-sm">
                    {selectedLesson.quiz[currentQuizIdx].explanation}
                  </p>
                  <div className="text-[11px] font-mono text-cyan-300 pt-1 border-t border-white/10">
                    💡 {selectedLesson.quiz[currentQuizIdx].heroSecretIntel}
                  </div>
                </motion.div>
              )}

              {/* Footer Controls */}
              <div className="pt-4 border-t border-cyan-500/30 flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    playClickSound();
                    setActiveTab('video');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-mono font-black text-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Back to Video</span>
                </button>

                {hasAnswered && (
                  <button
                    onClick={handleNextQuizQuestion}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:opacity-90 text-slate-950 font-black text-xs md:text-sm shadow-[0_0_15px_rgba(251,191,36,0.6)] flex items-center gap-1.5 cursor-pointer uppercase font-mono tracking-wider"
                  >
                    <span>
                      {currentQuizIdx + 1 < selectedLesson.quiz.length ? 'Next Mission Question' : 'Complete Avengers Quiz 🎉'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: QUANTUM ORBIT & SOLAR WIND LAB SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-slate-950 rounded-2xl border-2 border-cyan-500/50 shadow-[0_0_25px_rgba(56,189,248,0.2)] p-6 space-y-6">
              <div className="border-b border-cyan-500/30 pb-4">
                <h3 className="font-black text-white text-lg flex items-center gap-2 font-mono uppercase">
                  <Sliders className="w-5 h-5 text-yellow-400" />
                  <span>Quantum Comet Blaster &amp; Solar Wind Simulator</span>
                </h3>
                <p className="text-xs text-cyan-200/70 font-medium">
                  Control the comet's proximity to the nuclear solar reactor and watch twin photon tails lengthen and deflect with real astrophysical physics!
                </p>
              </div>

              {/* Simulation Canvas Box */}
              <div className="h-64 bg-slate-950 rounded-2xl relative overflow-hidden flex items-center justify-center border-2 border-cyan-500/40 shadow-inner">
                {/* Sun */}
                <div className="absolute left-8 w-20 h-20 rounded-full bg-amber-400 border-2 border-yellow-200 shadow-[0_0_50px_rgba(251,191,36,0.8)] flex items-center justify-center text-3xl">
                  ☀️
                </div>

                {/* Simulated Comet */}
                <div
                  className="absolute transition-all duration-300 flex items-center"
                  style={{
                    left: `${20 + simDistanceToSun * 0.65}%`,
                    top: '50%',
                    transform: 'translateY(-50%)'
                  }}
                >
                  {/* Coma Halo */}
                  <div
                    className="rounded-full bg-emerald-400/40 border border-emerald-300 animate-pulse flex items-center justify-center shadow-[0_0_30px_rgba(52,211,153,0.7)]"
                    style={{
                      width: `${Math.max(30, (100 - simDistanceToSun) * 0.85)}px`,
                      height: `${Math.max(30, (100 - simDistanceToSun) * 0.85)}px`
                    }}
                  >
                    {/* Nucleus */}
                    <div className="w-4 h-4 rounded-full bg-white border border-slate-700 shadow-md" />
                  </div>

                  {/* Ion Tail (Straight Blue Laser Beam streaming Right) */}
                  <div
                    className="h-2.5 bg-gradient-to-r from-sky-400 via-sky-500 to-transparent rounded-r-full ml-1 shadow-[0_0_10px_rgba(56,189,248,0.8)]"
                    style={{
                      width: `${Math.max(25, (100 - simDistanceToSun) * 2.4 * (simSolarWindSpeed / 50))}px`
                    }}
                  />

                  {/* Dust Tail (Curved Golden) */}
                  <div
                    className="h-4 bg-gradient-to-r from-amber-300 via-amber-400 to-transparent rounded-r-full ml-1 opacity-80 rotate-6 shadow-[0_0_10px_rgba(251,191,36,0.6)]"
                    style={{
                      width: `${Math.max(18, (100 - simDistanceToSun) * 1.8)}px`
                    }}
                  />
                </div>

                {/* Real-time HUD Telemetry Banner */}
                <div className="absolute bottom-3 left-4 right-4 flex justify-between text-[11px] font-mono font-bold text-yellow-300 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-cyan-500/40 shadow-md">
                  <span>DISTANCE: {simDistanceToSun} AU</span>
                  <span>TAIL SPAN: {Math.round((100 - simDistanceToSun) * 1.6)}M KM</span>
                  <span>COMA TEMP: {Math.round((100 - simDistanceToSun) * 4.8)}°C</span>
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-4 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-black text-cyan-200 mb-1 font-mono">
                    <span>Solar Proximity (Closer = Maximum Plasma Vaporization)</span>
                    <span className="text-yellow-400 font-mono">{100 - simDistanceToSun}% Closeness</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    value={simDistanceToSun}
                    onChange={(e) => setSimDistanceToSun(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-black text-cyan-200 mb-1 font-mono">
                    <span>Solar Wind Particle Acceleration</span>
                    <span className="text-cyan-400 font-mono">{simSolarWindSpeed * 6.5} km/s</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={simSolarWindSpeed}
                    onChange={(e) => setSimSolarWindSpeed(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
