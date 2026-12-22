import { useState, type FormEvent } from 'react';
import unlockBgVideo from '../assets/unlock-bg.mp4';
import { DesignIcon } from '../components/StudioUI';

export function Unlock({ setup, busy, error, submit }: {
  setup: boolean; busy: boolean; error: string; submit: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    if (setup && password !== confirmation) { setMessage('Enter matching master passwords.'); return; }
    await submit(password);
    setPassword('');
    setConfirmation('');
  }

  return <main className="unlock-screen">
    <div className="unlock-bg-watermark" aria-hidden="true">
      <video
        src={unlockBgVideo}
        className="unlock-bg-video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      />
    </div>
    <section className="unlock-card">
      <div className="unlock-logo"><DesignIcon name="auth-0" /></div>
      <h1>{setup ? 'Set up your workspace' : 'Unlock Tinipigan'}</h1>
      <p>Encrypted locally with SQLCipher AES-256.</p>
      <form className="fields" onSubmit={(event) => void unlock(event)}>
        <label>Master password<span className="password-field"><input type="password" value={password} required maxLength={256}
          autoComplete={setup ? 'new-password' : 'current-password'} minLength={setup ? 8 : 1} disabled={busy}
          onChange={(event) => setPassword(event.target.value)} /><DesignIcon name="auth-1" /></span></label>
        {setup && <label>Confirm master password<input type="password" value={confirmation} autoComplete="new-password"
          required maxLength={256} minLength={8} disabled={busy} onChange={(event) => setConfirmation(event.target.value)} /></label>}
        {(message || error) && <p role="alert" className="unlock-error">{message || error}</p>}
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Opening…' : setup ? 'Create Workspace' : 'Unlock Workspace'}</button>
      </form>
      {!setup && <div className="auth-alternatives" aria-describedby="unlock-methods">
        <button type="button" disabled><DesignIcon name="auth-2" /> Unlock with Windows Hello</button>
        <div><button type="button" disabled>Use Recovery Code</button><button type="button" disabled>Security Question</button></div>
        <p id="unlock-methods">Windows unlock currently uses the master password.</p>
      </div>}
    </section>
  </main>;
}
