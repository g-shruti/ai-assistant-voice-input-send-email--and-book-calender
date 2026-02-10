import { useState, useCallback } from 'react';
import { VoiceRecorder } from './components/VoiceRecorder';
import { processTranscript } from './services/api';
import type { ProcessResult } from './types/intent';

function App() {
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');

  const handleTranscript = useCallback(async (text: string) => {
    setRequestError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await processTranscript(text);
      setResult(res);
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleManualSubmit = async () => {
    if (!manualInput.trim()) return;
    await handleTranscript(manualInput);
    setManualInput('');
  };

  return (
    <div className="app">
      <h1 className="app__title">Voice Assistant</h1>
      <p className="app__tagline">
        Record a command or type it manually, then send to create a calendar event or send an email.
      </p>

      {/* Manual input section */}
      <div className="manual-input">
        <input
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          placeholder="Type your command here..."
          disabled={loading}
          className="manual-input__field"
        />
        <button
          onClick={handleManualSubmit}
          disabled={loading || !manualInput.trim()}
          className="manual-input__button"
        >
          Send
        </button>
      </div>

      {/* Voice recorder */}
      <VoiceRecorder onTranscript={handleTranscript} disabled={loading} />

      {loading && (
        <div className="loading" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p className="loading__text">Processing your request...</p>
        </div>
      )}

      {requestError && (
        <div className="alert alert--error" role="alert">
          <p className="alert__title">Error</p>
          <p className="alert__message">{requestError}</p>
        </div>
      )}

      {result && !loading && (
        <div
          className={`result-card ${result.success ? 'result-card--success' : 'result-card--failure'}`}
          role="status"
        >
          <h2 className="result-card__title">
            {result.success ? 'Success' : 'Failed'}
          </h2>
          {result.success ? (
            <>
              {result.data?.link && (
                <p className="result-card__body">
                  <a
                    href={result.data.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="result-card__link"
                  >
                    View event
                  </a>
                </p>
              )}
              {result.data?.eventId && (
                <p className="result-card__body">Event ID: {result.data.eventId}</p>
              )}
              {result.data?.messageId && (
                <p className="result-card__body">Email sent. Message ID: {result.data.messageId}</p>
              )}
            </>
          ) : (
            <p className="result-card__body">
              {result.error?.code}: {result.error?.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
