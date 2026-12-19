import { useState } from 'react';
import { DesignIcon, Meter } from '../components/StudioUI';
import { characterGroups, generatePassword } from '../data/password';
import { copyText } from '../data/studio';
import { errorMessage } from '../data/workspace';

const defaults = [true, true, true, true];

export function Generator({ onUseInVault }: { onUseInVault: (password: string) => void }) {
  const [length, setLength] = useState(22);
  const [groups, setGroups] = useState(defaults);
  const [password, setPassword] = useState(() => generatePassword(22, defaults));
  const [notice, setNotice] = useState('');

  function regenerate(nextLength = length, nextGroups = groups) {
    setPassword(generatePassword(nextLength, nextGroups));
    setNotice('');
  }

  return <section className="studio-main generator">
    <h1>Password Generator</h1>
    <p className="muted">Cryptographically secure passwords generated locally.</p>
    <div className="dark-card generated-password">
      <div className="section-head"><output>{password}</output><div className="actions">
        <button onClick={() => regenerate()}><DesignIcon name="generator-reset" /> Regenerate</button>
        <button className="primary" onClick={() => void copyText(password).then(
          () => setNotice('Copied. Tinipigan clears it from the clipboard in 30 seconds.'),
          (error) => setNotice(errorMessage(error)))}>
          <DesignIcon name="generator-copy" /> Copy Password
        </button>
      </div></div>
      <Meter value={length / 32} label="Password length relative to 32 characters" />
      <p className="mono success" role="status">{notice || length + ' characters · ' + groups.filter(Boolean).length + ' character groups'}</p>
    </div>
    <section className="generator-options">
      <label className="section-head" htmlFor="password-length"><strong>Password Length</strong><span className="mono accent">{length} characters</span></label>
      <input id="password-length" className="wide" type="range" min="8" max="64" value={length} onChange={(event) => {
        const next = Number(event.target.value); setLength(next); regenerate(next);
      }} />
      <div className="wallet-grid">{characterGroups.map((label, index) => <label key={label} className="switch-row">
        {label}<input type="checkbox" role="switch" checked={groups[index]} disabled={groups[index] && groups.filter(Boolean).length === 1}
          onChange={(event) => {
            const next = groups.map((value, group) => group === index ? event.target.checked : value);
            setGroups(next); regenerate(length, next);
          }} />
      </label>)}</div>
    </section>
    <button className="primary wide" onClick={() => onUseInVault(password)}><DesignIcon name="light-plus" /> Use in New Vault Credential</button>
  </section>;
}
