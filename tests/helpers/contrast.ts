const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function channel(value: number) {
  const scaled = value / 255;

  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  if (!HEX_COLOR.test(hex)) {
    throw new Error(`Expected a #rrggbb color, received "${hex}"`);
  }

  const value = Number.parseInt(hex.slice(1), 16);
  const red = channel((value >> 16) & 255);
  const green = channel((value >> 8) & 255);
  const blue = channel(value & 255);

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);

  return (lighter + 0.05) / (darker + 0.05);
}

function toHex(value: number) {
  return Math.round(value).toString(16).padStart(2, '0');
}

export function mixColors(base: string, over: string, share: number) {
  luminance(base);
  luminance(over);

  const from = Number.parseInt(base.slice(1), 16);
  const to = Number.parseInt(over.slice(1), 16);
  const parts = [16, 8, 0].map((shift) => {
    const a = (from >> shift) & 255;
    const b = (to >> shift) & 255;

    return toHex(a + (b - a) * share);
  });

  return `#${parts.join('')}`;
}
