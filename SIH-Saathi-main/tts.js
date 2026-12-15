import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const MAC_VOICES = { hi: 'Lekha', en: 'Rishi' };

export function createLocalTts({ platform = process.platform, run = execFileAsync } = {}) {
  const probed = new Map();

  async function synthesizeMac(text, language) {
    const voice = MAC_VOICES[language];
    if (!voice) throw Object.assign(Error('Unsupported language for speech.'), { status: 400 });
    const dir = await mkdtemp(path.join(os.tmpdir(), 'saathi-tts-'));
    const aiff = path.join(dir, 'speech.aiff');
    const wav = path.join(dir, 'speech.wav');
    try {
      await run('/usr/bin/say', ['-v', voice, '-o', aiff, text], { timeout: 15000 });
      await run('/usr/bin/afconvert', ['-f', 'WAVE', '-d', 'LEI16', aiff, wav], { timeout: 15000 });
      const info = await stat(wav);
      if (info.size <= 4096) throw Object.assign(Error('Local speech voice produced empty audio.'), { status: 503 });
      return await readFile(wav);
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  }

  async function available(language) {
    if (platform !== 'darwin' || !MAC_VOICES[language]) return false;
    if (probed.has(language)) return probed.get(language);
    try {
      const sample = language === 'hi' ? 'नमस्ते।' : 'Hello.';
      await synthesizeMac(sample, language);
      probed.set(language, true);
      return true;
    } catch {
      probed.set(language, false);
      return false;
    }
  }

  async function synthesize(text, language) {
    if (platform !== 'darwin' || !MAC_VOICES[language]) {
      throw Object.assign(Error('Local speech synthesis is unavailable.'), { status: 503 });
    }
    return synthesizeMac(text, language);
  }

  return { available, synthesize };
}
