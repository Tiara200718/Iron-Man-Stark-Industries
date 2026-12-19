import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  cancelJarvisSpeech,
  createSpeechRecognition,
  interpretJarvisCommand,
  speakJarvis,
  supportsSpeechRecognition,
  type JarvisAction,
} from '../../utils/jarvisAssistant';
import { armoryAudio } from '../../utils/armoryAudio';
import { EASE } from '../fx';

interface Message {
  id: number;
  role: 'jarvis' | 'user';
  text: string;
}

const QUICK_COMMANDS = [
  'Initiate suit assembly',
  'Inspect the Arc Reactor',
  'Show me the back of the suit',
  'Activate walking sequence',
  'Hero landing pose',
  'Return to idle mode',
];

export default function JarvisPanel({
  open,
  onClose,
  onAction,
  voiceEnabled,
  onToggleVoice,
  volume,
}: {
  open: boolean;
  onClose: () => void;
  onAction: (action: JarvisAction) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  volume: number;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'jarvis',
      text: 'Welcome to the Stark Armory. I am your original AI assistant interface. Use voice or text commands to control the suit, camera, assembly sequence, and diagnostics.',
    },
  ]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState<'STANDBY' | 'LISTENING' | 'SPEAKING' | 'PROCESSING'>('STANDBY');
  const [micNote, setMicNote] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<ReturnType<typeof createSpeechRecognition>>(null);
  const welcomedRef = useRef(false);

  const micSupported = supportsSpeechRecognition();

  useEffect(() => {
    if (open && !welcomedRef.current && voiceEnabled) {
      welcomedRef.current = true;
      armoryAudio.playJarvisChime();
      speakJarvis(
        'Welcome to the Stark Armory. Live suit protocol is ready for your command.',
        {
          enabled: voiceEnabled,
          volume,
          onStart: () => {
            setSpeaking(true);
            setStatus('SPEAKING');
            armoryAudio.setDucking(true);
          },
          onEnd: () => {
            setSpeaking(false);
            setStatus('STANDBY');
            armoryAudio.setDucking(false);
          },
        },
      );
    }
  }, [open, voiceEnabled, volume]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      cancelJarvisSpeech();
      armoryAudio.setDucking(false);
      recRef.current?.stop();
    };
  }, []);

  const submitCommand = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: clean }]);
    setInput('');
    setStatus('PROCESSING');

    const action = interpretJarvisCommand(clean);
    onAction(action);

    window.setTimeout(() => {
      armoryAudio.playJarvisChime();
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'jarvis', text: action.reply }]);
      if (voiceEnabled) {
        speakJarvis(action.reply, {
          enabled: true,
          volume,
          onStart: () => {
            setSpeaking(true);
            setStatus('SPEAKING');
            armoryAudio.setDucking(true);
          },
          onEnd: () => {
            setSpeaking(false);
            setStatus('STANDBY');
            armoryAudio.setDucking(false);
          },
        });
      } else {
        setStatus('STANDBY');
      }
    }, 180);
  };

  const toggleMic = () => {
    setMicNote(null);
    if (!micSupported) {
      setMicNote('Voice recognition is unavailable in this browser. Use the text input below.');
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      setStatus('STANDBY');
      return;
    }
    const rec = createSpeechRecognition();
    if (!rec) {
      setMicNote('Could not initialize speech recognition.');
      return;
    }
    recRef.current = rec;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
      setListening(false);
      if (transcript) submitCommand(transcript);
      else setStatus('STANDBY');
    };
    rec.onerror = () => {
      setListening(false);
      setStatus('STANDBY');
      setMicNote('Microphone access denied or unavailable. Type a command instead.');
    };
    rec.onend = () => {
      setListening(false);
      setStatus((s) => (s === 'LISTENING' ? 'STANDBY' : s));
    };
    try {
      setListening(true);
      setStatus('LISTENING');
      rec.start();
    } catch {
      setListening(false);
      setStatus('STANDBY');
      setMicNote('Unable to start microphone.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, x: -24, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -18, scale: 0.98 }}
          transition={{ duration: 0.28, ease: EASE }}
          aria-label="JARVIS-inspired voice assistant"
          className="fixed bottom-4 left-3 z-[45] flex w-[min(92vw,370px)] max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-arc/30 bg-[#070a12]/94 shadow-[0_24px_70px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:bottom-6 sm:left-5"
        >
          {/* Header with waveform & controls */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-arc/[0.05] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-arc/50 bg-arc/15">
                <Sparkles className="h-3.5 w-3.5 text-arc" />
              </span>
              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-bone">
                  A.I. ASSISTANT
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-arc">
                  {status} · ORIGINAL SYNTH VOICE
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (voiceEnabled) {
                    cancelJarvisSpeech();
                    armoryAudio.setDucking(false);
                  }
                  onToggleVoice();
                }}
                aria-label={voiceEnabled ? 'Mute assistant voice' : 'Enable assistant voice'}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                  voiceEnabled ? 'border-arc/50 bg-arc/15 text-arc' : 'border-white/15 text-mist hover:text-bone'
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close assistant panel"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-mist hover:border-arc/50 hover:text-bone"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Animated Voice Waveform */}
          <div className="flex h-9 items-center justify-center gap-1 border-b border-white/[0.06] bg-black/35 px-4">
            {Array.from({ length: 18 }).map((_, i) => {
              const active = listening || speaking || status === 'PROCESSING';
              return (
                <motion.span
                  key={i}
                  className="w-1 rounded-full"
                  style={{
                    backgroundColor: listening ? '#f5c451' : '#7dd3fc',
                  }}
                  animate={
                    active
                      ? {
                          height: ['20%', `${30 + ((i * 29) % 68)}%`, '22%'],
                          opacity: [0.55, 1, 0.55],
                        }
                      : { height: '18%', opacity: 0.35 }
                  }
                  transition={{
                    duration: listening ? 0.45 + (i % 4) * 0.1 : 0.65 + (i % 5) * 0.08,
                    repeat: active ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                />
              );
            })}
          </div>

          {/* Chat Transcript */}
          <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl px-3.5 py-2.5 leading-relaxed ${
                  m.role === 'jarvis'
                    ? 'border border-arc/20 bg-arc/[0.07] text-bone/92'
                    : 'ml-6 border border-stark-gold/25 bg-stark-gold/10 text-bone'
                }`}
              >
                <p className="mb-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-mist">
                  {m.role === 'jarvis' ? 'ASSISTANT' : 'YOU'}
                </p>
                {m.text}
              </div>
            ))}
            {micNote && (
              <p className="rounded-lg border border-stark-gold/30 bg-stark-gold/10 px-3 py-2 text-[11px] text-stark-gold">
                {micNote}
              </p>
            )}
          </div>

          {/* Quick Command Chips */}
          <div className="rail flex gap-1.5 overflow-x-auto border-t border-white/[0.06] px-3 py-2">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => submitCommand(cmd)}
                className="shrink-0 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-silver transition hover:border-arc/50 hover:text-arc"
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Text Input + Mic Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCommand(input);
            }}
            className="flex items-center gap-2 border-t border-white/[0.08] bg-black/45 p-3"
          >
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              title={micSupported ? 'Voice command (Speech Recognition)' : 'Voice input unsupported in this browser'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                listening
                  ? 'border-stark-gold bg-stark-gold text-ink shadow-[0_0_20px_rgba(245,196,81,0.45)]'
                  : 'border-arc/30 bg-arc/10 text-arc hover:bg-arc/20'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask or command (e.g. Inspect Arc Reactor)..."
              className="w-full rounded-xl border border-white/10 bg-ink px-3 py-2 text-xs text-bone placeholder:text-smoke focus:border-arc/50 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send command"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-arc text-ink transition hover:brightness-110"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
