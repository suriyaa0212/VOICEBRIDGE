import { useState, useRef, useCallback } from 'react';

export const useVoiceRecognition = (onFinal) => {
  const [listening, setListening] = useState(false);
  const [interim, setInterim]     = useState('');
  const recRef = useRef(null);

  const start = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Use Chrome for voice recognition'); return; }
    const r = new SR();
    r.lang = 'en-US';
    r.interimResults = true;
    r.onstart  = () => setListening(true);
    r.onend    = () => { setListening(false); setInterim(''); };
    r.onresult = e => {
      const t = Array.from(e.results).map(x => x[0].transcript).join('');
      setInterim(t);
      if (e.results[e.results.length - 1].isFinal) {
        onFinal?.(t);
        setInterim('');
      }
    };
    recRef.current = r;
    r.start();
  }, [onFinal]);

  const stop = () => recRef.current?.stop();
  return { start, stop, listening, interim };
};