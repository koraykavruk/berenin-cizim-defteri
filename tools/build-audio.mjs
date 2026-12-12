// Bütün anlatım cümlelerini macOS'un "Yelda (Gelişmiş)" sesiyle audio/ klasörüne kaydeder.
// Kullanım (proje klasöründe):  node tools/build-audio.mjs
// Yeni ders/cümle eklendiğinde tekrar çalıştırın; var olan dosyalar atlanır, kullanılmayanlar silinir.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'audio');
const VOICE = process.env.VOICE || 'Yelda (Enhanced)';
const RATE = process.env.RATE || '160';

const ctx = { TextEncoder };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'lessons.js'), 'utf8') + '\n;this.LESSONS = LESSONS;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'phrases.js'), 'utf8') +
  '\n;this.PHRASES = PHRASES; this.audioKey = audioKey; this.allSentences = allSentences;', ctx);

const sentences = ctx.allSentences(ctx.LESSONS);
fs.mkdirSync(outDir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'beren-audio-'));
const keys = new Map(sentences.map((s) => [ctx.audioKey(s), s]));
console.log(`${keys.size} cümle`);

let done = 0, made = 0;
const todo = [...keys];
async function worker() {
  while (todo.length) {
    const [key, text] = todo.shift();
    const out = path.join(outDir, key + '.m4a');
    if (!fs.existsSync(out)) {
      const aiff = path.join(tmp, key + '.aiff');
      await run('say', ['-v', VOICE, '-r', RATE, '-o', aiff, text]);
      await run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '28000', '-c', '1', aiff, out]);
      fs.unlinkSync(aiff);
      made++;
    }
    if (++done % 50 === 0) console.log(`${done}/${keys.size}`);
  }
}
await Promise.all(Array.from({ length: Math.max(2, os.cpus().length - 2) }, worker));

// kullanılmayan dosyaları sil, listeyi yaz
for (const f of fs.readdirSync(outDir)) {
  if (f.endsWith('.m4a') && !keys.has(f.slice(0, -4))) fs.unlinkSync(path.join(outDir, f));
}
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify([...keys.keys()].sort()));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`bitti: ${made} yeni dosya, toplam ${keys.size}`);
