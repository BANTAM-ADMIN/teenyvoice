import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const usage = 'Usage: node render.mjs "Text to speak" output.wav';
const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
  process.exit(0);
}
if (args.length !== 2 || !args[0].trim() || !args[1]) {
  console.error(usage);
  process.exit(1);
}

try {
  // A single-byte read preserves the packed payload, including bytes above 127.
  const html = readFileSync(new URL('./index.html', import.meta.url), 'latin1');
  const engine = html.match(/id="engine">([^<]*)</);
  const assets = html.match(/id="assets" data-packed>([^<]*)</);
  if (!engine || !assets) throw new Error('Missing engine or assets in index.html');

  const code = gunzipSync(Buffer.from(engine[1], 'base64')).toString('utf8');
  const packed = assets[1].replace(/~([\s\S])/g, (_, byte) =>
    String.fromCharCode(byte.charCodeAt(0) ^ 64)
  );
  // Run the same bundled engine that the page starts in its Web Worker.
  const tract = Function(code + '\nreturn Tract;')();
  const voice = await tract.load(new Uint8Array(gunzipSync(Buffer.from(packed, 'latin1'))));
  const blocks = await voice.speak(args[0]);
  if (!blocks.length) throw new Error('The text produced no speech');
  writeFileSync(args[1], tract.wav(blocks), { flag: 'wx' });
} catch (error) {
  console.error(error.code === 'EEXIST' ? 'Output file already exists.' : error.message);
  process.exitCode = 1;
}
