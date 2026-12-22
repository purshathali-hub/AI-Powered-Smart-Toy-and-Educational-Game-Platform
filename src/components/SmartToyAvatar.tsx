import React from 'react';
import { motion } from 'motion/react';
import { ToyEmotion, ToyAction } from '../types/toy';
import { Sparkles, Battery, Wifi, Volume2, ShieldCheck, Heart } from 'lucide-react';

interface SmartToyAvatarProps {
  emotion: ToyEmotion;
  ledColor: string;
  action: ToyAction;
  isSpeaking: boolean;
  isListening: boolean;
  earLeftAngle?: number;
  earRightAngle?: number;
  activeHat?: string;
  activeSkin?: string;
  batteryLevel?: number;
  wifiConnected?: boolean;
  onPetHead?: () => void;
  onHugBody?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export const SmartToyAvatar: React.FC<SmartToyAvatarProps> = ({
  emotion = 'happy',
  ledColor = '#38bdf8',
  action = 'nod',
  isSpeaking = false,
  isListening = false,
  earLeftAngle = 90,
  earRightAngle = 90,
  activeHat = 'none',
  activeSkin = 'classic_cyan',
  batteryLevel = 94,
  wifiConnected = true,
  onPetHead,
  onHugBody,
  size = 'md'
}) => {
  // Motion animation variants based on toyAction
  const getActionVariants = () => {
    switch (action) {
      case 'wiggle_ears':
        return {
          rotate: [0, -4, 4, -4, 4, 0],
          transition: { duration: 0.8, repeat: 2 }
        };
      case 'dance':
        return {
          y: [0, -14, 0, -10, 0],
          rotate: [0, -6, 6, -6, 0],
          transition: { duration: 0.9, repeat: 2 }
        };
      case 'nod':
        return {
          y: [0, -8, 2, -5, 0],
          transition: { duration: 0.6, repeat: 2 }
        };
      case 'spin_antenna':
        return {
          rotate: [0, 8, -8, 8, 0],
          transition: { duration: 0.7 }
        };
      case 'glow_softly':
        return {
          scale: [1, 1.03, 1],
          transition: { duration: 1.2, repeat: Infinity }
        };
      default:
        return {};
    }
  };

  // Body skin background styles
  const getSkinColor = () => {
    switch (activeSkin) {
      case 'space_gold':
        return { body: 'fill-amber-400', accent: '#f59e0b', ring: '#fbbf24' };
      case 'candy_pink':
        return { body: 'fill-pink-400', accent: '#ec4899', ring: '#f472b6' };
      case 'nature_green':
        return { body: 'fill-emerald-400', accent: '#10b981', ring: '#34d399' };
      case 'cosmic_violet':
        return { body: 'fill-purple-400', accent: '#8b5cf6', ring: '#a78bfa' };
      case 'classic_cyan':
      default:
        return { body: 'fill-sky-400', accent: '#0ea5e9', ring: '#38bdf8' };
    }
  };

  const skin = getSkinColor();
  const scaleClass = size === 'sm' ? 'w-36 h-36' : size === 'lg' ? 'w-80 h-80' : 'w-56 h-56';

  return (
    <div id="smart-toy-avatar-container" className="relative flex flex-col items-center select-none">
      {/* Halo Glow Ring */}
      <div
        className="absolute rounded-full filter blur-xl opacity-40 transition-all duration-700 pointer-events-none"
        style={{
          backgroundColor: ledColor,
          width: size === 'lg' ? '300px' : '220px',
          height: size === 'lg' ? '300px' : '220px',
          top: '10%'
        }}
      />

      {/* Main Interactive Robot Container */}
      <motion.div
        id="smart-toy-robot-body"
        animate={getActionVariants()}
        className={`relative ${scaleClass} cursor-pointer`}
      >
        <svg viewBox="0 0 240 260" className="w-full h-full drop-shadow-md">
          {/* Definitions & Gradients */}
          <defs>
            <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
            <linearGradient id="screenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="antennaGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={ledColor} />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left Ear Antenna (Actuated Servo) */}
          <motion.g
            animate={{
              rotate: [0, (earLeftAngle - 90) * 0.4, 0],
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '45px', originY: '115px' }}
          >
            <rect x="24" y="105" width="22" height="14" rx="7" fill={skin.accent} />
            <circle cx="20" cy="112" r="9" fill={ledColor} filter="url(#glow)" />
            <circle cx="20" cy="112" r="5" fill="#ffffff" />
          </motion.g>

          {/* Right Ear Antenna (Actuated Servo) */}
          <motion.g
            animate={{
              rotate: [0, -(earRightAngle - 90) * 0.4, 0],
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '195px', originY: '115px' }}
          >
            <rect x="194" y="105" width="22" height="14" rx="7" fill={skin.accent} />
            <circle cx="220" cy="112" r="9" fill={ledColor} filter="url(#glow)" />
            <circle cx="220" cy="112" r="5" fill="#ffffff" />
          </motion.g>

          {/* Top Antenna Bulb with NeoPixel Glow */}
          <g>
            <line x1="120" y1="40" x2="120" y2="60" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="120" cy="32" r="14" fill={ledColor} filter="url(#glow)" className="transition-colors duration-500" />
            <circle cx="120" cy="32" r="7" fill="#ffffff" />
            <motion.circle
              cx="120"
              cy="32"
              r="18"
              fill="none"
              stroke={ledColor}
              strokeWidth="2"
              opacity="0.8"
              animate={{ scale: [1, 1.4, 1], opacity: [0.8, 0, 0.8] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
          </g>

          {/* Robot Feet/Treads */}
          <rect x="65" y="222" width="34" height="20" rx="8" fill="#64748b" />
          <rect x="141" y="222" width="34" height="20" rx="8" fill="#64748b" />
          <line x1="72" y1="234" x2="92" y2="234" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="148" y1="234" x2="168" y2="234" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />

          {/* Robot Lower Body */}
          <rect x="58" y="150" width="124" height="78" rx="28" fill="url(#bodyGrad)" stroke="#cbd5e1" strokeWidth="3" />

          {/* Belly NeoPixel Core & Hug Button */}
          <g onClick={onHugBody} className="cursor-pointer">
            <circle cx="120" cy="188" r="28" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
            {/* LED Status Ring */}
            <circle
              cx="120"
              cy="188"
              r="22"
              fill="none"
              stroke={ledColor}
              strokeWidth="4"
              filter="url(#glow)"
              strokeDasharray="4 3"
              className="transition-colors duration-500"
            />
            {/* Belly Icon: Heart / Star */}
            <Heart className="w-5 h-5 text-rose-400 animate-pulse" style={{ transform: 'translate(110px, 178px)' }} />
          </g>

          {/* Robot Hands / Arms */}
          <motion.g
            animate={{
              rotate: isSpeaking ? [-5, 12, -5] : [0, 4, 0],
            }}
            transition={{ duration: 0.8, repeat: Infinity }}
            style={{ originX: '48px', originY: '170px' }}
          >
            <rect x="36" y="160" width="16" height="34" rx="8" fill={skin.accent} />
            <circle cx="44" cy="192" r="9" fill="url(#bodyGrad)" stroke="#cbd5e1" strokeWidth="2" />
          </motion.g>

          <motion.g
            animate={{
              rotate: isSpeaking ? [5, -12, 5] : [0, -4, 0],
            }}
            transition={{ duration: 0.8, repeat: Infinity }}
            style={{ originX: '192px', originY: '170px' }}
          >
            <rect x="188" y="160" width="16" height="34" rx="8" fill={skin.accent} />
            <circle cx="196" cy="192" r="9" fill="url(#bodyGrad)" stroke="#cbd5e1" strokeWidth="2" />
          </motion.g>

          {/* Robot Head (Tap Zone) */}
          <g onClick={onPetHead} className="cursor-pointer">
            <rect x="42" y="55" width="156" height="105" rx="36" fill="url(#bodyGrad)" stroke="#cbd5e1" strokeWidth="3" />
            {/* Decorative Top Bevel */}
            <path d="M 68 62 Q 120 58 172 62" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />

            {/* OLED Digital Face Screen */}
            <rect x="56" y="70" width="128" height="75" rx="22" fill="url(#screenGrad)" stroke="#334155" strokeWidth="2" />

            {/* OLED Eyes & Face Expressions */}
            {emotion === 'happy' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* Cheerful upward arch eyes */}
                <path d="M 76 108 Q 92 88 108 108" stroke={ledColor} strokeWidth="6.5" strokeLinecap="round" fill="none" />
                <path d="M 132 108 Q 148 88 164 108" stroke={ledColor} strokeWidth="6.5" strokeLinecap="round" fill="none" />
                {/* Blushing cheeks */}
                <circle cx="70" cy="120" r="5" fill="#f43f5e" opacity="0.8" />
                <circle cx="170" cy="120" r="5" fill="#f43f5e" opacity="0.8" />
                {/* Tiny friendly mouth */}
                <path d="M 112 126 Q 120 134 128 126" stroke={ledColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
              </g>
            )}

            {emotion === 'curious' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* One big inquisitive eye, one smaller */}
                <circle cx="90" cy="104" r="14" fill={ledColor} />
                <circle cx="93" cy="100" r="5" fill="#ffffff" />
                <circle cx="150" cy="102" r="10" fill={ledColor} />
                <circle cx="152" cy="99" r="3.5" fill="#ffffff" />
                {/* Curious tilted mouth */}
                <circle cx="120" cy="128" r="4" fill={ledColor} />
              </g>
            )}

