import React from 'react';
import {
  Sparkles,
  MessageSquare,
  Gamepad2,
  BookOpen,
  Cpu,
  ShieldCheck,
  Star,
  Zap,
  Battery,
  Wifi,
  Castle,
  UserCheck,
  BarChart3
} from 'lucide-react';
import { ChildProfile, PhysicalToyState } from '../types/toy';
import { playClickSound } from '../utils/audio';

interface NavbarProps {
  activeTab: 'hub' | 'companion' | 'games' | 'story' | 'iot_hub' | 'parent' | 'rewards' | 'progress';
  onSelectTab: (tab: 'hub' | 'companion' | 'games' | 'story' | 'iot_hub' | 'parent' | 'rewards' | 'progress') => void;
  profile: ChildProfile;
  toyState: PhysicalToyState;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  profile,
  toyState,
  onLogout
}) => {
  return (
    <header id="main-navigation-header" className="bg-white border-b-2 border-indigo-950 sticky top-0 z-30 shadow-[0px_3px_0px_0px_rgba(30,27,75,0.08)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">

        <div className="flex items-center justify-between py-2.5 border-b-2 border-indigo-100 gap-2">

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 border-2 border-indigo-950 text-white flex items-center justify-center text-lg font-black shadow-[2px_2px_0px_0px_#1e1b4b]">
              AI
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-black text-indigo-950 text-lg md:text-2xl tracking-wider uppercase font-sans">
                  CURIOSITY KINGDOM
                </h1>
                <span className="text-[10px] bg-amber-300 text-indigo-950 border border-indigo-950 font-black px-2 py-0.5 rounded-full hidden sm:inline shadow-[1px_1px_0px_0px_#1e1b4b]">
                  v2.4
                </span>
              </div>
              <p className="text-[10px] md:text-[11px] text-indigo-600 font-black tracking-widest uppercase">
                INTELLIGENCE DASHBOARD &amp; ADVENTURE HUB
              </p>
            </div>
          </div>


          <div className="flex items-center gap-2.5">

            <div className="flex items-center gap-2 bg-indigo-50 px-2.5 py-1 rounded-xl border-2 border-indigo-950 text-xs shadow-[2px_2px_0px_0px_#1e1b4b]">
              <span className="text-sm">{profile.avatar}</span>
              <div className="leading-tight">
                <div className="font-black">{profile.name}</div>
                <div className="text-[9px] text-indigo-500 font-bold">Age {profile.age}</div>
              </div>
            </div>


            <button
              onClick={() => {
                playClickSound();
                onSelectTab('rewards');
              }}
              className="flex items-center gap-1.5 bg-amber-300 hover:bg-amber-400 border-2 border-indigo-950 px-3 py-1 rounded-xl text-xs font-black text-indigo-950 transition-all shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
              <span>{profile.stars}</span>
            </button>


            <div
              onClick={() => {
                playClickSound();
                onSelectTab('iot_hub');
              }}
              className="flex items-center gap-2 bg-emerald-100 hover:bg-emerald-200 border-2 border-indigo-950 px-2.5 py-1 rounded-xl text-xs text-indigo-950 font-bold cursor-pointer transition-all shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              title="Click to open IoT Hardware Hub"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-indigo-950 animate-pulse" />
              <span className="hidden md:inline font-mono font-black">Lumi-IoT</span>
              <Battery className="w-4 h-4 text-emerald-700" />
              <span>{toyState.batteryLevel}%</span>
            </div>

            <button
              onClick={() => {
                playClickSound();
                onLogout();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 border-2 border-indigo-950 text-rose-700 text-xs font-black shadow-[2px_2px_0px_0px_#1e1b4b]"
              title="Logout"
            >
              Logout
            </button>
          </div>
        </div>


        <nav className="flex items-center gap-1.5 sm:gap-2 py-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'hub', label: 'Adventure Hub', icon: Sparkles, activeColor: 'bg-amber-400' },
            { id: 'companion', label: 'AI Companion', icon: MessageSquare, activeColor: 'bg-sky-400' },
            { id: 'games', label: 'STEM Games', icon: Gamepad2, activeColor: 'bg-emerald-400' },
            { id: 'story', label: 'Story Weaver', icon: BookOpen, activeColor: 'bg-purple-300' },
            { id: 'iot_hub', label: 'Python & IoT Hub', icon: Cpu, activeColor: 'bg-pink-300' },
            { id: 'rewards', label: 'Wardrobe & Badges', icon: Star, activeColor: 'bg-amber-300' },
            { id: 'progress', label: 'My Progress', icon: BarChart3, activeColor: 'bg-sky-300' },
            { id: 'parent', label: 'Parent Guardian', icon: ShieldCheck, activeColor: 'bg-indigo-400 text-white' }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => {
                  playClickSound();
                  onSelectTab(tab.id as any);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-2 whitespace-nowrap transition-all border-2 ${
                  isActive
                    ? `${tab.activeColor} ${tab.id === 'parent' ? 'text-white' : 'text-indigo-950'} border-indigo-950 shadow-[3px_3px_0px_0px_#1e1b4b] -translate-y-0.5`
                    : 'bg-white/70 hover:bg-indigo-50 text-indigo-900 border-transparent hover:border-indigo-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? (tab.id === 'parent' ? 'text-white' : 'text-indigo-950') : 'text-indigo-700'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
