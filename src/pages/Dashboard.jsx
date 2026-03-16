import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import API from '../api/axios';
import toast from 'react-hot-toast';

function MD({ text }) {
  const html = (text||'')
    .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,'<em>$1</em>')
    .replace(/`(.*?)`/g,'<code style="background:rgba(255,255,255,.1);padding:2px 6px;border-radius:4px;font-size:12px;font-family:monospace">$1</code>')
    .replace(/^### (.*)/gm,'<div style="font-weight:700;color:#a5b4fc;margin:10px 0 4px;font-size:14px">$1</div>')
    .replace(/^## (.*)/gm,'<div style="font-weight:700;color:#67e8f9;margin:12px 0 6px;font-size:15px">$1</div>')
    .replace(/^# (.*)/gm,'<div style="font-weight:700;color:#a78bfa;margin:14px 0 8px;font-size:16px">$1</div>')
    .replace(/^- (.*)/gm,'<div style="padding-left:12px;margin:2px 0">• $1</div>')
    .replace(/^\d+\. (.*)/gm,'<div style="padding-left:12px;margin:2px 0">$1</div>')
    .replace(/\n/g,'<br/>');
  return <div dangerouslySetInnerHTML={{__html:html}} style={{lineHeight:1.75,fontSize:'14px'}}/>;
}

/* ── Voice options with genuinely different characteristics ── */
const VOICE_OPTIONS = [
  { id:'v1', name:'Aria',   lang:'en-US', gender:'female', tone:'Warm & Friendly',     pitch:1.3,  rate:1.0,  desc:'Upbeat American female' },
  { id:'v2', name:'Marcus', lang:'en-US', gender:'male',   tone:'Deep & Authoritative',pitch:0.6,  rate:0.88, desc:'Low deep American male' },
  { id:'v3', name:'Sofia',  lang:'en-GB', gender:'female', tone:'British Elegant',     pitch:1.15, rate:0.95, desc:'Refined British female' },
  { id:'v4', name:'James',  lang:'en-GB', gender:'male',   tone:'British Professional',pitch:0.75, rate:0.90, desc:'Formal British male' },
  { id:'v5', name:'Luna',   lang:'en-US', gender:'female', tone:'Soft & Calm',         pitch:1.4,  rate:0.82, desc:'Gentle slow female' },
  { id:'v6', name:'Alex',   lang:'en-AU', gender:'male',   tone:'Australian Casual',   pitch:0.90, rate:1.08, desc:'Casual Australian male' },
  { id:'v7', name:'Nova',   lang:'en-US', gender:'female', tone:'Fast & Energetic',    pitch:1.5,  rate:1.25, desc:'High energy fast female' },
  { id:'v8', name:'Ravi',   lang:'hi-IN', gender:'male',   tone:'Indian Accent',       pitch:1.0,  rate:0.95, desc:'Clear Indian male' },
];

/* ── Languages for translation ── */
const LANGUAGES = [
  { code:'en', name:'English',    flag:'🇬🇧' },
  { code:'ta', name:'Tamil',      flag:'🇮🇳' },
  { code:'hi', name:'Hindi',      flag:'🇮🇳' },
  { code:'fr', name:'French',     flag:'🇫🇷' },
  { code:'es', name:'Spanish',    flag:'🇪🇸' },
  { code:'de', name:'German',     flag:'🇩🇪' },
  { code:'ja', name:'Japanese',   flag:'🇯🇵' },
  { code:'zh', name:'Chinese',    flag:'🇨🇳' },
  { code:'ar', name:'Arabic',     flag:'🇸🇦' },
  { code:'pt', name:'Portuguese', flag:'🇧🇷' },
  { code:'ru', name:'Russian',    flag:'🇷🇺' },
  { code:'ko', name:'Korean',     flag:'🇰🇷' },
  { code:'it', name:'Italian',    flag:'🇮🇹' },
  { code:'te', name:'Telugu',     flag:'🇮🇳' },
  { code:'ml', name:'Malayalam',  flag:'🇮🇳' },
];

/* ── Default lesson content per topic ── */
const DEFAULT_LESSONS = {
  'Machine Learning': `## What is Machine Learning?
Machine Learning is a branch of AI where computers **learn from data** without being explicitly programmed.

## Key Concepts
- **Training Data** — Examples the model learns from
- **Algorithm** — The mathematical method used to learn patterns
- **Model** — The result after training, used to make predictions
- **Accuracy** — How well the model performs on new data

## Types of ML
- **Supervised Learning** — Learning with labeled examples (e.g., spam detection)
- **Unsupervised Learning** — Finding patterns without labels (e.g., clustering)
- **Reinforcement Learning** — Learning through rewards and penalties

## Real World Uses
Recommendation systems on Netflix, fraud detection in banks, voice assistants like Siri, and self-driving cars all use machine learning.

## Fun Fact
A machine learning model trained on millions of cat photos can identify a cat it has never seen before with over 99% accuracy!`,

  'Quantum Physics': `## What is Quantum Physics?
Quantum physics describes how matter and energy behave at the **smallest scales** — atoms and subatomic particles.

## Key Concepts
- **Wave-Particle Duality** — Light and matter act as both waves AND particles
- **Superposition** — A particle can be in multiple states simultaneously until observed
- **Entanglement** — Two particles can be instantly connected regardless of distance
- **Uncertainty Principle** — You cannot know both position and speed of a particle exactly

## Famous Experiments
- **Double Slit Experiment** — Proves particles behave as waves
- **Schrödinger's Cat** — Famous thought experiment about superposition

## Applications
- **MRI Machines** in hospitals use quantum principles
- **Lasers** are based on quantum mechanics
- **Quantum Computers** will solve problems impossible for today's computers

## Fun Fact
If quantum tunneling didn't exist, the Sun would not shine — nuclear fusion in the Sun depends on quantum tunneling!`,

  'Python': `## What is Python?
Python is a **beginner-friendly** programming language known for its clean readable syntax. It is one of the most popular languages in the world.

## Why Python?
- **Easy to Read** — Code looks almost like plain English
- **Versatile** — Used for web, AI, data science, automation
- **Huge Community** — Millions of libraries and resources

## Basic Syntax
\`\`\`
# Print hello
print("Hello World")

# Variables
name = "Alice"
age = 25

# Loop
for i in range(5):
    print(i)
\`\`\`

## Key Concepts
- **Variables** — Store data values
- **Functions** — Reusable blocks of code
- **Lists** — Store multiple items
- **Dictionaries** — Key-value pairs

## Where Python is Used
Google, Instagram, Netflix, NASA, and thousands of AI companies use Python every day.

## Fun Fact
Python was named after Monty Python's Flying Circus comedy show, not the snake!`,

  'Space Exploration': `## The Story of Space Exploration
Humans have always looked up at the stars with wonder. Space exploration is our attempt to understand the universe beyond Earth.

## Key Milestones
- **1957** — USSR launches Sputnik, the first satellite
- **1961** — Yuri Gagarin becomes the first human in space
- **1969** — Neil Armstrong walks on the Moon (Apollo 11)
- **1990** — Hubble Space Telescope launched
- **2020** — SpaceX sends astronauts to ISS

## Major Space Agencies
- **NASA** (USA) — Moon landings, Mars rovers
- **ESA** (Europe) — Rosetta comet mission
- **ISRO** (India) — Chandrayaan Moon mission
- **SpaceX** (Private) — Reusable rockets

## Current Missions
Mars rovers (Curiosity & Perseverance) are searching for signs of past life on Mars.

## Fun Fact
The International Space Station travels at 28,000 km/h and orbits Earth every 90 minutes — astronauts see 16 sunrises every day!`,

  'Human Brain': `## The Most Complex Object in the Universe
The human brain contains **86 billion neurons** and trillions of connections — more than the number of stars in the Milky Way.

## Key Regions
- **Cerebrum** — Thinking, memory, language, movement
- **Cerebellum** — Balance and coordination
- **Brainstem** — Breathing, heart rate, basic survival

## How Neurons Work
Neurons communicate using electrical signals and chemical messengers called **neurotransmitters**. Each thought you have creates a new neural pathway.

## Amazing Facts
- Your brain uses **20% of your body's energy** despite being only 2% of body weight
- The brain can process images in **just 13 milliseconds**
- You have **70,000 thoughts per day**
- Memories are not stored in one place but scattered across the brain

## Neuroplasticity
The brain can **rewire itself** throughout life. Learning new skills, meditation, and exercise physically change the structure of your brain!

## Fun Fact
Your brain is more active while you sleep than while you watch television!`,
};

const TAB_COLOR = {
  stt:'#06b6d4', tts:'#8b5cf6', learn:'#10b981',
  sum:'#f59e0b', web:'#3b82f6', translate:'#ec4899'
};

export default function Dashboard() {
  const { user, logout }                       = useAuth();
  const { speed, setSpeed, volume, setVolume } = useSettings();
  const [tab, setTab]             = useState('stt');
  const [audioUrl, setAudioUrl]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [murfKey, setMurfKey]     = useState(()=>localStorage.getItem('murf_key')||'');
  const [showKey, setShowKey]     = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(VOICE_OPTIONS[0]);

  /* TTS play/pause state */
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused]     = useState(false);
  const utterRef = useRef(null);

  /* STT */
  const [sttText, setSttText] = useState('');

  /* TTS */
  const [ttsText, setTtsText] = useState('');

  /* Translation */
  const [transInput, setTransInput]   = useState('');
  const [transOutput, setTransOutput] = useState('');
  const [fromLang, setFromLang]       = useState('en');
  const [toLang, setToLang]           = useState('ta');
  const [transLoading, setTransLoading] = useState(false);

  /* Learning */
  const [learnTopic, setLearnTopic] = useState('Machine Learning');
  const [lesson, setLesson]         = useState(DEFAULT_LESSONS['Machine Learning']);
  const [learnLoading, setLearnLoading] = useState(false);
  const [learnLevel, setLearnLevel] = useState('beginner');
  const [customTopic, setCustomTopic] = useState('');

  /* Summarizer */
  const [sumInput, setSumInput] = useState('');
  const [summary, setSummary]   = useState('');

  /* Web */
  const [webUrl, setWebUrl]     = useState('');
  const [webText, setWebText]   = useState('');
  const [webTitle, setWebTitle] = useState('');

  /* Canvas BG */
  useEffect(()=>{
    const c=document.getElementById('db-canvas'); if(!c)return;
    const ctx=c.getContext('2d');
    let W=c.width=window.innerWidth, H=c.height=window.innerHeight;
    const cols=['#6366f1','#06b6d4','#8b5cf6','#10b981','#ec4899'];
    const pts=Array.from({length:55},()=>({
      x:Math.random()*W,y:Math.random()*H,
      r:Math.random()*1.2+.2,
      dx:(Math.random()-.5)*.3,dy:(Math.random()-.5)*.3,
      c:cols[Math.floor(Math.random()*cols.length)],
      a:Math.random()*.2+.05
    }));
    let raf;
    const draw=()=>{
      ctx.clearRect(0,0,W,H);
      pts.forEach(p=>{
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=p.c;ctx.globalAlpha=p.a;ctx.fill();
        p.x+=p.dx;p.y+=p.dy;
        if(p.x<0||p.x>W)p.dx*=-1;if(p.y<0||p.y>H)p.dy*=-1;
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    const r=()=>{W=c.width=window.innerWidth;H=c.height=window.innerHeight;};
    window.addEventListener('resize',r);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',r);};
  },[]);

  /* Stop any speaking when tab changes */
  useEffect(()=>{
    window.speechSynthesis.cancel();
    setIsSpeaking(false); setIsPaused(false);
  },[tab]);

  /* ── Get best matching browser voice ── */
  const getBrowserVoice = useCallback((voiceOption) => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Try to find voice matching language and gender
    const langCode = voiceOption.lang.split('-')[0];
    const isFemale = voiceOption.gender === 'female';

    // Female name patterns
    const femalePatterns = /zira|victoria|samantha|karen|moira|fiona|aria|google.*female|microsoft.*zira|heather|allison|ava|susan|kathy|vicki/i;
    // Male name patterns
    const malePatterns = /david|mark|daniel|rishi|alex|george|oliver|fred|microsoft.*david|tom|jorge/i;

    // First try: exact lang match + gender
    let match = voices.find(v =>
      v.lang.startsWith(voiceOption.lang) &&
      (isFemale ? femalePatterns.test(v.name) : malePatterns.test(v.name))
    );

    // Second try: lang prefix match + gender
    if (!match) match = voices.find(v =>
      v.lang.startsWith(langCode) &&
      (isFemale ? femalePatterns.test(v.name) : malePatterns.test(v.name))
    );

    // Third try: any voice with matching lang
    if (!match) match = voices.find(v => v.lang.startsWith(voiceOption.lang));
    if (!match) match = voices.find(v => v.lang.startsWith(langCode));

    // Fallback: first available voice
    return match || voices[0] || null;
  }, []);

  /* ── SPEAK with full controls ── */
  const speak = useCallback((text, voiceOpt = null) => {
    if (!text?.trim()) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false); setIsPaused(false);

    const useVoice = voiceOpt || selectedVoice;
    const mKey = localStorage.getItem('murf_key');

    // If Murf key available use Murf
    if (mKey) {
      fetch('https://api.murf.ai/v1/speech/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-key': mKey },
        body: JSON.stringify({
          voiceId: 'en-US-natalie', style: 'Conversational',
          text: text.slice(0, 3000),
          rate: Math.round((speed - 1) * 50), pitch: 0,
          format: 'MP3', sampleRate: 48000,
          channelType: 'MONO', encodeAsBase64: false
        })
      }).then(r => r.json()).then(d => {
        if (d.audioFile) { setAudioUrl(d.audioFile); return; }
        browserSpeak(text, useVoice);
      }).catch(() => browserSpeak(text, useVoice));
      return;
    }
    browserSpeak(text, useVoice);
  }, [selectedVoice, speed]);

  const browserSpeak = useCallback((text, voiceOpt) => {
    // Wait for voices to load
    const doSpeak = () => {
      const utter = new SpeechSynthesisUtterance(text.slice(0, 3000));
      const bVoice = getBrowserVoice(voiceOpt);
      if (bVoice) utter.voice = bVoice;
      utter.lang   = voiceOpt.lang;
      utter.pitch  = voiceOpt.pitch;
      utter.rate   = speed * voiceOpt.rate;
      utter.volume = volume;
      utter.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
      utter.onend   = () => { setIsSpeaking(false); setIsPaused(false); };
      utter.onerror = () => { setIsSpeaking(false); setIsPaused(false); };
      utterRef.current = utter;
      window.speechSynthesis.speak(utter);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => { doSpeak(); };
    } else {
      doSpeak();
    }
  }, [getBrowserVoice, speed, volume]);

  const pauseSpeak = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resumeSpeak = () => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stopSpeak = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false); setIsPaused(false);
  };

  /* ── TRANSLATION via MyMemory API (free, no key needed) ── */
  const handleTranslate = async () => {
    if (!transInput.trim()) return toast.error('Enter text to translate');
    if (fromLang === toLang) return toast.error('Choose different languages');
    setTransLoading(true);
    setTransOutput('');
    try {
      const langPair = `${fromLang}|${toLang}`;
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(transInput.slice(0,500))}&langpair=${langPair}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.responseStatus === 200) {
        const translated = data.responseData.translatedText;
        setTransOutput(translated);
        toast.success('Translated!');
      } else {
        throw new Error('Translation failed');
      }
    } catch(e) {
      toast.error('Translation failed. Try shorter text.');
    } finally { setTransLoading(false); }
  };

  /* ── LEARNING ── */
  const handleLearn = useCallback(async (topic) => {
    const t = topic || customTopic || learnTopic;
    if (!t) return toast.error('Choose a topic');
    setLearnLoading(true);

    // Show default content immediately if available
    if (DEFAULT_LESSONS[t]) {
      setLesson(DEFAULT_LESSONS[t]);
      setLearnTopic(t);
      setLearnLoading(false);
      return;
    }

    // Otherwise call Gemini
    try {
      const { data } = await API.post('/gemini/chat', {
        messages: [{ role: 'user', text: `Teach me about ${t} at ${learnLevel} level` }],
        systemPrompt: `You are an expert teacher. Explain ${t} clearly using:
## Introduction, ## Key Concepts, ## How It Works, ## Fun Facts, ## Summary.
Use **bold** for key terms. Make it engaging and suitable for ${learnLevel} level learner.`
      });
      setLesson(data.text);
      setLearnTopic(t);
      toast.success('Lesson loaded!');
    } catch(e) {
      // Generate basic content even without backend
      setLesson(`## Introduction to ${t}
${t} is a fascinating subject worth exploring deeply.

## Key Points
- **Concept 1** — Start with the fundamentals
- **Concept 2** — Build on basic understanding
- **Concept 3** — Apply knowledge practically

## Getting Started
Begin by understanding the core principles, then practice regularly.

## Summary
${t} is best learned through consistent study and hands-on practice.

*Note: Connect your backend for detailed AI-powered lessons!*`);
      setLearnTopic(t);
    } finally { setLearnLoading(false); }
  }, [learnLevel, customTopic, learnTopic]);

  /* Load default lesson on mount */
  useEffect(() => {
    setLesson(DEFAULT_LESSONS['Machine Learning']);
  }, []);

  /* ── SUMMARIZER ── */
  const handleSum = async () => {
    if (!sumInput.trim()) return toast.error('Paste text first');
    setLoading(true);
    try {
      const { data } = await API.post('/gemini/chat', {
        messages: [{ role: 'user', text: `Summarize in 4-5 clear sentences:\n\n${sumInput.slice(0,8000)}` }],
        systemPrompt: 'Summarization expert. Plain English. No formatting. Suitable for text-to-speech.'
      });
      setSummary(data.text);
      speak(data.text.slice(0, 1000));
      toast.success('Summary ready!');
    } catch(e) {
      const s = sumInput.match(/[^.!?]+[.!?]+/g) || [];
      const sh = s.slice(0, 4).join(' ').trim() || sumInput.slice(0, 300) + '...';
      setSummary(sh); speak(sh); toast.success('Summary ready!');
    } finally { setLoading(false); }
  };

  /* ── WEB READER ── */
  const handleWeb = async () => {
    if (!webUrl.trim()) return toast.error('Enter a URL');
    let url = webUrl.trim();
    if (!url.startsWith('http')) url = 'https://' + url;
    setWebUrl(url); setLoading(true); setWebText(''); setWebTitle('');
    toast.loading('Fetching...', { id:'web' });
    try {
      const { data } = await API.post('/web/read', { url }, { timeout:15000 });
      if (!data.content || data.content.length < 50) {
        toast.error('No readable content', { id:'web' }); return;
      }
      setWebText(data.content); setWebTitle(data.title || url);
      toast.success(`Loaded!`, { id:'web' });
      speak(data.content.slice(0, 3000));
    } catch(e) {
      toast.error('Fetch failed — is backend running?', { id:'web' });
    } finally { setLoading(false); }
  };

  /* Voice hooks */
  const onSTTFinal = useCallback((t) => setSttText(p => p + (p?' ':'') + t), []);
  const { start:startSTT, stop:stopSTT, listening:listenSTT, interim:intSTT } = useVoiceRecognition(onSTTFinal);

  const onTransVoice = useCallback((t) => setTransInput(t), []);
  const { start:startTV, stop:stopTV, listening:listenTV } = useVoiceRecognition(onTransVoice);

  const onLearnVoice = useCallback((t) => setCustomTopic(t), []);
  const { start:startLV, stop:stopLV, listening:listenLV } = useVoiceRecognition(onLearnVoice);

  /* Logo click — speak about VoiceBridge */
  const handleLogoClick = () => {
    const msg = 'Welcome to VoiceBridge! I am your AI voice accessibility assistant. I can transcribe your speech to text, convert text to speech with multiple voice options, translate between languages, help you learn any topic, summarize documents, and read websites aloud. Click any feature in the sidebar to get started!';
    speak(msg);
    toast('🗣 VoiceBridge is speaking!', { icon:'🎙' });
  };

  const initials = user?.name ? user.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) : 'U';
  const accent = TAB_COLOR[tab] || '#6366f1';

  const tabs = [
    { id:'stt',       icon:'🎙', label:'Speech → Text' },
    { id:'tts',       icon:'🔊', label:'Text → Speech' },
    { id:'translate', icon:'🌍', label:'Translate'     },
    { id:'learn',     icon:'🎓', label:'AI Learning'   },
    { id:'sum',       icon:'🧠', label:'Summarizer'    },
    { id:'web',       icon:'🌐', label:'Web Reader'    },
  ];

  /* Style helpers */
  const card = {
    background:'rgba(255,255,255,0.03)',
    border:'1px solid rgba(255,255,255,0.07)',
    borderRadius:'20px', padding:'28px',
    boxShadow:'0 20px 50px rgba(0,0,0,0.3)'
  };

  const bigBtn = (c, dis) => ({
    width:'100%', padding:'14px', border:'none', borderRadius:'12px',
    background: dis ? 'rgba(255,255,255,0.05)' : c,
    color: dis ? '#475569' : 'white', fontSize:'14px', fontWeight:600,
    cursor: dis ? 'not-allowed' : 'pointer', transition:'all 0.2s',
    marginBottom:'14px', opacity: dis ? 0.5 : 1,
    boxShadow: dis ? 'none' : `0 0 20px ${c}60`,
    display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'
  });

  const inp = {
    width:'100%', background:'rgba(255,255,255,0.05)',
    border:'1px solid rgba(255,255,255,0.1)',
    borderRadius:'12px', padding:'13px 16px',
    color:'#f1f5f9', fontSize:'14px', outline:'none',
    marginBottom:'14px', boxSizing:'border-box', display:'block',
    fontFamily:'Inter,sans-serif', transition:'border-color 0.2s'
  };

  const oBtn = (c) => ({
    padding:'8px 16px', borderRadius:'10px',
    background:`${c}15`, border:`1px solid ${c}40`,
    color:c, fontSize:'13px', fontWeight:500,
    cursor:'pointer', transition:'all 0.2s', fontFamily:'Inter,sans-serif'
  });

  const chip = (c, active) => ({
    padding:'6px 14px', borderRadius:'20px',
    background: active ? `${c}20` : 'rgba(255,255,255,0.04)',
    border: active ? `1px solid ${c}50` : '1px solid rgba(255,255,255,0.08)',
    color: active ? c : '#64748b', fontSize:'12px', fontWeight:500,
    cursor:'pointer', transition:'all 0.2s', fontFamily:'Inter,sans-serif'
  });

  /* Play/Pause/Stop controls */
  const SpeechControls = ({ text, voiceOpt }) => (
    <div style={{display:'flex',gap:'8px',marginTop:'10px',flexWrap:'wrap'}}>
      {!isSpeaking && !isPaused && (
        <button onClick={()=>speak(text,voiceOpt||selectedVoice)}
          style={{...oBtn('#10b981'),display:'flex',alignItems:'center',gap:'6px'}}>
          ▶ Play
        </button>
      )}
      {isSpeaking && !isPaused && (
        <button onClick={pauseSpeak}
          style={{...oBtn('#f59e0b'),display:'flex',alignItems:'center',gap:'6px'}}>
          ⏸ Pause
        </button>
      )}
      {isPaused && (
        <button onClick={resumeSpeak}
          style={{...oBtn('#10b981'),display:'flex',alignItems:'center',gap:'6px'}}>
          ▶ Resume
        </button>
      )}
      {(isSpeaking || isPaused) && (
        <button onClick={stopSpeak}
          style={{...oBtn('#ef4444'),display:'flex',alignItems:'center',gap:'6px'}}>
          ⏹ Stop
        </button>
      )}
      {isSpeaking && (
        <div style={{
          display:'flex',alignItems:'center',gap:'6px',
          padding:'8px 14px',borderRadius:'10px',
          background:'rgba(16,185,129,0.1)',border:'1px solid rgba(16,185,129,0.3)',
          fontSize:'12px',color:'#10b981'
        }}>
          <span style={{
            width:'7px',height:'7px',borderRadius:'50%',background:'#10b981',
            display:'inline-block',animation:'pulse 1s infinite'
          }}/>
          Speaking...
        </div>
      )}
      {isPaused && (
        <div style={{
          padding:'8px 14px',borderRadius:'10px',
          background:'rgba(245,158,11,0.1)',border:'1px solid rgba(245,158,11,0.3)',
          fontSize:'12px',color:'#f59e0b'
        }}>⏸ Paused</div>
      )}
    </div>
  );

  return (
    <div style={{minHeight:'100vh',background:'#0a0a0f',color:'#f1f5f9',
      fontFamily:'Inter,sans-serif',position:'relative',overflow:'hidden'}}>
      <canvas id="db-canvas" style={{position:'fixed',top:0,left:0,
        width:'100%',height:'100%',pointerEvents:'none',zIndex:0,opacity:0.4}}/>

      {/* ══ NAVBAR ══ */}
      <nav style={{
        position:'sticky',top:0,zIndex:100,
        background:'rgba(10,10,15,0.92)',backdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(255,255,255,0.06)',
        height:'60px',padding:'0 24px',
        display:'flex',alignItems:'center',justifyContent:'space-between'
      }}>
        {/* Clickable logo */}
        <button onClick={handleLogoClick} style={{
          background:'none',border:'none',cursor:'pointer',
          display:'flex',alignItems:'center',gap:'10px',padding:0
        }} title="Click to hear about VoiceBridge">
          <div style={{
            width:'32px',height:'32px',borderRadius:'8px',
            background:'linear-gradient(135deg,#6366f1,#06b6d4)',
            display:'flex',alignItems:'center',justifyContent:'center',
            fontSize:'16px',boxShadow:'0 0 12px rgba(99,102,241,0.4)'
          }}>🗣</div>
          <span style={{
            fontFamily:'Inter,sans-serif',fontSize:'15px',fontWeight:700,
            background:'linear-gradient(135deg,#6366f1,#06b6d4)',
            WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',
            letterSpacing:'0.5px'
          }}>VoiceBridge</span>
        </button>

        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <div style={{
            padding:'4px 12px',borderRadius:'20px',fontSize:'11px',fontWeight:600,
            background:'rgba(99,102,241,0.1)',border:'1px solid rgba(99,102,241,0.25)',
            color:'#a5b4fc',display:'flex',alignItems:'center',gap:'5px'
          }}>
            <span style={{width:'5px',height:'5px',borderRadius:'50%',
              background:'#10b981',display:'inline-block'}}/>
            AI Active
          </div>

          <div style={{
            padding:'4px 12px',borderRadius:'20px',fontSize:'11px',fontWeight:600,
            background:murfKey?'rgba(16,185,129,0.1)':'rgba(245,158,11,0.08)',
            border:murfKey?'1px solid rgba(16,185,129,0.25)':'1px solid rgba(245,158,11,0.2)',
            color:murfKey?'#10b981':'#f59e0b'
          }}>{murfKey?'✓ Murf HD':'Browser TTS'}</div>

          <button onClick={()=>setShowKey(s=>!s)} style={{
            padding:'6px 12px',borderRadius:'10px',fontSize:'12px',fontWeight:500,
            background:'rgba(245,158,11,0.08)',border:'1px solid rgba(245,158,11,0.2)',
            color:'#fbbf24',cursor:'pointer'
          }}>🔑 Murf Key</button>

          <div style={{position:'relative'}}>
            <button onClick={()=>setProfileOpen(o=>!o)} style={{
              width:'36px',height:'36px',borderRadius:'50%',border:'none',
              background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
              color:'white',cursor:'pointer',fontSize:'12px',fontWeight:700,
              boxShadow:'0 0 14px rgba(99,102,241,0.4)'
            }}>{initials}</button>

            {profileOpen && (
              <div style={{
                position:'absolute',top:'46px',right:0,
                background:'rgba(17,17,24,0.98)',
                border:'1px solid rgba(255,255,255,0.1)',
                borderRadius:'16px',padding:'20px',minWidth:'200px',
                boxShadow:'0 20px 50px rgba(0,0,0,0.7)',
                backdropFilter:'blur(20px)',zIndex:200
              }}>
                <div style={{
                  width:'48px',height:'48px',borderRadius:'50%',
                  background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontSize:'16px',fontWeight:700,margin:'0 auto 12px',color:'white'
                }}>{initials}</div>
                <div style={{textAlign:'center',fontSize:'14px',fontWeight:600,marginBottom:'4px'}}>
                  {user?.name}
                </div>
                <div style={{textAlign:'center',fontSize:'12px',color:'#64748b',marginBottom:'16px'}}>
                  {user?.email}
                </div>
                <div style={{height:'1px',background:'rgba(255,255,255,0.07)',marginBottom:'12px'}}/>
                <button onClick={()=>{logout();setProfileOpen(false);}} style={{
                  width:'100%',padding:'9px',borderRadius:'10px',
                  background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',
                  color:'#fca5a5',fontSize:'13px',fontWeight:500,cursor:'pointer'
                }}>Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Murf key bar */}
      {showKey && (
        <div style={{
          background:'rgba(245,158,11,0.05)',
          borderBottom:'1px solid rgba(245,158,11,0.12)',
          padding:'10px 24px',display:'flex',alignItems:'center',gap:'10px',
          position:'relative',zIndex:99
        }}>
          <span style={{fontSize:'12px',color:'#f59e0b',fontWeight:600,whiteSpace:'nowrap'}}>
            🔑 Murf Key
          </span>
          <input type="password" placeholder="Paste from murf.ai → Dashboard → API"
            value={murfKey} onChange={e=>setMurfKey(e.target.value)}
            style={{flex:1,background:'rgba(0,0,0,0.3)',
              border:'1px solid rgba(245,158,11,0.25)',
              borderRadius:'8px',padding:'8px 14px',
              color:'white',fontSize:'13px',outline:'none'}}/>
          <button onClick={()=>{
            localStorage.setItem('murf_key',murfKey);
            toast.success('Saved!');setShowKey(false);
          }} style={{padding:'7px 16px',background:'rgba(245,158,11,0.15)',
            border:'1px solid rgba(245,158,11,0.3)',
            borderRadius:'8px',color:'#fbbf24',fontWeight:600,cursor:'pointer',fontSize:'12px'}}>
            Save
          </button>
          <a href="https://murf.ai" target="_blank" rel="noreferrer"
            style={{color:'#06b6d4',fontSize:'12px',whiteSpace:'nowrap'}}>Get free →</a>
        </div>
      )}

      {/* ══ LAYOUT ══ */}
      <div style={{
        display:'flex',
        height:`calc(100vh - ${showKey?'98px':'60px'})`,
        position:'relative',zIndex:1
      }}>

        {/* SIDEBAR */}
        <div style={{
          width:'185px',flexShrink:0,
          borderRight:'1px solid rgba(255,255,255,0.06)',
          background:'rgba(10,10,15,0.75)',backdropFilter:'blur(12px)',
          padding:'16px 8px',display:'flex',flexDirection:'column',
          gap:'3px',overflowY:'auto'
        }}>
          <div style={{fontSize:'10px',fontWeight:600,color:'#334155',
            letterSpacing:'2px',textTransform:'uppercase',
            padding:'0 8px',marginBottom:'8px'}}>FEATURES</div>

          {tabs.map(t=>(
            <button key={t.id} onClick={()=>{setTab(t.id);setAudioUrl('');stopSpeak();}}
              style={{
                width:'100%',padding:'10px 12px',borderRadius:'10px',
                border:tab===t.id?`1px solid ${TAB_COLOR[t.id]}40`:'1px solid transparent',
                display:'flex',alignItems:'center',gap:'10px',
                fontSize:'13px',fontWeight:tab===t.id?600:400,
                cursor:'pointer',textAlign:'left',transition:'all 0.2s',
                background:tab===t.id?`${TAB_COLOR[t.id]}15`:'transparent',
                color:tab===t.id?TAB_COLOR[t.id]:'#64748b',
              }}>
              <span style={{fontSize:'16px',width:'22px',textAlign:'center'}}>{t.icon}</span>
              {t.label}
            </button>
          ))}

          {/* Settings */}
          <div style={{marginTop:'auto',paddingTop:'14px',
            borderTop:'1px solid rgba(255,255,255,0.06)'}}>
            <div style={{fontSize:'10px',fontWeight:600,color:'#334155',
              letterSpacing:'2px',textTransform:'uppercase',
              marginBottom:'12px',padding:'0 4px'}}>SETTINGS</div>
            <div style={{padding:'0 4px'}}>
              <div style={{display:'flex',justifyContent:'space-between',
                fontSize:'11px',color:'#475569',marginBottom:'6px'}}>
                <span>Speed</span>
                <span style={{color:'#6366f1',fontWeight:600}}>{speed.toFixed(1)}×</span>
              </div>
              <input type="range" min="0.5" max="2" step="0.1" value={speed}
                onChange={e=>{
                  const v=+e.target.value;
                  setSpeed(v);
                  // If currently speaking, restart with new speed
                  if(isSpeaking){
                    window.speechSynthesis.cancel();
                    setIsSpeaking(false);setIsPaused(false);
                  }
                }}
                style={{width:'100%',marginBottom:'12px'}}/>
              <div style={{display:'flex',justifyContent:'space-between',
                fontSize:'11px',color:'#475569',marginBottom:'6px'}}>
                <span>Volume</span>
                <span style={{color:'#6366f1',fontWeight:600}}>{volume.toFixed(1)}</span>
              </div>
              <input type="range" min="0" max="1" step="0.1" value={volume}
                onChange={e=>{
                  setVolume(+e.target.value);
                  if(isSpeaking){
                    window.speechSynthesis.cancel();
                    setIsSpeaking(false);setIsPaused(false);
                  }
                }}
                style={{width:'100%'}}/>
            </div>
          </div>
        </div>

        {/* ══ CONTENT ══ */}
        <div style={{flex:1,overflowY:'auto',padding:'24px',
          display:'flex',flexDirection:'column'}}>

          <div style={{marginBottom:'18px',flexShrink:0}}>
            <h2 style={{fontSize:'16px',fontWeight:700,margin:0,color:accent}}>
              {tabs.find(t=>t.id===tab)?.icon}{' '}
              {tabs.find(t=>t.id===tab)?.label}
            </h2>
            <p style={{margin:'3px 0 0',fontSize:'12px',color:'#475569'}}>
              Welcome, <span style={{color:accent,fontWeight:600}}>{user?.name}</span>
            </p>
          </div>

          {/* ══ SPEECH → TEXT ══ */}
          {tab==='stt' && (
            <div style={card}>
              <p style={{fontSize:'13px',color:'#64748b',marginBottom:'20px',lineHeight:1.6}}>
                Click the microphone and speak. Your words will appear below in real time. Use the buttons to copy, read back, or translate your text.
              </p>

              <button onClick={listenSTT ? stopSTT : startSTT} style={{
                width:'100%',padding:'16px',border:'none',borderRadius:'12px',
                background: listenSTT
                  ?'#ef4444'
                  :'linear-gradient(135deg,#06b6d4,#6366f1)',
                color:'white',fontSize:'15px',fontWeight:600,
                cursor:'pointer',marginBottom:'14px',
                boxShadow: listenSTT
                  ?'0 0 30px rgba(239,68,68,0.5)'
                  :'0 0 20px rgba(6,182,212,0.4)',
                display:'flex',alignItems:'center',justifyContent:'center',gap:'10px',
                transition:'all 0.2s'
              }}>
                <span style={{fontSize:'20px'}}>{listenSTT?'⏹':'🎙'}</span>
                {listenSTT ? 'Stop Recording' : 'Start Recording'}
              </button>

              {listenSTT && (
                <div style={{
                  textAlign:'center',color:'#ef4444',fontSize:'13px',
                  marginBottom:'12px',display:'flex',alignItems:'center',
                  justifyContent:'center',gap:'6px'
                }}>
                  <span style={{width:'8px',height:'8px',borderRadius:'50%',
                    background:'#ef4444',display:'inline-block',
                    animation:'pulse 1s infinite'}}/>
                  Listening in real time...
                </div>
              )}

              <div style={{
                background:(intSTT||sttText)?'rgba(6,182,212,0.06)':'rgba(255,255,255,0.02)',
                border:`1px ${(intSTT||sttText)?'solid':'dashed'} rgba(6,182,212,${(intSTT||sttText)?'0.3':'0.15'})`,
                borderRadius:'12px',padding:'16px',minHeight:'160px',
                fontSize:'15px',color:sttText?'#f1f5f9':'#475569',
                lineHeight:1.75,marginBottom:'14px',transition:'all 0.3s'
              }}>
                {intSTT
                  ? <span style={{color:'#94a3b8',fontStyle:'italic'}}>{intSTT}</span>
                  : sttText || 'Your transcribed speech will appear here...'}
              </div>

              {sttText && (
                <>
                  <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'10px'}}>
                    <button style={oBtn('#06b6d4')}
                      onClick={()=>{navigator.clipboard.writeText(sttText);toast.success('Copied!');}}>
                      📋 Copy
                    </button>
                    <button style={oBtn('#8b5cf6')}
                      onClick={()=>speak(sttText)}>
                      🔊 Read Aloud
                    </button>
                    <button style={oBtn('#ec4899')}
                      onClick={()=>{setTransInput(sttText);setTab('translate');}}>
                      🌍 Translate
                    </button>
                    <button style={oBtn('#f59e0b')}
                      onClick={()=>{setSumInput(sttText);setTab('sum');}}>
                      🧠 Summarize
                    </button>
                    <button style={oBtn('#ef4444')}
                      onClick={()=>setSttText('')}>
                      🗑 Clear
                    </button>
                  </div>
                  <SpeechControls text={sttText}/>
                </>
              )}
            </div>
          )}

          {/* ══ TEXT → SPEECH ══ */}
          {tab==='tts' && (
            <div style={card}>
              {/* Voice picker */}
              <div style={{marginBottom:'20px'}}>
                <div style={{fontSize:'12px',fontWeight:600,color:'#64748b',
                  letterSpacing:'1px',textTransform:'uppercase',marginBottom:'12px'}}>
                  🎙 Choose Voice — Each has a genuinely different tone
                </div>
                <div style={{display:'grid',
                  gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))',gap:'8px'}}>
                  {VOICE_OPTIONS.map((v,i)=>(
                    <div key={i} onClick={()=>{setSelectedVoice(v);stopSpeak();}}
                      style={{
                        padding:'12px',borderRadius:'12px',cursor:'pointer',
                        background:selectedVoice.id===v.id
                          ?'rgba(139,92,246,0.15)':'rgba(255,255,255,0.03)',
                        border:selectedVoice.id===v.id
                          ?'1px solid rgba(139,92,246,0.5)':'1px solid rgba(255,255,255,0.07)',
                        transition:'all 0.2s'
                      }}>
                      <div style={{
                        display:'flex',alignItems:'center',gap:'6px',
                        fontSize:'14px',fontWeight:600,
                        color:selectedVoice.id===v.id?'#c4b5fd':'#f1f5f9',
                        marginBottom:'4px'
                      }}>
                        <span>{v.gender==='female'?'👩':'👨'}</span>
                        {v.name}
                      </div>
                      <div style={{fontSize:'11px',color:'#8b5cf6',marginBottom:'2px',fontWeight:500}}>
                        {v.tone}
                      </div>
                      <div style={{fontSize:'11px',color:'#475569'}}>{v.desc}</div>
                      <div style={{
                        marginTop:'6px',display:'flex',gap:'4px',flexWrap:'wrap'
                      }}>
                        <span style={{
                          padding:'2px 6px',borderRadius:'4px',fontSize:'10px',
                          background:'rgba(99,102,241,0.1)',color:'#a5b4fc'
                        }}>{v.lang}</span>
                        <span style={{
                          padding:'2px 6px',borderRadius:'4px',fontSize:'10px',
                          background:`rgba(${v.pitch>1?'236,72,153':'99,102,241'},0.1)`,
                          color:v.pitch>1?'#f9a8d4':'#a5b4fc'
                        }}>pitch {v.pitch}</span>
                        <span style={{
                          padding:'2px 6px',borderRadius:'4px',fontSize:'10px',
                          background:`rgba(${v.rate>1?'16,185,129':'245,158,11'},0.1)`,
                          color:v.rate>1?'#6ee7b7':'#fcd34d'
                        }}>rate {v.rate}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Active voice info */}
                <div style={{
                  marginTop:'10px',padding:'10px 14px',borderRadius:'10px',
                  background:'rgba(139,92,246,0.08)',border:'1px solid rgba(139,92,246,0.2)',
                  fontSize:'13px',color:'#c4b5fd',display:'flex',
                  alignItems:'center',gap:'8px',flexWrap:'wrap'
                }}>
                  <span>{selectedVoice.gender==='female'?'👩':'👨'}</span>
                  <strong>{selectedVoice.name}</strong> ·
                  <span style={{color:'#8b5cf6'}}>{selectedVoice.tone}</span> ·
                  <span style={{color:'#64748b',fontSize:'12px'}}>{selectedVoice.lang}</span>
                  <span style={{marginLeft:'auto',fontSize:'11px',color:'#475569'}}>
                    Pitch: {selectedVoice.pitch} · Rate multiplier: {selectedVoice.rate}
                  </span>
                </div>
              </div>

              <textarea
                placeholder="Type or paste text here to hear it spoken in the selected voice..."
                value={ttsText} onChange={e=>setTtsText(e.target.value)}
                style={{
                  width:'100%',background:'rgba(255,255,255,0.04)',
                  border:'1px solid rgba(139,92,246,0.2)',
                  borderRadius:'12px',padding:'16px',
                  color:'#f1f5f9',fontSize:'14px',lineHeight:1.7,
                  resize:'vertical',outline:'none',
                  marginBottom:'14px',boxSizing:'border-box',
                  fontFamily:'Inter,sans-serif',minHeight:'140px'
                }}/>

              {/* Speed info */}
              <div style={{
                padding:'8px 14px',borderRadius:'8px',marginBottom:'12px',
                background:'rgba(99,102,241,0.06)',border:'1px solid rgba(99,102,241,0.15)',
                fontSize:'12px',color:'#a5b4fc',display:'flex',gap:'16px'
              }}>
                <span>⚡ Speed: <strong>{speed.toFixed(1)}×</strong></span>
                <span>🔈 Volume: <strong>{volume.toFixed(1)}</strong></span>
                <span style={{color:'#64748b'}}>← Adjust in sidebar settings</span>
              </div>

              <button onClick={()=>{stopSpeak();speak(ttsText);}}
                disabled={!ttsText}
                style={bigBtn('linear-gradient(135deg,#8b5cf6,#6366f1)',!ttsText)}>
                <span style={{fontSize:'18px'}}>🔊</span>
                Speak with {selectedVoice.name}
              </button>

              {/* Play/Pause controls */}
              <SpeechControls text={ttsText}/>

              {audioUrl && (
                <audio src={audioUrl} controls style={{
                  width:'100%',marginTop:'12px',borderRadius:'10px',
                  filter:'hue-rotate(230deg) saturate(1.3)'
                }}/>
              )}
            </div>
          )}

          {/* ══ TRANSLATION ══ */}
          {tab==='translate' && (
            <div style={card}>
              <p style={{fontSize:'13px',color:'#64748b',marginBottom:'20px',lineHeight:1.6}}>
                Translate text between any languages. Speak your text or type it, then choose source and target languages.
              </p>

              {/* Language selectors */}
              <div style={{
                display:'grid',gridTemplateColumns:'1fr auto 1fr',
                gap:'12px',alignItems:'center',marginBottom:'16px'
              }}>
                <div>
                  <div style={{fontSize:'11px',color:'#64748b',marginBottom:'6px',
                    textTransform:'uppercase',letterSpacing:'1px',fontWeight:600}}>
                    From
                  </div>
                  <select value={fromLang} onChange={e=>setFromLang(e.target.value)}
                    style={{
                      width:'100%',background:'rgba(255,255,255,0.05)',
                      border:'1px solid rgba(236,72,153,0.3)',
                      borderRadius:'10px',padding:'10px 12px',
                      color:'#f1f5f9',fontSize:'14px',outline:'none',
                      fontFamily:'Inter,sans-serif',cursor:'pointer'
                    }}>
                    {LANGUAGES.map(l=>(
                      <option key={l.code} value={l.code}
                        style={{background:'#1a1a24'}}>
                        {l.flag} {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button onClick={()=>{
                  const t=fromLang; setFromLang(toLang); setToLang(t);
                  setTransInput(transOutput); setTransOutput('');
                }} style={{
                  width:'40px',height:'40px',borderRadius:'50%',border:'none',
                  background:'rgba(236,72,153,0.15)',border:'1px solid rgba(236,72,153,0.3)',
                  color:'#f472b6',cursor:'pointer',fontSize:'18px',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  transition:'all 0.2s',flexShrink:0
                }} title="Swap languages">⇄</button>

                <div>
                  <div style={{fontSize:'11px',color:'#64748b',marginBottom:'6px',
                    textTransform:'uppercase',letterSpacing:'1px',fontWeight:600}}>
                    To
                  </div>
                  <select value={toLang} onChange={e=>setToLang(e.target.value)}
                    style={{
                      width:'100%',background:'rgba(255,255,255,0.05)',
                      border:'1px solid rgba(236,72,153,0.3)',
                      borderRadius:'10px',padding:'10px 12px',
                      color:'#f1f5f9',fontSize:'14px',outline:'none',
                      fontFamily:'Inter,sans-serif',cursor:'pointer'
                    }}>
                    {LANGUAGES.map(l=>(
                      <option key={l.code} value={l.code}
                        style={{background:'#1a1a24'}}>
                        {l.flag} {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Input */}
              <div style={{position:'relative',marginBottom:'14px'}}>
                <textarea
                  placeholder="Type or paste text to translate... (or use mic)"
                  value={transInput} onChange={e=>setTransInput(e.target.value)}
                  style={{
                    width:'100%',background:'rgba(255,255,255,0.04)',
                    border:'1px solid rgba(236,72,153,0.2)',
                    borderRadius:'12px',padding:'14px 50px 14px 14px',
                    color:'#f1f5f9',fontSize:'14px',lineHeight:1.7,
                    resize:'vertical',outline:'none',
                    boxSizing:'border-box',fontFamily:'Inter,sans-serif',
                    minHeight:'110px'
                  }}/>
                <button onClick={listenTV?stopTV:startTV} style={{
                  position:'absolute',top:'10px',right:'10px',
                  width:'34px',height:'34px',borderRadius:'8px',border:'none',
                  background:listenTV?'#ef4444':'rgba(236,72,153,0.15)',
                  border:listenTV?'none':'1px solid rgba(236,72,153,0.3)',
                  color:'white',cursor:'pointer',fontSize:'16px',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  boxShadow:listenTV?'0 0 15px rgba(239,68,68,0.5)':'none',
                  transition:'all 0.2s'
                }}>{listenTV?'⏹':'🎙'}</button>
              </div>

              <button onClick={handleTranslate}
                disabled={!transInput||transLoading||fromLang===toLang}
                style={bigBtn('linear-gradient(135deg,#ec4899,#8b5cf6)',
                  !transInput||transLoading||fromLang===toLang)}>
                <span style={{fontSize:'18px'}}>🌍</span>
                {transLoading ? 'Translating...' : `Translate to ${LANGUAGES.find(l=>l.code===toLang)?.name}`}
              </button>

              {/* Output */}
              {transOutput && (
                <>
                  <div style={{
                    background:'rgba(236,72,153,0.06)',
                    border:'1px solid rgba(236,72,153,0.2)',
                    borderRadius:'12px',padding:'16px',
                    marginBottom:'12px'
                  }}>
                    <div style={{fontSize:'11px',color:'#f472b6',fontWeight:600,
                      letterSpacing:'2px',textTransform:'uppercase',marginBottom:'10px'}}>
                      {LANGUAGES.find(l=>l.code===toLang)?.flag}{' '}
                      TRANSLATION ({LANGUAGES.find(l=>l.code===toLang)?.name})
                    </div>
                    <div style={{fontSize:'15px',color:'#f1f5f9',lineHeight:1.75}}>
                      {transOutput}
                    </div>
                  </div>
                  <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'10px'}}>
                    <button style={oBtn('#ec4899')}
                      onClick={()=>{navigator.clipboard.writeText(transOutput);toast.success('Copied!');}}>
                      📋 Copy
                    </button>
                    <button style={oBtn('#8b5cf6')}
                      onClick={()=>speak(transOutput)}>
                      🔊 Read Aloud
                    </button>
                    <button style={oBtn('#06b6d4')}
                      onClick={()=>{setTransInput(transOutput);setTransOutput('');setFromLang(toLang);setToLang('en');}}>
                      ↩ Translate Back
                    </button>
                    <button style={oBtn('#ef4444')}
                      onClick={()=>{setTransOutput('');setTransInput('');}}>
                      🗑 Clear
                    </button>
                  </div>
                  <SpeechControls text={transOutput}/>
                </>
              )}
            </div>
          )}

          {/* ══ AI LEARNING ══ */}
          {tab==='learn' && (
            <div style={card}>
              {/* Level */}
              <div style={{marginBottom:'16px'}}>
                <div style={{fontSize:'12px',fontWeight:600,color:'#64748b',
                  letterSpacing:'1px',textTransform:'uppercase',marginBottom:'10px'}}>
                  Learning Level
                </div>
                <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
                  {[
                    {v:'beginner',l:'🌱 Beginner'},
                    {v:'intermediate',l:'⚡ Intermediate'},
                    {v:'advanced',l:'🚀 Advanced'},
                    {v:'expert',l:'🎓 Expert'},
                  ].map(lv=>(
                    <button key={lv.v} onClick={()=>setLearnLevel(lv.v)}
                      style={chip('#10b981',learnLevel===lv.v)}>
                      {lv.l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic buttons */}
              <div style={{marginBottom:'14px'}}>
                <div style={{fontSize:'12px',fontWeight:600,color:'#64748b',
                  letterSpacing:'1px',textTransform:'uppercase',marginBottom:'10px'}}>
                  Quick Topics — Click to Load Instantly
                </div>
                <div style={{display:'flex',gap:'7px',flexWrap:'wrap'}}>
                  {Object.keys(DEFAULT_LESSONS).concat(['Space Exploration','DNA & Genetics','Climate Change','Blockchain']).map((t,i)=>(
                    <button key={i} onClick={()=>handleLearn(t)}
                      style={chip('#10b981',learnTopic===t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom topic */}
              <div style={{display:'flex',gap:'8px',marginBottom:'14px'}}>
                <input type="text"
                  placeholder="Or type any topic..."
                  value={customTopic} onChange={e=>setCustomTopic(e.target.value)}
                  onKeyDown={e=>e.key==='Enter'&&handleLearn(customTopic)}
                  style={{...inp,marginBottom:0,flex:1}}/>
                <button onClick={listenLV?stopLV:startLV} style={{
                  width:'44px',height:'44px',borderRadius:'12px',border:'none',
                  background:listenLV?'#ef4444':'rgba(16,185,129,0.15)',
                  border:listenLV?'none':'1px solid rgba(16,185,129,0.3)',
                  color:'white',cursor:'pointer',fontSize:'16px',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  flexShrink:0,transition:'all 0.2s',
                  boxShadow:listenLV?'0 0 15px rgba(239,68,68,0.5)':'none'
                }}>{listenLV?'⏹':'🎙'}</button>
                <button onClick={()=>handleLearn(customTopic)}
                  disabled={!customTopic||learnLoading}
                  style={{
                    padding:'10px 20px',borderRadius:'12px',border:'none',
                    background:(!customTopic||learnLoading)?'rgba(255,255,255,0.05)':'linear-gradient(135deg,#10b981,#06b6d4)',
                    color:(!customTopic||learnLoading)?'#475569':'white',
                    cursor:(!customTopic||learnLoading)?'not-allowed':'pointer',
                    fontSize:'13px',fontWeight:600,flexShrink:0,
                    transition:'all 0.2s'
                  }}>
                  {learnLoading?'Loading...':'Learn →'}
                </button>
              </div>

              {/* Lesson content */}
              {lesson && (
                <>
                  <div style={{
                    background:'linear-gradient(135deg,rgba(16,185,129,0.06),rgba(6,182,212,0.04))',
                    border:'1px solid rgba(16,185,129,0.2)',
                    borderRadius:'16px',padding:'24px',marginBottom:'14px'
                  }}>
                    <div style={{
                      display:'flex',alignItems:'center',justifyContent:'space-between',
                      marginBottom:'16px',flexWrap:'wrap',gap:'8px'
                    }}>
                      <div style={{fontSize:'11px',fontWeight:600,color:'#34d399',
                        letterSpacing:'2px',textTransform:'uppercase'}}>
                        📚 {learnTopic.toUpperCase()}
                      </div>
                      <div style={{padding:'3px 10px',borderRadius:'20px',fontSize:'11px',
                        background:'rgba(16,185,129,0.1)',border:'1px solid rgba(16,185,129,0.2)',
                        color:'#10b981'}}>
                        {learnLevel}
                      </div>
                    </div>
                    <MD text={lesson}/>
                  </div>

                  <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'10px'}}>
                    <button style={oBtn('#10b981')}
                      onClick={()=>{navigator.clipboard.writeText(lesson.replace(/[#*`]/g,''));toast.success('Copied!');}}>
                      📋 Copy
                    </button>
                    <button style={oBtn('#06b6d4')}
                      onClick={()=>speak(lesson.replace(/[#*`]/g,'').slice(0,2000))}>
                      🔊 Read Lesson
                    </button>
                    <button style={oBtn('#ef4444')}
                      onClick={()=>{setLesson('');setLearnTopic('');setCustomTopic('');}}>
                      🗑 Clear
                    </button>
                  </div>
                  <SpeechControls text={lesson.replace(/[#*`]/g,'')}/>
                </>
              )}
            </div>
          )}

          {/* ══ SUMMARIZER ══ */}
          {tab==='sum' && (
            <div style={card}>
              <p style={{fontSize:'13px',color:'#64748b',marginBottom:'16px',lineHeight:1.6}}>
                Paste any article, document, or long text. AI will summarize it in 4-5 clear sentences and read it aloud.
              </p>
              <textarea
                placeholder="Paste your text here..."
                value={sumInput} onChange={e=>setSumInput(e.target.value)}
                style={{
                  width:'100%',background:'rgba(255,255,255,0.04)',
                  border:'1px solid rgba(245,158,11,0.2)',
                  borderRadius:'12px',padding:'16px',
                  color:'#f1f5f9',fontSize:'14px',lineHeight:1.7,
                  resize:'vertical',outline:'none',
                  marginBottom:'14px',boxSizing:'border-box',
                  fontFamily:'Inter,sans-serif',minHeight:'160px'
                }}/>
              <button onClick={handleSum}
                disabled={!sumInput||loading}
                style={bigBtn('linear-gradient(135deg,#f59e0b,#ef4444)',!sumInput||loading)}>
                <span style={{fontSize:'18px'}}>🧠</span>
                {loading?'Summarizing...':'Summarize with AI'}
              </button>

              {summary && (
                <>
                  <div style={{
                    background:'rgba(245,158,11,0.06)',
                    border:'1px solid rgba(245,158,11,0.2)',
                    borderRadius:'14px',padding:'20px',
                    fontSize:'14px',color:'#f1f5f9',
                    lineHeight:1.75,marginBottom:'12px'
                  }}>
                    <div style={{fontSize:'11px',fontWeight:600,color:'#fcd34d',
                      letterSpacing:'2px',textTransform:'uppercase',marginBottom:'10px'}}>
                      📋 AI SUMMARY
                    </div>
                    {summary}
                  </div>
                  <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'10px'}}>
                    <button style={oBtn('#f59e0b')}
                      onClick={()=>{navigator.clipboard.writeText(summary);toast.success('Copied!');}}>
                      📋 Copy
                    </button>
                    <button style={oBtn('#8b5cf6')}
                      onClick={()=>speak(summary)}>
                      🔊 Read
                    </button>
                    <button style={oBtn('#ec4899')}
                      onClick={()=>{setTransInput(summary);setTab('translate');}}>
                      🌍 Translate
                    </button>
                    <button style={oBtn('#ef4444')}
                      onClick={()=>{setSummary('');setSumInput('');}}>
                      🗑 Clear
                    </button>
                  </div>
                  <SpeechControls text={summary}/>
                </>
              )}
            </div>
          )}

          {/* ══ WEB READER ══ */}
          {tab==='web' && (
            <div style={card}>
              <p style={{fontSize:'13px',color:'#64748b',marginBottom:'16px',lineHeight:1.6}}>
                Enter any website URL to extract and read its content aloud.
              </p>
              <div style={{position:'relative',marginBottom:'10px'}}>
                <span style={{position:'absolute',left:'14px',top:'50%',
                  transform:'translateY(-50%)',fontSize:'16px'}}>🌐</span>
                <input type="url" placeholder="https://example.com"
                  value={webUrl}
                  onChange={e=>{setWebUrl(e.target.value);setWebText('');setWebTitle('');}}
                  onKeyDown={e=>e.key==='Enter'&&handleWeb()}
                  style={{...inp,paddingLeft:'42px',marginBottom:0,
                    border:'1px solid rgba(59,130,246,0.25)'}}/>
              </div>

              <div style={{display:'flex',gap:'6px',flexWrap:'wrap',marginBottom:'14px'}}>
                <span style={{fontSize:'11px',color:'#475569',alignSelf:'center'}}>Try:</span>
                {[
                  ['Wikipedia AI','https://en.wikipedia.org/wiki/Artificial_intelligence'],
                  ['BBC News','https://www.bbc.com/news'],
                  ['TechCrunch','https://techcrunch.com'],
                ].map(([label,url],i)=>(
                  <button key={i} onClick={()=>setWebUrl(url)}
                    style={{padding:'4px 12px',borderRadius:'20px',
                      background:'rgba(59,130,246,0.1)',
                      border:'1px solid rgba(59,130,246,0.2)',
                      color:'#93c5fd',fontSize:'11px',cursor:'pointer',
                      fontFamily:'Inter,sans-serif'}}>
                    {label}
                  </button>
                ))}
              </div>

              <button onClick={handleWeb}
                disabled={loading||!webUrl}
                style={bigBtn('linear-gradient(135deg,#3b82f6,#06b6d4)',loading||!webUrl)}>
                <span style={{fontSize:'18px'}}>🌐</span>
                {loading?'Fetching...':'Fetch & Read Aloud'}
              </button>

              {webTitle && (
                <div style={{padding:'10px 14px',marginBottom:'12px',
                  background:'rgba(59,130,246,0.08)',border:'1px solid rgba(59,130,246,0.2)',
                  borderRadius:'10px',fontSize:'13px',color:'#93c5fd',
                  display:'flex',alignItems:'center',gap:'8px'}}>
                  🌐 <strong>{webTitle}</strong>
                  <span style={{marginLeft:'auto',fontSize:'11px',color:'#475569'}}>
                    {webText.length} chars
                  </span>
                </div>
              )}

              {webText && (
                <>
                  <div style={{padding:'16px',
                    background:'rgba(255,255,255,0.02)',
                    border:'1px solid rgba(59,130,246,0.12)',
                    borderRadius:'12px',fontSize:'13px',
                    color:'#64748b',lineHeight:1.7,
                    maxHeight:'180px',overflowY:'auto',marginBottom:'12px'}}>
                    <div style={{fontSize:'10px',color:'#60a5fa',letterSpacing:'2px',
                      textTransform:'uppercase',marginBottom:'8px',fontWeight:600}}>CONTENT</div>
                    {webText.slice(0,600)}
                    {webText.length>600&&
                      <span style={{color:'#334155'}}> ...({webText.length-600} more)</span>}
                  </div>
                  <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'10px'}}>
                    <button style={oBtn('#3b82f6')}
                      onClick={()=>{navigator.clipboard.writeText(webText);toast.success('Copied!');}}>
                      📋 Copy
                    </button>
                    <button style={oBtn('#8b5cf6')}
                      onClick={()=>speak(webText.slice(0,2000))}>
                      🔊 Read Aloud
                    </button>
                    <button style={oBtn('#f59e0b')}
                      onClick={()=>{setSumInput(webText);setTab('sum');}}>
                      🧠 Summarize
                    </button>
                    <button style={oBtn('#ec4899')}
                      onClick={()=>{setTransInput(webText.slice(0,500));setTab('translate');}}>
                      🌍 Translate
                    </button>
                  </div>
                  <SpeechControls text={webText}/>

                  {audioUrl && (
                    <audio src={audioUrl} controls style={{
                      width:'100%',marginTop:'12px',borderRadius:'10px',
                      filter:'hue-rotate(230deg) saturate(1.3)'
                    }}/>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}
        input[type=range]{
          -webkit-appearance:none;height:3px;
          background:linear-gradient(90deg,#6366f1,#8b5cf6);
          border-radius:4px;outline:none;cursor:pointer;width:100%;
        }
        input[type=range]::-webkit-slider-thumb{
          -webkit-appearance:none;width:14px;height:14px;
          border-radius:50%;background:white;
          box-shadow:0 0 6px rgba(99,102,241,0.6);cursor:pointer;
        }
        select option{background:#111118;color:#f1f5f9;}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:#6366f1;border-radius:4px}
        input::placeholder,textarea::placeholder{color:#334155}
      `}</style>
    </div>
  );
}