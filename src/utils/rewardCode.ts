const STORAGE_KEY = 'daily_reward_code_history';
const MAX_HISTORY_ENTRIES = 500;

function secureRandomInt(maxExclusive: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  let value = 0;

  do {
    window.crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);

  return value % maxExclusive;
}

function buildCandidateCode(): string {
  const availableDigits = ['2', '3', '4', '5', '6', '7', '8', '9'];

  for (let i = availableDigits.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const temp = availableDigits[i];
    availableDigits[i] = availableDigits[j];
    availableDigits[j] = temp;
  }

  const digitCount = secureRandomInt(2) === 0 ? 6 : 7;

  const digits =
    digitCount === 6
      ? [
          availableDigits[0],
          availableDigits[1],
          '1',
          availableDigits[2],
          availableDigits[3],
          '0',
        ]
      : [
          availableDigits[0],
          availableDigits[1],
          '1',
          availableDigits[2],
          availableDigits[3],
          availableDigits[4],
          '0',
        ];

  return `XR${digits.join('')}`;
}

export function getIssuedCodeHistory(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function generateUniqueRewardCode(): string {
  const historySet = new Set(getIssuedCodeHistory());

  for (let attempt = 0; attempt < 200; attempt++) {
    const candidate = buildCandidateCode();
    if (!historySet.has(candidate)) {
      return candidate;
    }
  }

  return buildCandidateCode();
}

export function recordIssuedCode(code: string): void {
  try {
    const history = getIssuedCodeHistory().filter((item) => item !== code);
    history.push(code);
    const trimmed = history.slice(-MAX_HISTORY_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota or privacy mode restrictions
  }
}
