import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {categories, phrases, dialogs, fastPhrases} from '../data.js';
import {japaneseToHangul} from '../pronunciation.js';

assert.equal(categories.length, 10, 'expected all ten travel categories');
assert.ok(phrases.length >= 300, `expected 300 phrases, got ${phrases.length}`);
assert.equal(new Set(phrases.map(p => p.ja)).size, phrases.length, 'Japanese phrases must be unique');
assert.deepEqual([...new Set(phrases.map(p => p.category))].sort(), categories.map(c => c.id).sort());
for (const category of categories) {
  const count = phrases.filter(p => p.category === category.id).length;
  assert.ok(count >= 20, `${category.id} has too few phrases (${count})`);
}
for (const [index, phrase] of phrases.entries()) {
  for (const field of ['id', 'ja', 'kana', 'zh', 'ko', 'category']) {
    assert.ok(typeof phrase[field] === 'string' && phrase[field].trim(), `phrase ${index + 1} missing ${field}`);
  }
  assert.ok(categories.some(c => c.id === phrase.category), `invalid category on ${phrase.id}`);
  assert.ok(!/\p{Script=Han}/u.test(phrase.kana), `kanji found in kana for ${phrase.id}`);
}
assert.ok(dialogs.length >= 8, 'expected the eight requested travel dialogues');
for (const dialogue of dialogs) {
  assert.ok(dialogue.title.zh && dialogue.title.ko && dialogue.lines.length >= 3, `incomplete dialogue ${dialogue.id}`);
  for (const line of dialogue.lines) {
    assert.ok(line[1] && line[2] && line[3] && line[4], `incomplete line in ${dialogue.id}`);
    assert.ok(!/\p{Script=Han}/u.test(line[2]), `kanji found in dialogue kana for ${dialogue.id}`);
  }
}
for (const phrase of fastPhrases) {
  assert.ok(phrase.ja && phrase.kana && phrase.zh && phrase.ko && phrase.category);
  const canonical = phrases.find(p => p.id === phrase.id);
  assert.ok(canonical, `quick phrase is not in the library: ${phrase.ja}`);
  assert.deepEqual(
    [phrase.ja, phrase.kana, phrase.zh, phrase.ko, phrase.category],
    [canonical.ja, canonical.kana, canonical.zh, canonical.ko, canonical.category],
    `quick phrase must point to the identical library record: ${phrase.ja}`
  );
}
assert.equal(japaneseToHangul('これはいくらですか。'), '코레와이쿠라데스카');
assert.equal(japaneseToHangul('きっぷ'), '킷푸');
assert.equal(japaneseToHangul('にほんご'), '니홍고');
for (const phrase of phrases) assert.ok(japaneseToHangul(phrase.kana), `missing Hangul pronunciation for ${phrase.id}`);

const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
assert.equal(manifest.display, 'standalone', 'PWA must be installable as a standalone app');
assert.ok(manifest.icons.some(icon => icon.sizes === '192x192' && icon.type === 'image/png'));
assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.type === 'image/png'));
const worker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
for (const asset of ['./data.js', './data-extra.js', './pronunciation.js', './pronunciation.css', './icon-192.png', './icon-512.png']) assert.ok(worker.includes(`'${asset}'`) || worker.includes(`'${asset}?rev=`), `offline cache is missing ${asset}`);
assert.ok(worker.includes("new URL('./index.html?rev="), 'offline fallback must respect the GitHub Pages subpath and current asset revision');
assert.ok(manifest.start_url === './' && manifest.scope === './', 'PWA paths must be relative for GitHub Pages');

console.log(`OK: ${phrases.length} unique phrases (${categories.map(c => `${c.id} ${phrases.filter(p => p.category === c.id).length}`).join(', ')}); ${dialogs.length} dialogues; ${fastPhrases.length} quick phrases.`);


