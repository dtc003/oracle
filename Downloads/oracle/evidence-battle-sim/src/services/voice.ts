/**
 * Voice layer: spoken courtroom roles (OpenAI TTS), interruption by saying
 * "objection" (browser speech recognition) or pressing a button, and
 * recording + transcription of the student's spoken arguments.
 */

export type SpeakingRole = 'COUNSEL' | 'WITNESS' | 'JUDGE';

interface VoiceProfile { voice: string; instructions: string }

export function voiceFor(role: SpeakingRole, witnessVoice: 'MALE' | 'FEMALE' = 'FEMALE'): VoiceProfile {
  switch (role) {
    case 'COUNSEL':
      return { voice: 'ash', instructions: 'A confident, prepared trial attorney examining a witness in a courtroom. Clear, brisk, professional pacing.' };
    case 'JUDGE':
      return { voice: 'onyx', instructions: 'An experienced trial judge ruling from the bench. Calm, measured, authoritative, slightly formal.' };
    case 'WITNESS':
      return witnessVoice === 'MALE'
        ? { voice: 'verse', instructions: 'An ordinary person testifying under oath. Natural, conversational, a little nervous, occasional brief pauses.' }
        : { voice: 'coral', instructions: 'An ordinary person testifying under oath. Natural, conversational, a little nervous, occasional brief pauses.' };
  }
}

/* ---------------- Text to speech ---------------- */

const audioCache = new Map<string, Promise<string>>();

/** Fetch (and cache) synthesized speech. Call early to prefetch. */
export function fetchSpeech(text: string, profile: VoiceProfile): Promise<string> {
  const key = profile.voice + '|' + text;
  let p = audioCache.get(key);
  if (!p) {
    p = fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: profile.voice, instructions: profile.instructions }),
    }).then(async r => {
      if (!r.ok) throw new Error(await r.text());
      return URL.createObjectURL(await r.blob());
    });
    p.catch(() => audioCache.delete(key));
    audioCache.set(key, p);
  }
  return p;
}

let currentAudio: HTMLAudioElement | null = null;
let currentReject: ((e: Error) => void) | null = null;

export class SpeechInterrupted extends Error {
  constructor() { super('interrupted'); }
}

/** Speak text in a role's voice. Resolves when done; rejects with SpeechInterrupted if stopped. */
export async function speak(text: string, profile: VoiceProfile): Promise<void> {
  stopSpeaking();
  let url: string;
  try {
    url = await fetchSpeech(text, profile);
  } catch {
    return speakWithBrowser(text, profile);
  }
  return new Promise<void>((resolve, reject) => {
    const audio = new Audio(url);
    currentAudio = audio;
    currentReject = reject;
    audio.onended = () => { cleanup(); resolve(); };
    audio.onerror = () => { cleanup(); speakWithBrowser(text, profile).then(resolve, reject); };
    audio.play().catch(err => { cleanup(); reject(err); });
    function cleanup() { if (currentAudio === audio) { currentAudio = null; currentReject = null; } }
  });
}

function speakWithBrowser(text: string, profile: VoiceProfile): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = profile.voice === 'onyx' ? 0.8 : 1;
    u.rate = 1.02;
    u.onend = () => { currentReject = null; resolve(); };
    u.onerror = () => { currentReject = null; resolve(); };
    currentReject = reject;
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (currentReject) { const r = currentReject; currentReject = null; r(new SpeechInterrupted()); }
}

/* ---------------- Wake word: "objection" ---------------- */

type SR = {
  continuous: boolean; interimResults: boolean; lang: string;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null;
};

function getSR(): (new () => SR) | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const wakeWordSupported = () => getSR() !== null;

export class ObjectionListener {
  private rec: SR | null = null;
  private active = false;
  constructor(private onObjection: (utterance: string) => void) {}

  start() {
    const Ctor = getSR();
    if (!Ctor || this.active) return;
    this.active = true;
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (/\bobject(ion)?\b/i.test(t)) {
          const tail = t.slice(t.toLowerCase().search(/object/)).trim();
          this.stop();
          this.onObjection(tail);
          return;
        }
      }
    };
    rec.onend = () => { if (this.active) { try { rec.start(); } catch { /* already started */ } } };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') this.stop(); };
    this.rec = rec;
    try { rec.start(); } catch { /* ignore */ }
  }

  stop() {
    this.active = false;
    if (this.rec) { this.rec.onend = null; try { this.rec.abort(); } catch { /* ignore */ } this.rec = null; }
  }
}

/* ---------------- Recording + transcription ---------------- */

export interface Recording {
  /** Stop now and return what was recorded. */
  stop(): void;
  result: Promise<Blob>;
}

let sharedStream: MediaStream | null = null;
async function getMic(): Promise<MediaStream> {
  if (sharedStream && sharedStream.getAudioTracks().some(t => t.readyState === 'live')) return sharedStream;
  sharedStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  return sharedStream;
}

export async function ensureMicPermission(): Promise<boolean> {
  try { await getMic(); return true; } catch { return false; }
}

/**
 * Record until the speaker pauses (silenceMs after speech), maxMs elapses,
 * or stop() is called. onLevel gets 0..1 input levels for a meter.
 */
export async function recordUtterance(opts: { maxMs?: number; silenceMs?: number; noSpeechMs?: number; onLevel?: (l: number) => void } = {}): Promise<Recording> {
  const { maxMs = 45000, silenceMs = 1800, noSpeechMs = 8000, onLevel } = opts;
  const stream = await getMic();
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(m => MediaRecorder.isTypeSupported?.(m)) || '';
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };

  const ctx = new AudioContext();
  const src = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  src.connect(analyser);
  const buf = new Uint8Array(analyser.fftSize);

  let stopped = false;
  const started = Date.now();
  let heardSpeech = false;
  let lastLoud = Date.now();

  const result = new Promise<Blob>(resolve => {
    recorder.onstop = () => {
      ctx.close().catch(() => {});
      resolve(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
    };
  });

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (recorder.state !== 'inactive') recorder.stop();
  };

  const tick = () => {
    if (stopped) return;
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
    const rms = Math.sqrt(sum / buf.length);
    onLevel?.(Math.min(1, rms * 6));
    const now = Date.now();
    if (rms > 0.035) { heardSpeech = true; lastLoud = now; }
    if (now - started > maxMs) return stop();
    if (heardSpeech && now - lastLoud > silenceMs) return stop();
    if (!heardSpeech && now - started > noSpeechMs) return stop();
    requestAnimationFrame(tick);
  };

  recorder.start(250);
  requestAnimationFrame(tick);
  return { stop, result };
}

export async function transcribe(blob: Blob): Promise<string> {
  if (blob.size < 2000) return '';
  const form = new FormData();
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
  form.append('audio', new File([blob], `speech.${ext}`, { type: blob.type }));
  const r = await fetch('/api/transcribe', { method: 'POST', body: form });
  if (!r.ok) throw new Error('Transcription failed');
  return (await r.json()).text as string;
}
