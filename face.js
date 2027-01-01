// Reads a photo on this device. The image never leaves the page.
import { readSkin } from './colour.js';
import { measure, turned } from './measure.js';
let loading, progress = () => {};
// Unpacked sizes, so progress is right even when the server compresses the files.
const FILES = { 'vision_wasm_internal.wasm': 13793926, 'face_landmarker.task': 3758596 }, TOTAL = 17552522;
const got = {};

// Downloads one file. If nothing arrives for 15 seconds it starts again, up to three times.
async function download(name, tries = 3) {
  const stop = new AbortController();
  let timer;
  const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 15000); };
  try {
    alive();
    const res = await fetch(new URL('./vendor/' + name, import.meta.url), { signal: stop.signal });
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    const parts = [], reader = res.body.getReader();
    got[name] = 0;
    for (let r; !(r = await reader.read()).done;) {
      alive(); parts.push(r.value); got[name] += r.value.length;
      progress(Math.min(99, Math.round(Object.values(got).reduce((x, y) => x + y, 0) / TOTAL * 100)));
    }
    return new Blob(parts, { type: name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' });
  } catch (e) {
    if (tries > 1) return download(name, tries - 1);
    throw Object.assign(new Error('The photo reader could not download. Check your internet and add the photo again.', { cause: e }), { friendly: true });
  } finally { clearTimeout(timer); }
}
async function load() {
  const [{ FaceLandmarker }, wasm, model] = await Promise.all([import('./vendor/vision_bundle.mjs'), ...Object.keys(FILES).map(f => download(f))]);
  const wasmBinaryPath = URL.createObjectURL(wasm);
  try {
    return await FaceLandmarker.createFromOptions(
      { wasmLoaderPath: new URL('./vendor/vision_wasm_internal.js', import.meta.url).href, wasmBinaryPath },
      { baseOptions: { modelAssetBuffer: new Uint8Array(await model.arrayBuffer()), delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 2, outputFaceBlendshapes: true });
  } finally { URL.revokeObjectURL(wasmBinaryPath); }
}
const ready = () => loading ||= load().catch(e => { loading = null; throw e; });
export function warmUp() { ready().catch(() => {}); }
const fail = m => { throw Object.assign(new Error(m), { friendly: true }); };

// Shows the photo at once, then reads it. onStep gets the download progress, 0 to 99.
export async function readFace(file, canvas, onStep = () => {}) {
  const img = await createImageBitmap(file).catch(() => fail(/hei[cf]/i.test(file.type + file.name) ? 'This browser cannot open iPhone HEIC photos. Take a screenshot of the photo and add that.' : 'That file would not open. Try a JPG or PNG.'));
  const k = Math.min(1, 1024 / Math.max(img.width, img.height));
  const work = document.createElement('canvas');
  work.width = Math.round(img.width * k); work.height = Math.round(img.height * k);
  work.getContext('2d').drawImage(img, 0, 0, work.width, work.height);
  canvas.width = work.width; canvas.height = work.height; canvas.hidden = false;
  const g = canvas.getContext('2d');
  g.drawImage(work, 0, 0);
  progress = onStep;
  const reader = await ready();
  await new Promise(ok => setTimeout(ok, 60)); // let the page paint before the heavy work
  const { faceLandmarks, faceBlendshapes } = reader.detect(work);
  if (!faceLandmarks.length) fail('No face found. Try a brighter photo, facing the camera.');
  if (faceLandmarks.length > 1) fail('There is more than one face here. Try a photo of just you.');
  const [face] = faceLandmarks;
  if (turned(face) > .3) fail('Your face is turned to the side. Try one looking straight at the camera.');
  const skin = readSkin(work.getContext('2d'), face, work.width, work.height);
  g.fillStyle = '#fff';
  const r = Math.max(1, work.width / 500);
  for (const p of face) { g.beginPath(); g.arc(p.x * work.width, p.y * work.height, r, 0, 7); g.fill(); }
  const smile = Math.max(0, ...faceBlendshapes[0].categories.filter(c => c.categoryName.startsWith('mouthSmile')).map(c => c.score));
  return { raw: measure(face, work.width, work.height), smiling: smile > .35, rgb: skin?.rgb || null };
}
