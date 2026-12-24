import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createClient, partAt, QuranpediaError, withEndMark, words } from '../index.js';

const answer = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers });

function fake(...answers) {
  const urls = [];
  return { urls, fetch: async (url) => (urls.push(url), answers.shift()) };
}

test('builds the URL from the options', async () => {
  const { urls, fetch } = fake(answer(200, { data: [] }));
  await createClient({ fetch }).surahAyahs(2, { translations: ['en', 1947], footnotes: true, from: 1, to: undefined });
  assert.equal(urls[0], 'https://api.quranpedia.net/v2/surahs/2/ayahs?translations=en%2C1947&footnotes=1&from=1');
});

test('joins the keys of a list', async () => {
  const { urls, fetch } = fake(answer(200, { data: [] }));
  await createClient({ fetch }).ayahs(['2:255', '112:1-4'], { recitation: 10 });
  assert.equal(urls[0], 'https://api.quranpedia.net/v2/ayahs?keys=2%3A255%2C112%3A1-4&recitation=10');
});

test('the calls for a mushaf, a root and any other path', async () => {
  const { urls, fetch } = fake(...Array.from({ length: 5 }, () => answer(200, { data: [] })));
  const quran = createClient({ fetch });
  await quran.surahs({ mushaf: 'warsh' });
  await quran.surahs();
  await quran.mushafAyahs(4, { translations: 'en' });
  await quran.searchRoot('abc', { page: 2 });
  await quran.get('/books', { language: 'en', author: undefined });
  assert.deepEqual(urls.map((url) => url.replace('https://api.quranpedia.net/v2', '')), ['/surahs?mushaf=warsh', '/surahs', '/mushafs/4/ayahs?translations=en', '/search?root=abc&page=2', '/books?language=en']);
});

test('returns the answer unchanged', async () => {
  const body = { data: { key: '1:1' }, meta: { translations: [{ id: 1947 }] } };
  assert.deepEqual(await createClient({ fetch: fake(answer(200, body)).fetch }).ayah('1:1'), body);
});

test('the helpers for the text', () => {
  assert.equal(withEndMark({ text: 'كلمة', ayah: 286 }), 'كلمة \u06DD٢٨٦');
  assert.deepEqual(words('۞ واحد اثنان ۞ ثلاثة'), ['واحد', 'اثنان', 'ثلاثة']);
});

test('finds the word that the reciter says', () => {
  const parts = [{ position: 1, start_ms: 500, end_ms: 1200 }, { position: 2, start_ms: 1000, end_ms: 1800 }, { position: 3, start_ms: 2500, end_ms: 3000 }];
  const at = (ms) => partAt(parts, ms)?.position;
  assert.equal(at(499), undefined);
  assert.equal(at(500), 1);
  assert.equal(at(1100), 2, 'words can overlap');
  assert.equal(at(2000), 2, 'a pause keeps the last word');
  assert.equal(at(9000), 3);
});

test('an error carries the code and the hint, and is not tried again', async () => {
  const { urls, fetch } = fake(answer(404, { error: { status: 404, code: 'ayah_not_found', message: 'There is no ayah 2:300.', hint: 'See /v2/surahs.' } }));
  await assert.rejects(createClient({ fetch }).ayah('2:300'), (error) => error instanceof QuranpediaError && error.code === 'ayah_not_found' && error.message.endsWith('See /v2/surahs.'));
  assert.equal(urls.length, 1);
});

test('waits and tries again on 429', async () => {
  const { urls, fetch } = fake(answer(429, {}, { 'Retry-After': '1' }), answer(200, { data: { key: '1:1' } }));
  assert.deepEqual(await createClient({ fetch }).ayah('1:1'), { data: { key: '1:1' } });
  assert.equal(urls.length, 2);
});

test('stops at once when the daily limit is reached', async () => {
  const { urls, fetch } = fake(answer(429, { error: { status: 429, code: 'too_many_requests', message: 'Use the dumps.', hint: null } }, { 'Retry-After': '40000' }));
  await assert.rejects(createClient({ fetch }).surahs(), { status: 429, code: 'too_many_requests', message: 'Use the dumps.' });
  assert.equal(urls.length, 1);
});

