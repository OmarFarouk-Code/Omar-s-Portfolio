// Records Bug's lines (assets/js/bug.js) as mp3 files in assets/audio/bug,
// with Microsoft's "Connor" (en-IE) neural voice. Only missing files are
// recorded, so after editing a line delete its mp3, then: npm run record:bug
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'fs';
import path from 'path';
process.on('uncaughtException', e => console.log('note:', e.message));
const [bugJs = 'assets/js/bug.js', outDir = 'assets/audio/bug'] = process.argv.slice(2);
const src = fs.readFileSync(bugJs, 'utf8');
const block = src.slice(src.indexOf('var L = {'), src.indexOf('};', src.indexOf('var L = {')) + 2);
const L = new Function(block + '; return L;')();
const spoken = t => t.replace(/\bASP\.NET\b/g, 'A S P dot net').replace(/\bC#/g, 'C sharp').replace(/\bC\+\+/g, 'C plus plus')
  .replace(/\bMySQL\b/g, 'My S Q L').replace(/\bSQL\b/g, 'S Q L').replace(/\bASUFE\b/g, 'A S U F E')
  .replace(/\b(BRD|PID|CPC|IDB|QA)\b/g, m => m.split('').join(' '))
  .replace(/\bLoqma\b/g, 'Lokma').replace(/\bJavaFX\b/g, 'Java F X').replace(/[\u201C\u201D]/g, '').replace(/&/g, 'and');
const once = (text) => new Promise(async (resolve, reject) => {
  const t = new MsEdgeTTS(); const chunks = []; let done = false;
  const fail = (e) => { if (done) return; done = true; try { t.close(); } catch {} reject(e); };
  const timer = setTimeout(() => fail(new Error('timeout')), 30000);
  try {
    await t.setMetadata('en-IE-ConnorNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = t.toStream(text);
    audioStream.on('data', c => chunks.push(c));
    audioStream.on('error', fail);
    audioStream.on('close', () => { if (done) return; done = true; clearTimeout(timer); try { t.close(); } catch {} resolve(Buffer.concat(chunks)); });
  } catch (e) { fail(e); }
});
fs.mkdirSync(outDir, { recursive: true });
let n = 0, bytes = 0, failed = [];
for (const [key, [, lines]] of Object.entries(L)) {
  for (let i = 0; i < lines.length; i++) {
    const text = spoken(Array.isArray(lines[i]) ? lines[i][1] : lines[i]);
    const out = path.join(outDir, `${key}-${i}.mp3`);
    if (fs.existsSync(out)) continue;
    let ok = false;
    for (let tries = 0; tries < 6 && !ok; tries++) {
      try {
        const buf = await once(text);
        // about 6 KB per second of speech at 48 kbps; a cut-off line is much shorter
        if (buf.length < text.length * 250) throw new Error('short audio ' + buf.length);
        fs.writeFileSync(out, buf); ok = true; n++; bytes += buf.length;
      } catch (e) { console.log('retry', key, i, e.message); await new Promise(r => setTimeout(r, 3000 * (tries + 1))); }
    }
    if (!ok) failed.push(`${key}-${i}`);
  }
}
console.log('recorded', n, 'files,', Math.round(bytes / 1024), 'KB; failed:', failed.join(' ') || 'none');
