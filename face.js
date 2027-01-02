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
// Finds the one face in a picture, even a small one in a full-length photo. Returns its outline points in pixels, or null.
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
export async function findFace(pic) {
  const reader = await ready(), W = pic.width, H = pic.height, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const spots = [[0, 0, W, H]];
  for (const part of [.7, .45, .28]) { // the reader misses small faces, so look closer, from the top down
    const s = Math.min(W, H) * (part === .7 ? 1 : part / .7), xs = s >= W * .95 ? [(W - s) / 2] : [(W - s) / 2, 0, W - s, (W - s) * .25, (W - s) * .75];
    for (let y = 0; y <= H * .5 && y + s <= H + 1; y += s * .4) for (const x of xs) spots.push([x, y, s, s]);
  }
  for (const [x, y, w, h] of spots) {
    const k = 512 / Math.max(w, h);
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    g.drawImage(pic, x, y, w, h, 0, 0, c.width, c.height);
    const face = reader.detect(c).faceLandmarks[0];
    if (!face) continue;
    const at = i => [x + face[i].x * w, y + face[i].y * h];
    const oval = OVAL.map(at), xs = oval.map(p => p[0]), ys = oval.map(p => p[1]);
    return { oval, eyes: [at(33), at(263)], mouth: at(13), left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), chin: Math.max(...ys) };
  }
  return null;
}
const fail = m => { throw Object.assign(new Error(m), { friendly: true }); };

// Shows the photo at once, then reads it. onStep gets the download progress, 0 to 99.
export async function readFace(file, canvas, onStep = () => {}) {
  const img = await createImageBitmap(file).catch(() => fail(/hei[cf]/i.test(file.type + file.name) ? 'This browser cannot open iPhone HEIC photos. Take a screenshot of the photo and add that.' : 'That file would not open. Try a JPG or PNG.'));
  const k = Math.min(1, 1024 / Math.max(img.width, img.height));
  const work = document.createElement('canvas');
  work.width = Math.round(img.width * k); work.height = Math.round(img.height * k);
  work.getContext('2d').drawImage(img, 0, 0, work.width, work.height);
  img.close(); // a phone photo holds about 50 MB until this
  canvas.width = work.width; canvas.height = work.height; canvas.hidden = false;
  const g = canvas.getContext('2d');
  g.drawImage(work, 0, 0);
  progress = onStep;
  const reader = await ready();
  onStep('face');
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

// Live camera: reads frames on this device until it has enough steady ones, then averages them.
// tell(words, percent) guides her. Returns the same as readFace, plus one still photo.
export async function readLive(video, dots, tell, stopped) {
  progress = n => tell(`Getting the face reader ready: ${n}%`, 0);
  const reader = await ready(), work = document.createElement('canvas'), good = [], NEED = 10;
  let smiling = 0; // since when she has been smiling
  const k = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight)), w = work.width = Math.round(video.videoWidth * k), h = work.height = Math.round(video.videoHeight * k);
  dots.width = w; dots.height = h;
  const g = work.getContext('2d', { willReadFrequently: true }), d = dots.getContext('2d');
  while (!stopped()) {
    g.drawImage(video, 0, 0, w, h);
    const { faceLandmarks: faces, faceBlendshapes } = reader.detect(work), face = faces[0];
    d.clearRect(0, 0, w, h);
    if (face) { d.fillStyle = '#ffffffcc'; for (const p of face) d.fillRect(p.x * w, p.y * h, 1.6, 1.6); }
    const wide = face ? Math.abs(face[454].x - face[234].x) * w / Math.min(w, h) : 0;
    const smile = face ? Math.max(0, ...faceBlendshapes[0].categories.filter(c => c.categoryName.startsWith('mouthSmile')).map(c => c.score)) : 0;
    smiling = smile > .35 ? smiling || Date.now() : 0;
    const note = !face ? 'Move your face into the picture, in good light.' : faces.length > 1 ? 'Just you, please. There is more than one face.' : turned(face) > .2 ? 'Turn to look straight at the camera.' : wide < .22 ? 'Come a little closer.' : smiling && Date.now() - smiling < 5000 ? 'Relax your face for a second. No smile needed.' : '';
    if (!note) good.push({ raw: measure(face, w, h), rgb: readSkin(g, face, w, h)?.rgb, smile: !!smiling });
    tell(note || 'Lovely. Hold still.', good.length / NEED * 100);
    if (good.length >= NEED) {
      const mid = l => l.sort((a, b) => a - b)[l.length >> 1], skins = good.map(x => x.rgb).filter(Boolean); // the middle value ignores a blink
      return { raw: Object.fromEntries(Object.keys(good[0].raw).map(id => [id, mid(good.map(x => x.raw[id]))])), smiling: good.filter(x => x.smile).length > NEED / 2,
        rgb: skins.length ? [0, 1, 2].map(i => mid(skins.map(s => s[i]))) : null, still: await new Promise(ok => work.toBlob(ok, 'image/jpeg', .9)) };
    }
    await new Promise(ok => setTimeout(ok, 120));
  }
  return null;
}
