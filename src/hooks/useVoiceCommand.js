// frontend/src/hooks/useVoiceCommand.js
import { useState, useRef, useCallback } from 'react';

export const useVoiceCommand = (onResult) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recogRef = useRef(null);

  const start = useCallback(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { alert('Speech recognition not supported'); return; }
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(t);
      if (e.results[e.results.length-1].isFinal && onResult) onResult(t.toLowerCase());
    };
    recogRef.current = rec;
    rec.start();
  }, [onResult]);

  const stop = () => { recogRef.current?.stop(); setListening(false); };

  return { start, stop, listening, transcript };
};