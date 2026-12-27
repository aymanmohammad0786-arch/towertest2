interface LoadingScreenProps {
  progress: number;
  ready: boolean;
  error: string | null;
  onRetry: () => void;
}

export function LoadingScreen({ progress, ready, error, onRetry }: LoadingScreenProps) {
  return (
    <div
      className={`loading-screen${ready ? ' loading-screen--hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-hidden={ready}
    >
      <h1 className="loading-title">Marina Tower</h1>

      {error ? (
        <div className="loading-error">
          <p className="loading-meta">{error}</p>
          <button type="button" className="loading-retry-btn" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <div
            className="loading-bar-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Loading Marina Tower"
          >
            <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="loading-meta">{progress}%</span>
        </>
      )}
    </div>
  );
}
