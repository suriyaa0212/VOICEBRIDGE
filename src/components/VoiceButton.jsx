// frontend/src/components/VoiceButton.jsx
import { useVoiceCommand } from '../hooks/useVoiceCommand';
import { useSpeech } from '../hooks/useSpeech';
import API from '../api/axios';

export default function VoiceButton() {
  const { speak } = useSpeech();

  const handleCommand = async (cmd) => {
    try {
      const { data } = await API.post('/voice/command', { command: cmd });
      speak(data.response);
      await API.post('/voice/log', { command: cmd, response: data.response, status: 'success' });
    } catch (e) { speak('Sorry, an error occurred'); }
  };

  const { start, stop, listening, transcript } = useVoiceCommand(handleCommand);

  return (
    <div className="voice-container">
      <button
        className={`voice-btn ${listening ? 'active' : ''}`}
        onClick={listening ? stop : start}
        aria-label={listening ? 'Stop listening' : 'Start voice command'}
      >
        {listening ? '⏹ Stop' : '🎙 Speak'}
      </button>
      {transcript && <p className="transcript" aria-live="polite">{transcript}</p>}
    </div>
  );
}