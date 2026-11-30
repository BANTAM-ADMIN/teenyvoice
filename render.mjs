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
  function section(id) {
    const tag = 'id="' + id + '">';
    const start = html.indexOf(tag);
    const end = html.indexOf('</script>', start + tag.length);
    if (start < 0 || end < 0) throw new Error('Missing ' + id + ' in index.html');
    return html.slice(start + tag.length, end);
  }
  // Use the browser's byte decoder and weight layout as well as its voice engine.
  const { unstuff, restoreWeights } = Function(section('codec') + '\nreturn {unstuff, restoreWeights};')();
  function inflate(id) {
    return gunzipSync(unstuff(Buffer.from(section(id), 'latin1')));
  }
  const code = inflate('engine').toString('utf8');
  const tract = Function(code + '\nreturn Tract;')();
  const voice = await tract.load(restoreWeights(new Uint8Array(inflate('assets'))));
  const blocks = await voice.speak(args[0]);
  if (!blocks.length) throw new Error('The text produced no speech');
  writeFileSync(args[1], tract.wav(blocks), { flag: 'wx' });
} catch (error) {
  console.error(error.code === 'EEXIST' ? 'Output file already exists.' : error.message);
  process.exitCode = 1;
}
