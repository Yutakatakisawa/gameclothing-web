export const BANK_LABELS = {
  A: ['KICK', 'SNARE', 'CLAP', 'HAT', 'OPEN', 'RIDE', 'RIM', 'TOM', 'PERC', 'CYM', '808', 'FX'],
  B: ['AAH', 'OOH', 'EH', 'AY', 'UH', 'HEY', 'WHAT', 'YEAH', 'STOP', 'GO', 'ONE', 'TWO'],
  C: ['SCRT', 'RISE', 'FALL', 'SWP', 'WHSH', 'ZAP', 'POP', 'HIT', 'GLCH', 'TAPE', 'HISS', 'SLAM'],
  D: ['C2', 'D2', 'E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3'],
} as const;

export const BANK_CATS = {
  A: 'DRUMS',
  B: 'VOX',
  C: 'SFX',
  D: 'TONES',
} as const;

export const BANK_IDS = ['A', 'B', 'C', 'D'] as const;
export type BankId = (typeof BANK_IDS)[number];

export const PAD_KEY_MAP: Record<string, number> = {
  q: 1, w: 2, e: 3, r: 4,
  a: 5, s: 6, d: 7, f: 8,
  z: 9, x: 10, c: 11, v: 12,
};

// デフォルト読み込みサンプル
// キー形式: 'BankId:padId'（例 'A:1' = バンクA のパッド 01）
// label は 8 文字で truncate されて pad 表示に使われる
export const PRELOADED_SAMPLES: Record<string, { url: string; label?: string }> = {
  'A:1': { url: '/sounds/tack-on-the-roof.mp3', label: 'TACK' },
  'A:2': { url: '/sounds/no-121.wav', label: 'NO.121' },
  'A:3': { url: '/sounds/no-122.mp3', label: 'NO.122' },
  'A:4': { url: '/sounds/no-123.mp3', label: 'NO.123' },
  'A:5': { url: '/sounds/no-126.mp3', label: 'NO.126' },
  'A:6': { url: '/sounds/no-127.mp3', label: 'NO.127' },
  'A:7': { url: '/sounds/no-127-2.mp3', label: 'NO.127-2' },
  'A:8': { url: '/sounds/no-128.mp3', label: 'NO.128' },
  'A:9': { url: '/sounds/no-129.mp3', label: 'NO.129' },
  'A:10': { url: '/sounds/no-130.mp3', label: 'NO.130' },
  'A:11': { url: '/sounds/no-131-2.mp3', label: 'NO.131-2' },
  'A:12': { url: '/sounds/no-132.mp3', label: 'NO.132' },
  'B:1': { url: '/sounds/no-133-5.mp3', label: 'NO.133-5' },
};

export const SIMPLE_BANKS = {
  B: {
    wave: 'sawtooth' as const,
    dur: 0.35,
    fc: 1400,
    freqs: [261, 293, 329, 349, 392, 440, 466, 523, 587, 659, 698, 783],
  },
  C: {
    wave: 'noise' as const,
    dur: 0.22,
    fc: 2200,
    freqs: [200, 350, 600, 900, 1200, 1500, 1800, 2200, 2800, 3300, 4000, 5000],
  },
  D: {
    wave: 'triangle' as const,
    dur: 0.55,
    fc: 3500,
    freqs: [65, 73, 82, 87, 98, 110, 123, 131, 147, 165, 175, 196],
  },
} as const;
