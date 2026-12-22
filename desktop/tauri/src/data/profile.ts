import {
  AVATAR_COLORS,
  computeInitials,
  DEFAULT_PROFILE,
  MAX_DISPLAY_NAME_LENGTH,
  type ProfilePreferences,
} from '@mobile-logic/settings/profileDefaults';

const PROFILE_STORAGE_KEY = 'tinipigan-profile';

export function loadProfile(): ProfilePreferences {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<ProfilePreferences>;
    const displayName =
      typeof parsed.displayName === 'string' && parsed.displayName.trim()
        ? parsed.displayName.trim().slice(0, MAX_DISPLAY_NAME_LENGTH)
        : DEFAULT_PROFILE.displayName;
    const avatarColor =
      typeof parsed.avatarColor === 'string' && AVATAR_COLORS.includes(parsed.avatarColor as typeof AVATAR_COLORS[number])
        ? parsed.avatarColor
        : DEFAULT_PROFILE.avatarColor;
    const avatarDataUrl =
      typeof parsed.avatarDataUrl === 'string' && parsed.avatarDataUrl.startsWith('data:image/')
        ? parsed.avatarDataUrl
        : null;

    return {
      displayName,
      avatarColor,
      avatarInitials: computeInitials(displayName),
      avatarDataUrl,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: ProfilePreferences): ProfilePreferences {
  const cleanName = profile.displayName.trim().slice(0, MAX_DISPLAY_NAME_LENGTH) || DEFAULT_PROFILE.displayName;
  const next: ProfilePreferences = {
    displayName: cleanName,
    avatarColor: profile.avatarColor || DEFAULT_PROFILE.avatarColor,
    avatarInitials: computeInitials(cleanName),
    avatarDataUrl: profile.avatarDataUrl,
  };
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
  return next;
}
