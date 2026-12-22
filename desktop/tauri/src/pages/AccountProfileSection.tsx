import {
  AVATAR_COLORS,
  computeInitials,
  MAX_DISPLAY_NAME_LENGTH,
  type ProfilePreferences,
} from '@mobile-logic/settings/profileDefaults';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';

export function AccountProfileSection({
  profile,
  onSave,
}: {
  profile: ProfilePreferences;
  onSave: (next: ProfilePreferences) => void;
}) {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [colorDraft, setColorDraft] = useState(profile.avatarColor);
  const [photoDraft, setPhotoDraft] = useState<string | null>(profile.avatarDataUrl);
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const initials = computeInitials(nameDraft || profile.displayName);
  const dirty =
    nameDraft.trim() !== profile.displayName ||
    colorDraft !== profile.avatarColor ||
    photoDraft !== profile.avatarDataUrl;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotice('Please select a valid image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNotice('Choose an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDraft(reader.result);
        setNotice('');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSave({
      displayName: nameDraft.trim() || profile.displayName,
      avatarColor: colorDraft,
      avatarInitials: initials,
      avatarDataUrl: photoDraft,
    });
    setNotice('Profile saved on this device.');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="settings-row">
        <div className="settings-row-copy">
          <strong>Profile picture</strong>
          <p>Shown in the sidebar. Stored only on this device.</p>
        </div>
        <div className="settings-row-control">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
          {photoDraft && (
            <button type="button" onClick={() => { setPhotoDraft(null); setNotice(''); }}>
              <Trash2 size={14} aria-hidden="true" />
              Remove
            </button>
          )}
          <button
            type="button"
            className="settings-avatar-btn"
            style={{ background: colorDraft }}
            aria-label="Upload profile picture"
            onClick={() => fileRef.current?.click()}
          >
            {photoDraft ? <img src={photoDraft} alt="Profile avatar" /> : initials}
          </button>
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-copy">
          <strong>Display name</strong>
          <p>Used in the sidebar and dashboard greeting.</p>
        </div>
        <div className="settings-row-control">
          <input
            className="settings-input"
            aria-label="Display name"
            maxLength={MAX_DISPLAY_NAME_LENGTH}
            value={nameDraft}
            placeholder="Your name"
            onChange={(event) => {
              setNameDraft(event.target.value);
              setNotice('');
            }}
          />
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-copy">
          <strong>Avatar color</strong>
          <p>Used when no profile photo is set.</p>
        </div>
        <div className="settings-row-control">
          <div className="swatches" style={{ marginTop: 0 }}>
            {AVATAR_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className="swatch"
                aria-label={'Select avatar color ' + color}
                aria-pressed={colorDraft === color}
                style={{ background: color }}
                onClick={() => {
                  setColorDraft(color);
                  setNotice('');
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="settings-preview-card">
        <div className="settings-preview-main">
          <span className="settings-preview-avatar" style={{ background: colorDraft }}>
            {photoDraft ? <img src={photoDraft} alt="" /> : initials}
          </span>
          <div>
            <small className="settings-row-eyebrow">PROFILE PREVIEW</small>
            <strong>{nameDraft.trim() || profile.displayName}</strong>
            <small>Shown in the sidebar and dashboard.</small>
          </div>
        </div>
        <span className="settings-preview-badge">
          <ShieldCheck size={13} aria-hidden="true" />
          Account preferences stay on this device.
        </span>
      </div>

      {(dirty || notice) && (
        <div className="settings-save-bar">
          {dirty && (
            <button type="submit" className="primary">
              Save changes
            </button>
          )}
          {notice && <small className="success">{notice}</small>}
        </div>
      )}
    </form>
  );
}
