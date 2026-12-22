import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Cpu,
  Terminal,
  Activity,
  Sliders,
  Download,
  Copy,
  Check,
  Play,
  RotateCcw,
  Wifi,
  Battery,
  Flame,
  Volume2,
  Eye,
  Radio,
  Share2
} from 'lucide-react';
import { PhysicalToyState, TelemetryLog, ToyEmotion } from '../types/toy';
import { playClickSound, playPuzzleStep, playRobotBeep, speakText } from '../utils/audio';

interface IoTSimulatorProps {
  toyState: PhysicalToyState;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
  telemetryLogs: TelemetryLog[];
  onAddTelemetry: (type: any, desc: string, data?: any) => void;
}

export const IoTSimulator: React.FC<IoTSimulatorProps> = ({
  toyState,
  onUpdateToyState,
  telemetryLogs,
  onAddTelemetry
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'sensors' | 'python_sdk' | 'telemetry_stream'>('sensors');
  const [selectedFirmwareDevice, setSelectedFirmwareDevice] = useState<'esp32_micropython' | 'raspberry_pi_python'>('esp32_micropython');
  const [pythonCode, setPythonCode] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);
  const [isLoadingCode, setIsLoadingCode] = useState(false);

  // Live Python Sandbox Command Input
  const [pythonCommand, setPythonCommand] = useState('toy.led_color("#10b981")\ntoy.move_ears(45, 135)\ntoy.speak("Curiosity Kingdom online!")');
  const [pythonOutput, setPythonOutput] = useState<string[]>(['>>> Python 3.12 (CuriosityKingdom.OS MicroPython VM ready)', '>>> Type commands or run scripts below:']);

  const fetchFirmwareCode = async (device: 'esp32_micropython' | 'raspberry_pi_python') => {
    setIsLoadingCode(true);
    try {
      const res = await fetch('/api/toy/python-firmware', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceType: device,
          features: ['RGB NeoPixels', 'Dual OLED Eye Displays', 'Capacitive Touch', 'Servo Ears', 'I2S Audio'],
          wifiSSID: 'Home-CuriosityKingdom-WiFi'
        })
      });
      const data = await res.json();
      setPythonCode(data.code);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingCode(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(pythonCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadScript = () => {
    const element = document.createElement('a');
    const file = new Blob([pythonCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = selectedFirmwareDevice === 'esp32_micropython' ? 'main.py' : 'curiosity_kingdom_companion.py';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Run Python Sandbox Script
  const executePythonSandbox = () => {
    playClickSound();
    const lines = pythonCommand.split('\n');
    const newLogs: string[] = [`>>> Executing Python script (${lines.length} lines)...`];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      if (trimmed.includes('toy.led_color')) {
        const match = trimmed.match(/["'](#?[a-zA-Z0-9]+)["']/);
        if (match) {
          const color = match[1];
          onUpdateToyState({ ledColor: color });
          newLogs.push(`[Hardware] NeoPixel Ring updated to ${color}`);
          onAddTelemetry('led', `Python command: set led ${color}`);
        }
      } else if (trimmed.includes('toy.move_ears')) {
        const match = trimmed.match(/\((\d+),\s*(\d+)\)/);
        if (match) {
          const l = parseInt(match[1]);
          const r = parseInt(match[2]);
          onUpdateToyState({ earLeftAngle: l, earRightAngle: r, action: 'wiggle_ears' });
          newLogs.push(`[Actuator] PWM Servos adjusted: Left=${l}°, Right=${r}°`);
          onAddTelemetry('motor', `Python command: move_ears(${l}, ${r})`);
        }
      } else if (trimmed.includes('toy.emotion') || trimmed.includes('toy.set_emotion')) {
        const match = trimmed.match(/["']([a-zA-Z]+)["']/);
        if (match) {
          const emo = match[1] as ToyEmotion;
          onUpdateToyState({ oledEmotion: emo });
          newLogs.push(`[OLED Display] Emotion set to: ${emo}`);
        }
      } else if (trimmed.includes('toy.speak')) {
        const match = trimmed.match(/["'](.+)["']/);
        if (match) {
          const text = match[1];
          newLogs.push(`[TTS Audio] Spoke: "${text}"`);
          speakText(text, { pitch: 1.3 });
        }
      } else {
        newLogs.push(`[PyVM] Executed: ${trimmed}`);
      }
    });

    playRobotBeep('high');
    newLogs.push('>>> Execution complete (0 errors, 142ms latency)');
    setPythonOutput(prev => [...prev, ...newLogs]);
  };

  return (
    <div id="iot-simulator-module" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">
      {/* Top Header */}
      <div className="px-5 py-4 bg-indigo-950 text-white border-b-2 border-indigo-950 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-amber-300 text-indigo-950 flex items-center justify-center text-xl font-black shadow-[2px_2px_0px_0px_#ffffff]">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-base md:text-lg text-white">Physical Toy IoT Hub & Python Studio</h2>
              <span className="text-[11px] bg-emerald-400 text-indigo-950 border border-emerald-300 px-2 py-0.5 rounded-full font-black font-mono">
                Sub-200ms Telemetry
              </span>
            </div>
            <p className="text-xs text-indigo-200 font-medium">
              Simulate microcontroller hardware, NeoPixels, servos, sensors & flash real Python firmware!
            </p>
          </div>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center gap-1.5 bg-indigo-900/90 p-1 rounded-2xl border-2 border-indigo-800">
          <button
            onClick={() => {
              playClickSound();
              setActiveSubTab('sensors');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              activeSubTab === 'sensors'
                ? 'bg-amber-400 text-indigo-950 border border-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Hardware Controls</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveSubTab('python_sdk');
              if (!pythonCode) fetchFirmwareCode(selectedFirmwareDevice);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              activeSubTab === 'python_sdk'
                ? 'bg-amber-400 text-indigo-950 border border-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Python Firmware & REPL</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveSubTab('telemetry_stream');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              activeSubTab === 'telemetry_stream'
                ? 'bg-amber-400 text-indigo-950 border border-indigo-950 shadow-[2px_2px_0px_0px_#ffffff]'
                : 'text-indigo-200 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetry Feed</span>
          </button>
        </div>
      </div>

      {/* Main Tab Views */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC]">
        {/* 1. HARDWARE SENSORS & ACTUATORS CONTROL */}
        {activeSubTab === 'sensors' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Actuators Control Card */}
            <div className="bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-5">
              <h3 className="font-black text-indigo-950 text-sm flex items-center gap-2 border-b-2 border-indigo-100 pb-3">
                <Radio className="w-4 h-4 text-indigo-600" />
                <span>Actuators & Lighting (NeoPixels / Servos)</span>
              </h3>

              {/* NeoPixel Color Picker */}
              <div className="space-y-2">
                <label className="text-xs font-black text-indigo-950">NeoPixel RGB Halo Color:</label>
                <div className="flex items-center gap-2">
                  {['#38bdf8', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444', '#ffffff'].map(c => (
                    <button
                      key={c}
                      onClick={() => {
                        playClickSound();
                        onUpdateToyState({ ledColor: c });
                        onAddTelemetry('led', `Manual RGB Halo updated to ${c}`);
                      }}
                      className={`w-8 h-8 rounded-full border-2 border-indigo-950 transition-all ${
                        toyState.ledColor === c ? 'scale-110 shadow-[2px_2px_0px_0px_#1e1b4b]' : 'opacity-80'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input
                    type="color"
                    value={toyState.ledColor}
                    onChange={(e) => onUpdateToyState({ ledColor: e.target.value })}
                    className="w-8 h-8 rounded-xl cursor-pointer border-2 border-indigo-950"
                  />
                </div>
              </div>

              {/* OLED Eye Face Expression Selector */}
              <div className="space-y-2">
                <label className="text-xs font-black text-indigo-950">OLED Digital Eyes Expression:</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['happy', 'curious', 'celebrating', 'thinking', 'sleepy', 'encouraging', 'giggling'] as ToyEmotion[]).map(emo => (
                    <button
                      key={emo}
                      onClick={() => {
                        playClickSound();
                        onUpdateToyState({ oledEmotion: emo });
                      }}
                      className={`p-2 rounded-xl text-xs font-black capitalize border-2 border-indigo-950 transition-all ${
                        toyState.oledEmotion === emo
                          ? 'bg-amber-300 text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] -translate-y-0.5'
                          : 'bg-white hover:bg-indigo-50 text-indigo-950 shadow-[1px_1px_0px_0px_#1e1b4b]'
                      }`}
                    >
                      {emo}
                    </button>
                  ))}
                </div>
              </div>

              {/* Servo Ear Angles */}
              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-black text-indigo-950 mb-1">
                    <span>Left Ear Servo:</span>
                    <span>{toyState.earLeftAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="180"
                    value={toyState.earLeftAngle}
                    onChange={(e) => onUpdateToyState({ earLeftAngle: parseInt(e.target.value) })}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-black text-indigo-950 mb-1">
                    <span>Right Ear Servo:</span>
                    <span>{toyState.earRightAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="180"
                    value={toyState.earRightAngle}
                    onChange={(e) => onUpdateToyState({ earRightAngle: parseInt(e.target.value) })}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Sensors Simulation Card */}
            <div className="bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-5">
              <h3 className="font-black text-indigo-950 text-sm flex items-center gap-2 border-b-2 border-indigo-100 pb-3">
                <Cpu className="w-4 h-4 text-emerald-600" />
                <span>Physical Sensors (Capacitive / IMU / Mic)</span>
              </h3>

              {/* Interactive Sensor Trigger Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    playRobotBeep('high');
                    onUpdateToyState({
                      touchHeadTriggered: true,
                      oledEmotion: 'giggling',
                      ledColor: '#ec4899',
                      action: 'wiggle_ears'
                    });
                    onAddTelemetry('sensor', 'Capacitive Head Touch triggered (Child petted Lumi)');
                    speakText('Hehehe! That tickles! I love head pats!', { pitch: 1.35 });
                    setTimeout(() => onUpdateToyState({ touchHeadTriggered: false }), 1200);
                  }}
                  className="p-4 rounded-2xl bg-pink-200 hover:bg-pink-300 border-2 border-indigo-950 text-indigo-950 font-black text-xs flex flex-col items-center gap-2 shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  <span className="text-2xl">💆</span>
                  <span>Pet / Tap Head Sensor</span>
                </button>

                <button
                  onClick={() => {
                    playRobotBeep('mid');
                    onUpdateToyState({
                      hugSensorTriggered: true,
                      oledEmotion: 'happy',
                      ledColor: '#38bdf8',
                      action: 'dance'
                    });
                    onAddTelemetry('sensor', 'Chest Hug Pressure Sensor triggered (Child hugged Lumi)');
                    speakText('A warm hug! You are my best friend in the whole universe!', { pitch: 1.3 });
                    setTimeout(() => onUpdateToyState({ hugSensorTriggered: false }), 1200);
                  }}
                  className="p-4 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-indigo-950 text-indigo-950 font-black text-xs flex flex-col items-center gap-2 shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  <span className="text-2xl">🤗</span>
                  <span>Belly Hug Pressure Sensor</span>
                </button>

                <button
                  onClick={() => {
                    playRobotBeep('high');
                    onUpdateToyState({
                      headTilt: 25,
                      oledEmotion: 'curious',
                      action: 'spin_antenna'
                    });
                    onAddTelemetry('sensor', 'IMU 6-Axis Accelerometer tilt detected (25° Roll)');
                    setTimeout(() => onUpdateToyState({ headTilt: 0 }), 1500);
                  }}
                  className="p-4 rounded-2xl bg-amber-200 hover:bg-amber-300 border-2 border-indigo-950 text-indigo-950 font-black text-xs flex flex-col items-center gap-2 shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  <span className="text-2xl">🔄</span>
                  <span>Shake / Tilt (IMU Sensor)</span>
                </button>

                <button
                  onClick={() => {
                    playRobotBeep('low');
                    onUpdateToyState({
                      batteryLevel: 98,
                      batteryVoltage: 4.15,
                      oledEmotion: 'celebrating'
                    });
                    onAddTelemetry('sensor', 'Magnetic Charging Dock Connected (4.15V LiPo)');
                  }}
                  className="p-4 rounded-2xl bg-emerald-200 hover:bg-emerald-300 border-2 border-indigo-950 text-indigo-950 font-black text-xs flex flex-col items-center gap-2 shadow-[3px_3px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  <span className="text-2xl">🔋</span>
                  <span>Fast Dock Charge</span>
                </button>
              </div>

              {/* Mic Decibel Sound Level Slider */}
              <div className="pt-2">
                <div className="flex justify-between text-xs font-black text-indigo-950 mb-1">
                  <span>Microphone Ambient Sound Level:</span>
                  <span>{toyState.micDecibels} dB</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="90"
                  value={toyState.micDecibels}
                  onChange={(e) => onUpdateToyState({ micDecibels: parseInt(e.target.value) })}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* 2. PYTHON SDK & LIVE REPL SANDBOX */}
        {activeSubTab === 'python_sdk' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Python Interactive Sandbox */}
            <div className="bg-indigo-950 text-slate-100 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 space-y-4 font-mono">
              <div className="flex items-center justify-between border-b border-indigo-800 pb-3">
                <div className="flex items-center gap-2 text-xs text-indigo-200">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="font-black font-sans">Live Python Toy Sandbox (MicroPython REPL)</span>
                </div>
                <button
                  onClick={executePythonSandbox}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 border-2 border-indigo-950 font-sans font-black text-xs flex items-center gap-1.5 shadow-[2px_2px_0px_0px_#ffffff] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-indigo-950" />
                  <span>Run Python Script</span>
                </button>
              </div>

              {/* Python Code Input */}
              <textarea
                value={pythonCommand}
                onChange={(e) => setPythonCommand(e.target.value)}
                rows={4}
                className="w-full bg-indigo-900/60 border-2 border-indigo-800 rounded-xl p-3 text-xs text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400 font-mono resize-none font-bold"
              />

              {/* REPL Output Console */}
              <div className="bg-black/40 rounded-xl p-3 max-h-36 overflow-y-auto text-[11px] space-y-1 text-slate-300 border border-indigo-900 font-mono">
                {pythonOutput.map((out, idx) => (
                  <div key={idx} className={out.includes('Error') ? 'text-rose-400 font-bold' : out.includes('Hardware') ? 'text-sky-300 font-bold' : 'text-slate-300'}>
                    {out}
                  </div>
                ))}
              </div>
            </div>

            {/* Microcontroller Firmware Generator */}
            <div className="bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-indigo-100 pb-4">
                <div>
                  <h3 className="font-black text-indigo-950 text-base">Physical Hardware MicroPython Firmware</h3>
                  <p className="text-xs text-indigo-900/60 font-bold">Flash ready-to-run firmware on ESP32-S3, Raspberry Pi Pico W, or Linux devices.</p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedFirmwareDevice}
                    onChange={(e) => {
                      const dev = e.target.value as any;
                      setSelectedFirmwareDevice(dev);
                      fetchFirmwareCode(dev);
                    }}
                    className="text-xs border-2 border-indigo-950 rounded-xl px-3 py-2 bg-indigo-50 font-black text-indigo-950"
                  >
                    <option value="esp32_micropython">ESP32 / Pico W (MicroPython)</option>
                    <option value="raspberry_pi_python">Raspberry Pi (Python 3 SDK)</option>
                  </select>

                  <button
                    onClick={handleCopyCode}
                    className="px-3.5 py-2 rounded-xl border-2 border-indigo-950 hover:bg-indigo-50 text-xs font-black text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handleDownloadScript}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 border-2 border-indigo-950 text-indigo-950 text-xs font-black flex items-center gap-1.5 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-950" />
                    <span>Download .py</span>
                  </button>
                </div>
              </div>

              {/* Code Viewer */}
              <div className="bg-indigo-950 text-amber-200 p-4 rounded-xl text-xs font-mono max-h-80 overflow-y-auto border-2 border-indigo-950">
                <pre>{pythonCode || '# Loading MicroPython edge firmware...'}</pre>
              </div>
            </div>
          </div>
        )}

        {/* 3. REAL-TIME TELEMETRY FEED */}
        {activeSubTab === 'telemetry_stream' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="bg-white p-5 rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] space-y-4">
              <div className="flex items-center justify-between border-b-2 border-indigo-100 pb-3">
                <div>
                  <h3 className="font-black text-indigo-950 text-base">Real-time IoT Telemetry Inspector</h3>
                  <p className="text-xs text-indigo-900/60 font-bold">Live stream of edge hardware events, voice synthesis, and cloud sync logs.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black text-emerald-700 bg-emerald-100 border border-indigo-950 px-2 py-0.5 rounded-full">Live Stream Active</span>
                </div>
              </div>

              {/* Logs List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {telemetryLogs.map((log) => {
                  let badgeColor = 'bg-slate-100 text-indigo-950 border-indigo-950';
                  if (log.type === 'sensor') badgeColor = 'bg-purple-200 text-indigo-950 border-indigo-950';
                  if (log.type === 'voice_in') badgeColor = 'bg-emerald-200 text-indigo-950 border-indigo-950';
                  if (log.type === 'voice_out') badgeColor = 'bg-sky-200 text-indigo-950 border-indigo-950';
                  if (log.type === 'cloud_sync') badgeColor = 'bg-amber-200 text-indigo-950 border-indigo-950';
                  if (log.type === 'motor') badgeColor = 'bg-pink-200 text-indigo-950 border-indigo-950';

                  return (
                    <div key={log.id} className="p-3 rounded-xl border-2 border-indigo-950 bg-white text-xs flex items-center justify-between shadow-[2px_2px_0px_0px_#1e1b4b]">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-mono uppercase font-black text-[10px] border ${badgeColor}`}>
                          {log.type}
                        </span>
                        <span className="font-bold text-indigo-950">{log.description}</span>
                      </div>
                      <span className="text-[11px] text-indigo-900/60 font-mono font-bold">{log.timestamp}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