            {emotion === 'celebrating' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* Star Eyes! */}
                <polygon points="90,88 94,98 105,98 96,104 100,114 90,108 80,114 84,104 75,98 86,98" fill={ledColor} />
                <polygon points="150,88 154,98 165,98 156,104 160,114 150,108 140,114 144,104 135,98 146,98" fill={ledColor} />
                {/* Big happy smile */}
                <path d="M 106 124 Q 120 142 134 124 Z" fill={ledColor} />
              </g>
            )}

            {emotion === 'thinking' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* Looking up thoughtfully */}
                <circle cx="90" cy="96" r="11" fill={ledColor} />
                <circle cx="94" cy="92" r="4" fill="#ffffff" />
                <circle cx="150" cy="96" r="11" fill={ledColor} />
                <circle cx="154" cy="92" r="4" fill="#ffffff" />
                {/* Thinking wavy mouth */}
                <path d="M 110 128 Q 115 124 120 128 T 130 128" stroke={ledColor} strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </g>
            )}

            {emotion === 'sleepy' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* Sleepy downward curved eyes */}
                <path d="M 76 102 Q 92 116 108 102" stroke={ledColor} strokeWidth="6" strokeLinecap="round" fill="none" />
                <path d="M 132 102 Q 148 116 164 102" stroke={ledColor} strokeWidth="6" strokeLinecap="round" fill="none" />
                <text x="166" y="85" fill="#93c5fd" fontSize="14" fontWeight="bold">Zzz</text>
              </g>
            )}

            {emotion === 'encouraging' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* Winking eye + bright open eye */}
                <path d="M 76 104 Q 92 118 108 104" stroke={ledColor} strokeWidth="6" strokeLinecap="round" fill="none" />
                <circle cx="148" cy="104" r="13" fill={ledColor} />
                <circle cx="151" cy="100" r="5" fill="#ffffff" />
                <path d="M 110 126 Q 120 136 130 126" stroke={ledColor} strokeWidth="4" strokeLinecap="round" fill="none" />
              </g>
            )}

            {emotion === 'giggling' && (
              <g fill={ledColor} filter="url(#glow)">
                {/* Squeezed laughing eyes (><) */}
                <path d="M 80 96 L 96 106 L 80 116" stroke={ledColor} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M 160 96 L 144 106 L 160 116" stroke={ledColor} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx="68" cy="120" r="5" fill="#f43f5e" opacity="0.9" />
                <circle cx="172" cy="120" r="5" fill="#f43f5e" opacity="0.9" />
                <path d="M 108 124 Q 120 138 132 124" stroke={ledColor} strokeWidth="4" strokeLinecap="round" fill="none" />
              </g>
            )}
          </g>

          {/* Wearable Accessories (Hats) */}
          {activeHat === 'explorer_hat' && (
            <g>
              <ellipse cx="120" cy="55" rx="55" ry="12" fill="#b45309" />
              <path d="M 85 55 Q 85 24 120 24 Q 155 24 155 55 Z" fill="#d97706" />
              <rect x="85" y="48" width="70" height="7" fill="#78350f" />
              <circle cx="120" cy="40" r="4" fill="#fef08a" />
            </g>
          )}

          {activeHat === 'wizard_cap' && (
            <g>
              <ellipse cx="120" cy="56" rx="50" ry="10" fill="#4338ca" />
              <polygon points="120,5 92,54 148,54" fill="#6366f1" />
              <circle cx="120" cy="5" r="7" fill="#fbbf24" filter="url(#glow)" />
              <polygon points="120,24 123,30 130,30 124,34 127,40 120,36 113,40 116,34 110,30 117,30" fill="#fef08a" />
            </g>
          )}

          {activeHat === 'crown' && (
            <g>
              <polygon points="85,55 85,25 102,40 120,18 138,40 155,25 155,55" fill="#f59e0b" stroke="#d97706" strokeWidth="2" />
              <circle cx="85" cy="25" r="4" fill="#ef4444" />
              <circle cx="120" cy="18" r="5" fill="#3b82f6" />
              <circle cx="155" cy="25" r="4" fill="#10b981" />
            </g>
          )}

          {activeHat === 'space_helmet' && (
            <g opacity="0.75">
              <ellipse cx="120" cy="105" rx="72" ry="56" fill="none" stroke="#38bdf8" strokeWidth="4" />
              <path d="M 60 75 Q 120 40 180 75" stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
            </g>
          )}
        </svg>

        {/* Dynamic Voice Pulse Badge */}
        {isSpeaking && (
          <motion.div
            id="toy-speaking-indicator"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [1, 1.1, 1], opacity: 1 }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-sky-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 whitespace-nowrap z-10"
          >
            <Volume2 className="w-3.5 h-3.5 animate-bounce" />
            <span>Lumi Speaking...</span>
          </motion.div>
        )}

        {isListening && (
          <motion.div
            id="toy-listening-indicator"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [1, 1.15, 1], opacity: 1 }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 whitespace-nowrap z-10"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span>Listening to You...</span>
          </motion.div>
        )}
      </motion.div>

      {/* Physical Hardware Quick Status Bar */}
      <div id="toy-quick-status-bar" className="mt-2 flex items-center gap-3 text-xs text-slate-500 bg-slate-100/90 px-3.5 py-1.5 rounded-full border border-slate-200 shadow-sm">
        <div className="flex items-center gap-1">
          <Wifi className={`w-3.5 h-3.5 ${wifiConnected ? 'text-emerald-500' : 'text-slate-400'}`} />
          <span>{wifiConnected ? 'Safe IoT Link' : 'Offline'}</span>
        </div>
        <span className="text-slate-300">|</span>
        <div className="flex items-center gap-1">
          <Battery className={`w-3.5 h-3.5 ${batteryLevel > 20 ? 'text-emerald-500' : 'text-amber-500'}`} />
          <span>{batteryLevel}%</span>
        </div>
        <span className="text-slate-300">|</span>
        <div className="flex items-center gap-1 text-sky-600 font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="capitalize">{emotion}</span>
        </div>
      </div>
    </div>
  );
};
