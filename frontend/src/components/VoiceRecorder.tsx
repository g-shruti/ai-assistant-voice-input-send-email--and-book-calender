import { useState, useRef, useCallback } from 'react';

const SpeechRecognitionConstructor =
  typeof window !== 'undefined' &&
  (window.SpeechRecognition ?? (window as Window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition);

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

export function VoiceRecorder({ onTranscript, disabled }: VoiceRecorderProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startRecording = useCallback(() => {
    if (!SpeechRecognitionConstructor) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }
    setError(null);
    const recognition = new (SpeechRecognitionConstructor as typeof SpeechRecognition)();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        }
      }
      if (final) {
        setTranscript((prev) => (prev + final).trim());
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'aborted') {
        setError(`Speech error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, []);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const handleSend = useCallback(() => {
    const text = transcript.trim();
    if (text) {
      onTranscript(text);
    }
  }, [transcript, onTranscript]);

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  return (
    <div className="voice-recorder">
      <div className="voice-recorder__actions">
        <div className="voice-recorder__recording-wrap">
          <button
            type="button"
            onClick={isListening ? stopRecording : startRecording}
            disabled={disabled}
            className={`btn btn--primary btn--lg ${isListening ? 'btn--recording' : ''}`}
            aria-pressed={isListening}
            aria-label={isListening ? 'Stop recording' : 'Start recording'}
          >
            {isListening ? <StopIcon /> : <MicIcon />}
            {isListening ? 'Stop recording' : 'Start recording'}
          </button>
          {isListening ? (
            <span className="recording-indicator" aria-live="polite">
              Listening
            </span>
          ) : null}
        </div>
        {transcript ? (
          <>
            <button
              type="button"
              onClick={handleSend}
              disabled={disabled}
              className="btn btn--success"
              aria-label="Send to assistant"
            >
              <SendIcon />
              Send to assistant
            </button>
            <button
              type="button"
              onClick={clearTranscript}
              className="btn btn--ghost"
              aria-label="Clear transcript"
            >
              Clear transcript
            </button>
          </>
        ) : null}
      </div>
      {error ? (
        <div className="voice-recorder__error" role="alert">
          {error}
        </div>
      ) : null}
      {transcript ? (
        <div className="voice-recorder__transcript-wrap">
          <span className="voice-recorder__transcript-label">Transcript</span>
          <p className="voice-recorder__transcript-text">{transcript}</p>
        </div>
      ) : null}
    </div>
  );
}
