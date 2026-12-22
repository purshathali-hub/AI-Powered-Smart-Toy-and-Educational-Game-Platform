import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Smile,
  Compass,
  Star,
  BrainCircuit
} from 'lucide-react';
import { ChatMessage, ChildProfile, PhysicalToyState } from '../types/toy';
import { playRobotBeep, playChimeSuccess, playClickSound, speakText, stopSpeaking } from '../utils/audio';

interface ToyCompanionChatProps {
  profile: ChildProfile;
  toyState: PhysicalToyState;
  onUpdateToyState: (updates: Partial<PhysicalToyState>) => void;
  onAddStars: (count: number) => void;
  onAddTelemetry: (type: any, desc: string, data?: any) => void;
}

export const ToyCompanionChat: React.FC<ToyCompanionChatProps> = ({
  profile,
  toyState,
  onUpdateToyState,
  onAddStars,
  onAddTelemetry
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'toy',
      text: `Beep boop! Hello ${profile.name}! I'm Lumi, your smart AI companion. What awesome adventure, puzzle, or story should we discover today?`,
      timestamp: 'Just now',
      emotion: 'happy',
      ledColor: '#38bdf8',
      toyAction: 'wiggle_ears',
      suggestedFollowUps: ['Tell me a joke!', 'Why is the sky blue?', 'Let’s play a space game!']
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [autoVoiceTTS, setAutoVoiceTTS] = useState(true);
  const [activeVoiceMessageId, setActiveVoiceMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Initialize Web Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            setInputText(transcript);
            handleSendMessage(transcript);
          }
          setIsRecording(false);
          onUpdateToyState({ isListening: false });
        };

        recognition.onerror = (err: any) => {
          console.warn('Speech recognition error:', err);
          setIsRecording(false);
          onUpdateToyState({ isListening: false });
        };

        recognition.onend = () => {
          setIsRecording(false);
          onUpdateToyState({ isListening: false });
        };

        recognitionRef.current = recognition;
      }
    }
  }, [profile.name]);

  const toggleRecording = () => {
    playClickSound();
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. You can type using the text box!');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      onUpdateToyState({ isListening: false });
    } else {
      stopSpeaking();
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        onUpdateToyState({ isListening: true, oledEmotion: 'curious', ledColor: '#10b981' });
        onAddTelemetry('voice_in', `Voice microphone activated for ${profile.name}`);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const message = (textToSend || inputText).trim();
    if (!message || isLoading) return;

    playRobotBeep('mid');
    setInputText('');
    stopSpeaking();

    const userMessageId = `msg-${Date.now()}`;
    const newChildMsg: ChatMessage = {
      id: userMessageId,
      sender: 'child',
      text: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newChildMsg]);
    setIsLoading(true);

    // Update physical toy simulation state: listening & thinking
    onUpdateToyState({
      isListening: false,
      oledEmotion: 'thinking',
      ledColor: '#eab308',
      action: 'nod',
      latencyMs: 140
    });

    onAddTelemetry('cloud_sync', `AI Brain query sent: "${message}"`);

    try {
      const historyPayload = messages.map(m => ({
        role: m.sender === 'child' ? ('user' as const) : ('model' as const),
        text: m.text
      }));

      const res = await fetch('/api/toy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: profile.name,
          age: profile.age,
          message,
          history: historyPayload,
          toyPersonality: 'Lumi (Curious, gentle, supportive, educational robot companion)',
          learningFocus: profile.learningFocus
        })
      });

      if (!res.ok) {
        throw new Error('Failed to get companion response');
      }

      const data = await res.json();
      const toyMsgId = `toy-${Date.now()}`;

      const newToyMsg: ChatMessage = {
        id: toyMsgId,
        sender: 'toy',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        emotion: data.emotion || 'happy',
        ledColor: data.ledColor || '#38bdf8',
        toyAction: data.toyAction || 'wiggle_ears',
        suggestedFollowUps: data.suggestedFollowUps || [],
        category: data.learningCategory || 'general',
        praiseScoreBonus: data.praiseScoreBonus || 1
      };

      setMessages(prev => [...prev, newToyMsg]);

      // Award star coins for curiosity
      if (data.praiseScoreBonus && data.praiseScoreBonus > 0) {
        onAddStars(data.praiseScoreBonus);
        playChimeSuccess();
      }

      // Update physical toy hardware simulation
      onUpdateToyState({
        oledEmotion: data.emotion || 'happy',
        ledColor: data.ledColor || '#38bdf8',
        action: data.toyAction || 'wiggle_ears',
        isSpeaking: autoVoiceTTS,
        latencyMs: Math.floor(120 + Math.random() * 80)
      });

      onAddTelemetry('voice_out', `Toy response: "${data.reply.slice(0, 40)}..." [Action: ${data.toyAction}]`);

      // Play audio TTS if enabled
      if (autoVoiceTTS) {
        setActiveVoiceMessageId(toyMsgId);
        speakText(data.reply, {
          pitch: 1.3,
          rate: 1.0,
          onStart: () => onUpdateToyState({ isSpeaking: true }),
          onEnd: () => {
            onUpdateToyState({ isSpeaking: false });
            setActiveVoiceMessageId(null);
          }
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      const fallbackMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'toy',
        text: `Beep boop! My satellite dish picked up a little star-dust glitch! But I still heard you, ${profile.name}! What shall we explore?`,
        timestamp: 'Just now',
        emotion: 'curious',
        ledColor: '#38bdf8',
        toyAction: 'nod',
        suggestedFollowUps: ['Tell a fun animal fact', 'Let’s play a math riddle', 'How do rockets fly?']
      };
      setMessages(prev => [...prev, fallbackMsg]);
      onUpdateToyState({ oledEmotion: 'happy', ledColor: '#38bdf8' });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayVoice = (msg: ChatMessage) => {
    playClickSound();
    if (activeVoiceMessageId === msg.id) {
      stopSpeaking();
      setActiveVoiceMessageId(null);
      onUpdateToyState({ isSpeaking: false });
    } else {
      setActiveVoiceMessageId(msg.id);
      speakText(msg.text, {
        pitch: 1.3,
        rate: 1.0,
        onStart: () => onUpdateToyState({ isSpeaking: true, oledEmotion: msg.emotion || 'happy' }),
        onEnd: () => {
          onUpdateToyState({ isSpeaking: false });
          setActiveVoiceMessageId(null);
        }
      });
    }
  };

  return (
    <div id="toy-companion-chat-view" className="flex flex-col h-full bg-white rounded-2xl border-2 border-indigo-950 shadow-[4px_4px_0px_0px_#1e1b4b] overflow-hidden">
      {/* Header bar */}
      <div id="chat-header" className="px-5 py-3.5 bg-gradient-to-r from-amber-100 via-sky-100 to-pink-100 border-b-2 border-indigo-950 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-indigo-950 text-indigo-950 flex items-center justify-center font-black text-lg shadow-[2px_2px_0px_0px_#1e1b4b]">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-indigo-950 text-base md:text-lg">Lumi Smart Companion</h2>
              <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-300 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full font-black shadow-[1px_1px_0px_0px_#1e1b4b]">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                Live Brain
              </span>
            </div>
            <p className="text-xs text-indigo-900/70 font-semibold">
              Age-Adapted for {profile.name} (Age {profile.age}) • Friendly & Safe
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* TTS Audio toggle */}
          <button
            id="toggle-tts-audio-btn"
            onClick={() => {
              playClickSound();
              setAutoVoiceTTS(!autoVoiceTTS);
              if (autoVoiceTTS) stopSpeaking();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border-2 border-indigo-950 transition-all shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
              autoVoiceTTS
                ? 'bg-amber-300 text-indigo-950'
                : 'bg-white text-indigo-900/60 hover:bg-indigo-50'
            }`}
            title="Auto Voice Speech"
          >
            {autoVoiceTTS ? <Volume2 className="w-4 h-4 text-indigo-950" /> : <VolumeX className="w-4 h-4 text-indigo-900/60" />}
            <span className="hidden sm:inline">{autoVoiceTTS ? 'Voice: ON' : 'Voice: OFF'}</span>
          </button>

          <div className="flex items-center gap-1 text-xs text-indigo-950 bg-emerald-200 border-2 border-indigo-950 px-2.5 py-1.5 rounded-xl font-bold shadow-[2px_2px_0px_0px_#1e1b4b]">
            <ShieldCheck className="w-4 h-4 text-emerald-800" />
            <span className="hidden md:inline font-bold">COPPA Safe</span>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div id="chat-messages-area" className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-[#F8FAFC]">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isToy = msg.sender === 'toy';
            const isCurrentVoice = activeVoiceMessageId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${isToy ? 'justify-start' : 'justify-end'}`}
              >
                {isToy && (
                  <div
                    className="w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center text-lg shadow-[2px_2px_0px_0px_#1e1b4b] border-2 border-indigo-950"
                    style={{ backgroundColor: msg.ledColor || '#38bdf8' }}
                  >
                    🤖
                  </div>
                )}

                <div
                  className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 border-2 border-indigo-950 ${
                    isToy
                      ? 'bg-white shadow-[3px_3px_0px_0px_rgba(30,27,75,0.15)] text-indigo-950'
                      : 'bg-gradient-to-r from-indigo-700 to-sky-600 text-white font-medium shadow-[3px_3px_0px_0px_#1e1b4b]'
                  }`}
                >
                  <p className="text-sm md:text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>

                  {/* Metadata and action row for Toy Messages */}
                  {isToy && (
                    <div className="mt-2.5 pt-2 border-t border-indigo-100 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900/70">
                      <div className="flex items-center gap-2">
                        {/* Emotion tag */}
                        {msg.emotion && (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full capitalize font-bold text-[11px] shadow-[1px_1px_0px_0px_#1e1b4b]">
                            <Smile className="w-3 h-3 text-amber-600" />
                            {msg.emotion}
                          </span>
                        )}

                        {/* Motor Action tag */}
                        {msg.toyAction && (
                          <span className="inline-flex items-center gap-1 bg-purple-200 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full capitalize font-bold text-[11px] shadow-[1px_1px_0px_0px_#1e1b4b]">
                            <Compass className="w-3 h-3 text-purple-700" />
                            {msg.toyAction.replace('_', ' ')}
                          </span>
                        )}

                        {/* Star Bonus Tag */}
                        {msg.praiseScoreBonus && msg.praiseScoreBonus > 0 ? (
                          <span className="inline-flex items-center gap-1 bg-amber-300 text-indigo-950 border border-indigo-950 px-2 py-0.5 rounded-full font-black text-[11px] shadow-[1px_1px_0px_0px_#1e1b4b]">
                            <Star className="w-3 h-3 text-amber-600 fill-amber-500" />
                            +{msg.praiseScoreBonus} Stars
                          </span>
                        ) : null}
                      </div>

                      {/* Voice play button */}
                      <button
                        onClick={() => handlePlayVoice(msg)}
                        className={`p-1.5 rounded-xl border border-indigo-950 transition-colors shadow-[1px_1px_0px_0px_#1e1b4b] ${
                          isCurrentVoice ? 'bg-amber-300 text-indigo-950' : 'bg-white hover:bg-indigo-50 text-indigo-900'
                        }`}
                        title="Listen to Lumi"
                      >
                        <Volume2 className={`w-3.5 h-3.5 ${isCurrentVoice ? 'animate-pulse' : ''}`} />
                      </button>
                    </div>
                  )}
                </div>

                {!isToy && (
                  <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-indigo-950 flex-shrink-0 flex items-center justify-center text-sm font-black text-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading Bubble */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-indigo-950 flex-shrink-0 flex items-center justify-center text-indigo-950 text-base animate-spin shadow-[2px_2px_0px_0px_#1e1b4b]">
              ⚙️
            </div>
            <div className="bg-white border-2 border-indigo-950 rounded-2xl px-4 py-3 shadow-[3px_3px_0px_0px_#1e1b4b] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-indigo-950 animate-bounce" />
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 border border-indigo-950 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2.5 h-2.5 rounded-full bg-pink-400 border border-indigo-950 animate-bounce [animation-delay:0.4s]" />
              <span className="text-xs text-indigo-950 font-bold ml-1">Lumi is thinking...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Follow-up Prompts */}
      {messages.length > 0 && messages[messages.length - 1].sender === 'toy' && !isLoading && (
        <div id="quick-followups-bar" className="px-4 py-2.5 bg-indigo-50 border-t-2 border-indigo-950 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-black text-indigo-950 flex items-center gap-1 flex-shrink-0">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Quick Ideas:
          </span>
          <div className="flex gap-2">
            {messages[messages.length - 1].suggestedFollowUps?.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => {
                  playClickSound();
                  handleSendMessage(suggestion);
                }}
                className="text-xs font-bold bg-white hover:bg-amber-300 text-indigo-950 px-3 py-1.5 rounded-xl border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form Bar */}
      <div id="chat-input-bar" className="p-3 md:p-4 bg-white border-t-2 border-indigo-950">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Voice Microphone Record Button */}
          <button
            type="button"
            id="voice-mic-record-btn"
            onClick={toggleRecording}
            className={`p-3 rounded-xl transition-all border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center justify-center ${
              isRecording
                ? 'bg-rose-400 text-white animate-pulse'
                : 'bg-pink-100 hover:bg-pink-200 text-indigo-950'
            }`}
            title={isRecording ? 'Listening... Tap to Stop' : 'Talk with Voice'}
          >
            {isRecording ? <MicOff className="w-5 h-5 text-indigo-950" /> : <Mic className="w-5 h-5 text-indigo-950" />}
          </button>

          {/* Text Input */}
          <input
            id="toy-chat-text-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isRecording ? 'Listening to your voice...' : `Ask Lumi anything, ${profile.name}...`}
            disabled={isLoading || isRecording}
            className="flex-1 px-4 py-2.5 rounded-xl border-2 border-indigo-950 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm font-bold text-indigo-950 placeholder-indigo-900/40 bg-indigo-50/50 focus:bg-white transition-colors"
          />

          {/* Send Button */}
          <button
            type="submit"
            id="toy-chat-send-btn"
            disabled={!inputText.trim() || isLoading}
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-indigo-950 border-2 border-indigo-950 font-black text-sm transition-all shadow-[2px_2px_0px_0px_#1e1b4b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
