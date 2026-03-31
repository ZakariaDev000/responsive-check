export interface ViewportSize {
  name: string;
  width: number;
  height: number;
}

export const PRESETS: Record<string, ViewportSize> = {
  mobile:  { name: 'mobile',  width: 375,  height: 812  },
  tablet:  { name: 'tablet',  width: 768,  height: 1024 },
  laptop:  { name: 'laptop',  width: 1280, height: 720  },
  desktop: { name: 'desktop', width: 1440, height: 900  },
  '4k':    { name: '4k',      width: 2560, height: 1440 },
};

export const DEFAULT_SIZES = Object.keys(PRESETS);

export function resolveSizes(input?: string): ViewportSize[] {
  if (!input) return Object.values(PRESETS);

  return input.split(',').map((s) => {
    const key = s.trim().toLowerCase();
    if (PRESETS[key]) return PRESETS[key];

    // Support custom WxH format
    const match = key.match(/^(\d+)x(\d+)$/);
    if (match) {
      return { name: `custom-${match[1]}x${match[2]}`, width: parseInt(match[1]), height: parseInt(match[2]) };
    }

    throw new Error(`Unknown size: "${s.trim()}". Available: ${Object.keys(PRESETS).join(', ')} or WxH (e.g. 1920x1080)`);
  });
}
