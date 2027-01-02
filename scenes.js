// The pictures that explain each section before any word is read. Real photos from Pexels (free licence, https://www.pexels.com/license/), chosen by looking at each one.
// [Pexels photo number, who took it, where the face or outfit sits in the picture]
export const STYLE_PHOTOS = {
  uptown: [13911826, 'Lucretius Mooka', '50% 30%'], oldmoney: [6000101, 'Ono Kosuki', '50% 20%'], y2k: [17060035, 'Hebert Santos', '70% 20%'], coquette: [19590775, 'Nino Sanger', '50% 40%'], romantic: [5128008, 'Shobhit Bajpai', '60% 30%'],
  boho: [10489333, 'Juliano Astc', '50% 40%'], parisian: [16183177, 'Following NYC', '50% 10%'], minimal: [8989572, 'Alena Darmel', '50% 20%'], tailored: [19763283, 'Kehinde Solomon', '50% 20%'], dramatic: [6939251, 'Polina Tankilevitch', '50% 50%'],
};
export const FACES = [[19605421, 'Boko Shots', { depth: 'deep', under: 'warm' }], [18973670, 'Nila Racigan', { depth: 'medium', under: 'warm' }], [11923464, 'Jordan Bergendahl', { depth: 'light', under: 'cool' }]];
export const picture = (n, w, h) => `https://images.pexels.com/photos/${n}/pexels-photo-${n}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;
// Body shapes as simple outlines: half the width at the shoulders, waist and hips.
const WIDTHS = { hourglass: [30, 16, 30], pear: [21, 17, 33], apple: [26, 32, 26], rectangle: [24, 21, 24], inverted: [34, 21, 21] };
export const outline = id => {
  const [s, w, h] = WIDTHS[id] || WIDTHS.rectangle, side = k => `C${50 + k * s} 30 ${50 + k * w} 38 ${50 + k * w} 54`;
  return `<svg viewBox="0 0 100 112" aria-hidden="true"><path d="M${50 - s} 8 Q50 20 ${50 + s} 8 ${side(1)} C${50 + w} 70 ${50 + h} 76 ${50 + h} 104 L${50 - h} 104 C${50 - h} 76 ${50 - w} 70 ${50 - w} 54 C${50 - w} 38 ${50 - s} 30 ${50 - s} 8Z"/><path class="tape" d="M${50 - w - 9} 54H${50 + w + 9}M${50 - h - 4} 92H${50 + h + 4}"/></svg>`;
};
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const KIND_ICONS = {
  top: I('M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-1 2-2.500 3-4 3S9 5 8 3Z'), dress: I('M8.500 2v4L7 11l-3 11h16l-3-11-1.500-5V2M8.500 5c2 2 5 2 7 0M7 11h10'),
  bottom: I('M7 2h10l2 20h-5l-2-13-2 13H5L7 2ZM7 5h10'), shoe: I('M3 7c3 2 5 3 8 7 2 2 6 2 9 3v2H10l-5-6v6H3V7Z'), bag: I('M4 9h16l1 12H3L4 9Zm4 3V7a4 4 0 0 1 8 0v5'),
};
