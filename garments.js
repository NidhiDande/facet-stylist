// A tailor's dress form for each body shape.
export function dressForm([s, b, w, h]) {
  const half = k => `C${70 + k * s} 34 ${70 + k * (s + 1)} 44 ${70 + k * b} 62C${70 + k * (b + 1)} 78 ${70 + k * w} 88 ${70 + k * w} 104C${70 + k * w} 122 ${70 + k * h} 128 ${70 + k * h} 152C${70 + k * h} 164 ${70 + k * (h - 4)} 170 ${70 + k * (h - 6)} 174`;
  const right = `M62 14H78V24${half(1)}H70V14Z`, left = `M70 14H62V24${half(-1)}H70Z`;
  return `<svg viewBox="0 0 140 212" aria-hidden="true"><path d="M70 172V202M46 207C52 200 88 200 94 207Z" fill="var(--pop)" stroke="var(--pop)" stroke-width="5" stroke-linecap="round"/><path d="${left}" fill="var(--deep)"/><path d="${right}" fill="var(--deep)" /><path d="${right}" fill="#000" opacity=".16"/><path d="M${70 - w} 104H${70 + w}" stroke="var(--pop)" stroke-width="4"/><rect x="60" y="8" width="20" height="8" rx="3" fill="var(--pop)"/></svg>`;
}
