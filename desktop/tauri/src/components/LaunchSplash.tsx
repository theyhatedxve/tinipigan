import { DesignIcon } from './StudioUI';

export function LaunchSplash({
  message = 'Opening Tinipigan…',
  error,
}: {
  message?: string;
  error?: string;
}) {
  return (
    <main className="launch-splash" role={error ? 'alert' : 'status'} aria-live="polite">
      <div className="launch-card">
        <div className="launch-logo-wrap">
          <span className="launch-ring" aria-hidden="true" />
          <span className="launch-logo">
            <DesignIcon name="light-logo" />
          </span>
        </div>
        <h1>Tinipigan</h1>
        <p className={error ? 'unlock-error' : 'launch-subtitle'}>
          {error || message}
        </p>
        {!error && (
          <div className="launch-progress" aria-hidden="true">
            <span className="launch-progress-bar" />
          </div>
        )}
        <small className="launch-badge">Encrypted locally with SQLCipher</small>
      </div>
    </main>
  );
}
