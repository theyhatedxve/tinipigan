const groups = [
  { label: 'Uppercase A–Z', characters: 'ABCDEFGHJKLMNPQRSTUVWXYZ' },
  { label: 'Lowercase a–z', characters: 'abcdefghijkmnopqrstuvwxyz' },
  { label: 'Numbers 0–9', characters: '23456789' },
  { label: 'Symbols !@#', characters: '!@#$%^&*-_=+?' },
] as const;

export const characterGroups = groups.map((group) => group.label);

export function generatePassword(length: number, enabled: boolean[]): string {
  const selected = groups.filter((_, index) => enabled[index]).map((group) => group.characters);
  if (!selected.length || !Number.isInteger(length) || length < 8 || length > 64) return '';
  const alphabet = selected.join('');
  const limit = 256 - (256 % alphabet.length);
  const pool = new Uint8Array(96);
  for (;;) {
    let result = '';
    while (result.length < length) {
      for (const byte of crypto.getRandomValues(pool)) {
        if (byte < limit) result += alphabet[byte % alphabet.length];
        if (result.length === length) break;
      }
    }
    if (selected.every((group) => [...result].some((character) => group.includes(character)))) return result;
  }
}
