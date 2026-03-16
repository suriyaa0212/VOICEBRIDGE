import { useRef, useEffect } from 'react';

export default function MurfPlayer({ audioUrl }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && audioUrl) {
      ref.current.load();
      ref.current.play().catch(() => {});
    }
  }, [audioUrl]);

  if (!audioUrl) return null;

  return (
    <audio
      ref={ref}
      src={audioUrl}
      controls
      style={{ width: '100%', marginTop: '12px', borderRadius: '12px' }}
      aria-label="VoiceBridge audio output"
    />
  );
}