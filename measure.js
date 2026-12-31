// Turns MediaPipe's 478 face landmarks into seven ratios. No identity, no "beauty" score.
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a, v, b) => {
  const t = Math.atan2(a.y - v.y, a.x - v.x) - Math.atan2(b.y - v.y, b.x - v.x);
  const d = Math.abs(t) * 180 / Math.PI;
  return d > 180 ? 360 - d : d;
};
// How far point p sits off the line a-b, as a share of its length.
const lift = (a, p, b) => Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / D(a, b) ** 2;

export function measure(landmarks, width, height) {
  const p = landmarks.map(q => ({ x: q.x * width, y: q.y * height }));
  const face = D(p[234], p[454]), jaw = D(p[172], p[397]);
  const eyeW = (D(p[33], p[133]) + D(p[263], p[362])) / 2;
  const eyeH = (D(p[159], p[145]) + D(p[386], p[374])) / 2;
  const lips = D(p[0], p[13]) + D(p[14], p[17]);
  return {
    jaw: -(angle(p[93], p[172], p[148]) + angle(p[323], p[397], p[377])) / 2,
    chin: -D(p[149], p[378]) / jaw,
    eyes: -eyeH / eyeW,
    brows: (lift(p[70], p[105], p[107]) + lift(p[300], p[334], p[336])) / 2,
    lips: lips / D(p[61], p[291]),
    length: D(p[10], p[152]) / face,
    scale: (2 * eyeW + D(p[61], p[291])) / face,
  };
}

// 0 = facing the camera, 1 = full profile.
export function turned(landmarks) {
  const l = Math.abs(landmarks[1].x - landmarks[234].x), r = Math.abs(landmarks[454].x - landmarks[1].x);
  return Math.abs(l - r) / (l + r);
}
