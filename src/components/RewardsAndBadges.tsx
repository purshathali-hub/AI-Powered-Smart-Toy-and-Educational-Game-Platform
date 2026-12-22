import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Star,
  Sparkles,
  Lock,
  Check,
  Shield,
  Palette,
  Crown,
  Smile,
  Zap
} from 'lucide-react';
import { ChildProfile, PhysicalToyState, BadgeItem } from '../types/toy';
import { playClickSound, playLevelUpFanfare } from '../utils/audio';

interface RewardsAndBadgesProps {
  profile: ChildProfile;
  onUpdateProfile: (updates: Partial<ChildProfile>) => void;
  toyState: PhysicalToyState;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
}

export const RewardsAndBadges: React.FC<RewardsAndBadgesProps> = ({
  profile,
  onUpdateProfile,
  toyState,
  onUpdateToyState
}) => {
  const [activeTab, setActiveTab] = useState<'wardrobe' | 'badges'>('wardrobe');

  const availableSkins = [
    { id: 'classic_cyan', name: 'Classic Cyan', color: '#38bdf8', cost: 0, unlocked: true },
    { id: 'space_gold', name: 'Space Solar Gold', color: '#f59e0b', cost: 30, unlocked: profile.unlockedSkins.includes('space_gold') },
    { id: 'candy_pink', name: 'Berry Candy Pink', color: '#ec4899', cost: 45, unlocked: profile.unlockedSkins.includes('candy_pink') },
    { id: 'nature_green', name: 'Emerald Forest', color: '#10b981', cost: 50, unlocked: profile.unlockedSkins.includes('nature_green') },
    { id: 'cosmic_violet', name: 'Cosmic Nebula Violet', color: '#8b5cf6', cost: 60, unlocked: profile.unlockedSkins.includes('cosmic_violet') }
  ];

  const availableHats = [
    { id: 'none', name: 'Classic Robot', icon: '🤖', cost: 0, unlocked: true },
    { id: 'explorer_hat', name: 'Safari Explorer Hat', icon: '🤠', cost: 25, unlocked: profile.unlockedHats.includes('explorer_hat') },
    { id: 'wizard_cap', name: 'Magic Wizard Cap', icon: '🧙‍♂️', cost: 40, unlocked: profile.unlockedHats.includes('wizard_cap') },
    { id: 'crown', name: 'Royal Star Crown', icon: '👑', cost: 55, unlocked: profile.unlockedHats.includes('crown') },
    { id: 'space_helmet', name: 'Astronaut Space Visor', icon: '👨‍🚀', cost: 70, unlocked: profile.unlockedHats.includes('space_helmet') }
  ];

  const badgesList: BadgeItem[] = [
    {
      id: 'badge_math',
      title: 'Math Magician',
      category: 'math',
      icon: '📐',
      description: 'Solved 10+ arithmetic challenges without hints!',
      unlocked: true,
      progress: 100
    },
    {
      id: 'badge_words',
      title: 'Word Wizard',
      category: 'reading',
      icon: '📚',
      description: 'Spelled 5 mystery words in the Phonics Speller!',
      unlocked: true,
      progress: 100
    },
    {
      id: 'badge_code',
      title: 'Python Pioneer',
      category: 'coding',
      icon: '💻',
      description: 'Successfully programmed Junior Code Bot through the maze!',
      unlocked: true,
      progress: 100
    },
    {
      id: 'badge_science',
      title: 'Curiosity Rocket',
      category: 'curiosity',
      icon: '🚀',
      description: 'Explored planetary gravity on Moon and Jupiter!',
      unlocked: true,
      progress: 100
    },
    {
      id: 'badge_story',
      title: 'Master Story Weaver',
      category: 'science',
      icon: '📖',
      description: 'Co-created 3 branching bedtime adventure tales!',
      unlocked: false,
      progress: 65
    },
    {
      id: 'badge_friend',
      title: 'Kind Robot Buddy',
      category: 'friendship',
      icon: '💖',
      description: 'Triggered 15 warm hugs & gentle head pats with Lumi!',
      unlocked: false,
      progress: 80
    }
  ];

  const handleUnlockSkin = (skin: typeof availableSkins[0]) => {
    playClickSound();
    if (skin.unlocked) {
      onUpdateProfile({ activeSkin: skin.id });
      onUpdateToyState({ ledColor: skin.color });
    } else {
      if (profile.stars >= skin.cost) {
        playLevelUpFanfare();
        onUpdateProfile({
          stars: profile.stars - skin.cost,
          unlockedSkins: [...profile.unlockedSkins, skin.id],
          activeSkin: skin.id
        });
        onUpdateToyState({ ledColor: skin.color, oledEmotion: 'celebrating', action: 'dance' });
      }
    }
  };

  const handleUnlockHat = (hat: typeof availableHats[0]) => {
    playClickSound();
    if (hat.unlocked) {
      onUpdateProfile({ activeHat: hat.id });
    } else {
      if (profile.stars >= hat.cost) {
        playLevelUpFanfare();
        onUpdateProfile({
          stars: profile.stars - hat.cost,
          unlockedHats: [...profile.unlockedHats, hat.id],
          activeHat: hat.id
        });
        onUpdateToyState({ oledEmotion: 'celebrating', action: 'wiggle_ears' });
      }
    }
  };

  return (
    <div id="rewards-badges-module" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">
      {/* Top Banner */}
      <div className="px-5 py-4 bg-indigo-950 text-white border-b-2 border-indigo-950 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-amber-300 text-indigo-950 flex items-center justify-center text-xl font-black shadow-[2px_2px_0px_0px_#ffffff]">
            ⭐
          </div>
          <div>
            <h2 className="font-black text-white text-base md:text-lg">Star Rewards & Toy Wardrobe</h2>
            <p className="text-xs text-indigo-200 font-medium">
              Customize Lumi's robot chassis, unlock hats, and collect explorer milestone badges!
            </p>
          </div>
        </div>

        {/* Bank Balance & Level */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-amber-400 border-2 border-indigo-950 px-3.5 py-1.5 rounded-full text-xs font-black text-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]">
            <Star className="w-4 h-4 text-indigo-950 fill-amber-300" />
            <span>{profile.stars} Star Coins</span>
          </div>

          <div className="flex items-center gap-1.5 bg-sky-300 border-2 border-indigo-950 px-3.5 py-1.5 rounded-full text-xs font-black text-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]">
            <Zap className="w-3.5 h-3.5 text-indigo-950 fill-sky-200" />
            <span>Level {profile.level} (Explorer)</span>
          </div>
        </div>
      </div>

      {/* Tabs bar */}
      <div className="px-6 py-2.5 bg-indigo-900 border-b-2 border-indigo-950 flex gap-2">
        <button
          onClick={() => {
            playClickSound();
            setActiveTab('wardrobe');
          }}
          className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
            activeTab === 'wardrobe'
              ? 'bg-amber-400 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]'
              : 'text-indigo-200 hover:text-white'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Robot Wardrobe & Skins</span>
        </button>

        <button
          onClick={() => {
            playClickSound();
            setActiveTab('badges');
          }}
          className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
            activeTab === 'badges'
              ? 'bg-amber-400 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]'
              : 'text-indigo-200 hover:text-white'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Achievement Badges</span>
        </button>
      </div>

      {/* Viewport */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC]">
        {activeTab === 'wardrobe' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Robot Skin Chassis Colors */}
            <div className="bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-4">
              <h3 className="font-black text-indigo-950 text-sm flex items-center gap-2">
                <Palette className="w-4 h-4 text-sky-600" />
                <span>Smart Toy Chassis Skin Colors</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {availableSkins.map((skin) => {
                  const isActive = profile.activeSkin === skin.id;
                  const canAfford = profile.stars >= skin.cost;

                  return (
                    <div
                      key={skin.id}
                      className={`p-4 rounded-xl border-2 border-indigo-950 transition-all flex items-center justify-between ${
                        isActive
                          ? 'bg-amber-100 shadow-[3px_3px_0px_0px_#1e1b4b]'
                          : 'bg-white hover:bg-indigo-50/50 shadow-[2px_2px_0px_0px_#1e1b4b]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-full border-2 border-indigo-950 shadow-sm flex-shrink-0"
                          style={{ backgroundColor: skin.color }}
                        />
                        <div>
                          <div className="font-black text-xs text-indigo-950">{skin.name}</div>
                          <div className="text-[11px] text-indigo-900/70 font-bold">
                            {skin.unlocked ? 'Unlocked' : `${skin.cost} Stars`}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleUnlockSkin(skin)}
                        disabled={!skin.unlocked && !canAfford}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 border-indigo-950 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-emerald-400 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] cursor-default'
                            : skin.unlocked
                            ? 'bg-indigo-100 hover:bg-indigo-200 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5'
                            : canAfford
                            ? 'bg-amber-400 hover:bg-amber-500 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5'
                            : 'bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed border-slate-300'
                        }`}
                      >
                        {isActive ? (
                          <Check className="w-3.5 h-3.5 text-indigo-950" />
                        ) : skin.unlocked ? (
                          'Equip'
                        ) : (
                          `Buy`
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Wearable Accessories & Hats */}
            <div className="bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-4">
              <h3 className="font-black text-indigo-950 text-sm flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <span>Wearable Accessories & Hats</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {availableHats.map((hat) => {
                  const isActive = profile.activeHat === hat.id;
                  const canAfford = profile.stars >= hat.cost;

                  return (
                    <div
                      key={hat.id}
                      className={`p-4 rounded-xl border-2 border-indigo-950 transition-all flex items-center justify-between ${
                        isActive
                          ? 'bg-amber-100 shadow-[3px_3px_0px_0px_#1e1b4b]'
                          : 'bg-white hover:bg-indigo-50/50 shadow-[2px_2px_0px_0px_#1e1b4b]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{hat.icon}</span>
                        <div>
                          <div className="font-black text-xs text-indigo-950">{hat.name}</div>
                          <div className="text-[11px] text-indigo-900/70 font-bold">
                            {hat.unlocked ? 'Unlocked' : `${hat.cost} Stars`}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleUnlockHat(hat)}
                        disabled={!hat.unlocked && !canAfford}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 border-indigo-950 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-emerald-400 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] cursor-default'
                            : hat.unlocked
                            ? 'bg-indigo-100 hover:bg-indigo-200 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5'
                            : canAfford
                            ? 'bg-amber-400 hover:bg-amber-500 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5'
                            : 'bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed border-slate-300'
                        }`}
                      >
                        {isActive ? (
                          <Check className="w-3.5 h-3.5 text-indigo-950" />
                        ) : hat.unlocked ? (
                          'Wear'
                        ) : (
                          `Buy`
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {badgesList.map((b) => (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border-2 border-indigo-950 transition-all flex flex-col justify-between space-y-3 ${
                    b.unlocked
                      ? 'bg-white shadow-[3px_3px_0px_0px_#1e1b4b]'
                      : 'bg-indigo-50/50 opacity-75 shadow-[1px_1px_0px_0px_#1e1b4b]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-300 border-2 border-indigo-950 flex items-center justify-center text-2xl flex-shrink-0 shadow-[2px_2px_0px_0px_#1e1b4b]">
                      {b.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-black text-xs md:text-sm text-indigo-950">{b.title}</h4>
                        {b.unlocked && <Check className="w-4 h-4 text-emerald-600 font-bold" />}
                      </div>
                      <p className="text-[11px] text-indigo-900/70 mt-1 leading-snug font-medium">{b.description}</p>
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[10px] font-black text-indigo-950">
                      <span>{b.unlocked ? 'Unlocked' : 'In Progress'}</span>
                      <span className="font-mono">{b.progress}%</span>
                    </div>
                    <div className="w-full h-3 bg-indigo-50 border-2 border-indigo-950 rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full ${b.unlocked ? 'bg-amber-400' : 'bg-indigo-300'} border border-indigo-950 rounded-full`}
                        style={{ width: `${b.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
