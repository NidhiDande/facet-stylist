// Reads a photo on this device. The image never leaves the page.
import { measure, turned } from './measure.js';
let loading;
async function load() {
  const { FaceLandmarker } = await import('./vendor/vision_bundle.mjs');
  const base = new URL('./vendor/', import.meta.url).href;
  return FaceLandmarker.createFromOptions(
    { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' },
    { baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 2, outputFaceBlendshapes: true });
}
const fail = m => { throw Object.assign(new Error(m), { friendly: true }); };

export async function readFace(file, canvas) {
  const img = await createImageBitmap(file).catch(() => fail(/hei[cf]/i.test(file.type + file.name) ? 'This browser cannot open iPhone HEIC photos. Take a screenshot of the photo and add that.' : 'That file would not open. Try a JPG or PNG.'));
  const k = Math.min(1, 1024 / Math.max(img.width, img.height));
  const work = document.createElement('canvas');
  work.width = Math.round(img.width * k); work.height = Math.round(img.height * k);
  work.getContext('2d').drawImage(img, 0, 0, work.width, work.height);
  loading ||= load().catch(e => { loading = null; throw e; });
  const { faceLandmarks, faceBlendshapes } = (await loading).detect(work);
  if (!faceLandmarks.length) fail('No face found. Try a brighter photo, facing the camera.');
  if (faceLandmarks.length > 1) fail('There is more than one face here. Try a photo of just you.');
  const [face] = faceLandmarks;
  if (turned(face) > .3) fail('Your face is turned to the side. Try one looking straight at the camera.');
  canvas.width = work.width; canvas.height = work.height;
  const g = canvas.getContext('2d');
  g.drawImage(work, 0, 0);
  g.fillStyle = '#fff';
  const r = Math.max(1, work.width / 500);
  for (const p of face) { g.beginPath(); g.arc(p.x * work.width, p.y * work.height, r, 0, 7); g.fill(); }
  const smile = Math.max(0, ...faceBlendshapes[0].categories.filter(c => c.categoryName.startsWith('mouthSmile')).map(c => c.score));
  return { raw: measure(face, work.width, work.height), smiling: smile > .35 };
}