test('an aborted wait stops', async () => {
  const { fetch } = fake(answer(503, null, { 'Retry-After': '30' }));
  await assert.rejects(createClient({ fetch }).surahs({}, { signal: AbortSignal.timeout(50) }), { name: 'TimeoutError' });
});

test('against a real server', { skip: !process.env.QURANPEDIA_URL }, async () => {
  const quran = createClient({ baseUrl: process.env.QURANPEDIA_URL });

  const surah = await quran.surahAyahs(112, { translations: 'en', recitation: 10 });
  assert.equal(surah.data.length, 4);
  assert.match(surah.data[3].audio.url, /112004\.mp3$/);
  assert.equal(surah.meta.translations[0].id, surah.data[0].translations[0].id);

  assert.equal((await quran.ayah('2:255', { tafsirs: 'ar' })).data.tafsirs.length, 1);
  assert.deepEqual((await quran.ayahs(['2:255', '112:1-2'])).data.map((ayah) => ayah.key), ['2:255', '112:1', '112:2']);
  assert.match((await quran.randomAyah()).data.key, /^\d+:\d+$/);
  assert.equal((await quran.surahs()).data.length, 114);
  assert.equal((await quran.surah(2)).data.ayah_count, 286);
  assert.equal((await quran.pageAyahs(604)).data[0].key, '112:1');
  assert.equal((await quran.juzAyahs(30)).data[0].key, '78:1');
  assert.equal((await quran.juzs()).data.reduce((sum, juz) => sum + juz.ayah_count, 0), 6236);
  assert.deepEqual((await quran.ayahNumbering('1:1')).data.systems.map((system) => system.name_en), ['First Madani', 'Last Madani', 'Makki', 'Kufi', 'Basri', 'Dimashqi']);

  const mercy = await quran.search('mercy', { translation: 'en', per_page: 2 });
  assert.ok(mercy.meta.total > 2);
  assert.equal(mercy.meta.matched_in, 'translation');
  assert.equal((await quran.search('الرحمن', { translation: 'en' })).meta.matched_in, 'text');
  assert.equal((await quran.search('2:255')).data[0].key, '2:255');
  assert.ok((await quran.translations({ language: 'en' })).data.some((book) => book.is_default));
  assert.ok((await quran.tafsirs()).data.length);

  assert.equal((await quran.mushafs()).data[0].riwayah, 'hafs');
  const warsh = await quran.surahAyahs(1, { mushaf: 'warsh', translations: 'en' });
  assert.equal(warsh.meta.mushaf.riwayah, 'warsh');
  assert.equal(warsh.data[0].hafs_ayahs, '1:2');
  assert.equal((await quran.mushafAyahs('hafs')).data.length, 6236);
  assert.deepEqual((await quran.ayah('112:1', { words: true })).data.words.map((word) => word.text), words((await quran.ayah('112:1')).data.text));

  const [found] = (await quran.search('الرحمن')).data;
  assert.ok(found.matched_words.every((position) => words(found.text)[position - 1]));
  assert.equal((await quran.searchRoot('رحم')).meta.matched_in, 'root');
  assert.ok((await quran.changes('2026-12-01')).data.changed.books);
  assert.ok((await quran.get('/ayahs/2:255/books')).data.length);

  const reciter = (await quran.recitations({ files: 'surah' })).data.find((recitation) => recitation.surahs.includes(67));
  assert.equal((await quran.reciters()).data.find((row) => row.id === reciter.reciter_id).name_en, reciter.reciter_en);
  assert.equal((await quran.surahRecitations(reciter.id)).data.find((file) => file.surah === 67).ayahs[0].key, '67:1');
  const { data: recitation } = await quran.surahRecitation(reciter.id, 67);
  const first = recitation.ayahs.find((ayah) => ayah.key === '67:1');
  assert.equal(first.words.at(-1).position, words((await quran.ayah('67:1')).data.text).length);
  assert.equal(partAt(recitation.ayahs, first.start_ms).key, '67:1');

  await assert.rejects(quran.ayah('2:300'), { status: 404, code: 'ayah_not_found' });
});
