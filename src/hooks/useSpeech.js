// frontend/src/hooks/useSpeech.js
import { useState, useCallback, useRef } from 'react';

export const useSpeech = () => {
  const [speaking, setSpeaking] = useState(false);
  const utterRef = useRef(null);

  const speak = useCallback((text, options = {}) => {
    if (!window.speechSynthesis) return;
    stop();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = options.rate || 0.9;
    utter.pitch = options.pitch || 1;
    utter.volume = options.volume || 1;
    utter.lang = options.lang || 'en-US';
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    utterRef.current = utter;
    window.speechSynthesis.speak(utter);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const pause = () => window.speechSynthesis.pause();
  const resume = () => window.speechSynthesis.resume();

  return { speak, stop, pause, resume, speaking };
};