# @quranpedia/api

Quran text, translations, tafsirs and audio in one request. No API key, no sign-up, no dependencies. It works in browsers, Node 18+, Bun, Deno and React Native.

```bash
npm install quranpedia/quranpedia-api-js
```

```js
import { quran } from '@quranpedia/api';

const { data: ayahs, meta } = await quran.surahAyahs(1, { translations: 'en', recitation: 10 });

ayahs[0].text;                 // بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
ayahs[0].translations[0].text; // In the name of Allāh, the Entirely Merciful, the Especially Merciful.
ayahs[0].audio.url;            // the MP3 file of the ayah
meta.translations[0].name_en;  // Saheeh International
```

Every call returns the answer of the API, unchanged: `{ data, meta }`.

| Call | `data` |
| --- | --- |
| `quran.surahs()`, `quran.surah(2)` | the 114 surahs, or one |
| `quran.surahAyahs(2, { from: 1, to: 20 })` | the ayahs of a surah, or a part of it |
| `quran.ayah('2:255', { tafsirs: 'ar' })` | one ayah |
| `quran.ayahs(['2:255', '112:1-4'])` | ayahs from more than one place |
| `quran.randomAyah()` | a random ayah |
| `quran.pageAyahs(604)`, `quran.juzAyahs(30)` | the ayahs of a page or a juz |
| `quran.juzs()` | the juzs, and the start of each hizb and quarter |
| `quran.mushafs()` | the mushafs: Hafs, Warsh, Qalun and four other riwayahs |
| `quran.mushafAyahs('hafs', { translations: 'en' })` | all ayahs of a mushaf in one answer, for an offline app |
| `quran.search('الرحمن')`, `quran.search('mercy', { translation: 'en' })` | the ayahs that have the words |
| `quran.searchRoot('رحم')` | the ayahs that have a word of a root |
| `quran.translations()`, `quran.tafsirs({ language: 'ar' })` | the books for a picker |
| `quran.recitations()` | the reciters with one file for each ayah |
| `quran.recitations({ files: 'surah' })` | the reciters with one file for each surah |
| `quran.reciters()` | the reciters, each with their recitations |
| `quran.surahRecitation(212, 67)` | the file of a surah, with the time of each ayah and word |
| `quran.surahRecitations(212)` | all surahs of a recitation, with the time of each ayah |
| `quran.ayahNumbering('1:1')` | the number of an ayah in the six counting systems |
| `quran.changes('2026-12-25')` | what changed since a date, for an app that keeps the data |
| `quran.get('/ayahs/2:255/books')` | any other path of the API: books, topics, fatwas, grammar of the words |

Every call that returns ayahs takes `translations`, `tafsirs`, `recitation`, `footnotes` and `words`. A juz and a whole mushaf are too long for `tafsirs`. A book that has no text for an ayah is not in the list of that ayah.

`mushaf: 'warsh'` gives the text, the pages and the ayah numbers of another riwayah. Use the `font_woff2_url` of that mushaf, from `quran.mushafs()`.

One search box is enough: when the user submits it, send the words with the `translation` of their language. If that translation does not have an Arabic word, the search continues in the Quran text. `meta.matched_in` says where the words are, and `matched_words` has the positions to highlight in `words(ayah.text)`.

## Show the text

Show `text` unchanged, from right to left, with a font that has all the marks of the mushaf:

```js
import { FONT_URL, withEndMark } from '@quranpedia/api';

document.fonts.add(await new FontFace('Uthmanic Hafs', `url(${FONT_URL})`).load());
element.dir = 'rtl';
element.style.fontFamily = 'Uthmanic Hafs';
element.textContent = withEndMark(ayah); // the text, and the number in the end mark of the mushaf
```

## Show the word that the reciter says

```js
import { quran, partAt } from '@quranpedia/api';

const { data } = await quran.surahRecitation(212, 67);
const audio = new Audio(data.url);

audio.onplay = function follow() {
  const now = audio.currentTime * 1000;
  const ayah = partAt(data.ayahs, now);
  const word = ayah && partAt(ayah.words, now);
  highlight(ayah?.key, word?.position); // your function
  if (!audio.paused) requestAnimationFrame(follow);
};
```

`words(ayah.text)` gives the words of an ayah in the same positions.

## Errors

An error is a `QuranpediaError` with `status`, `code`, `hint`, and a message that says how to correct the request. The client waits and tries again when the API is busy.

- Guide for coding agents: https://api.quranpedia.net/api-docs.md
- OpenAPI: https://api.quranpedia.net/openapi.json

## Terms

This package has the MIT licence. The API is free and open to everyone, for every use except use against Islam. The limit is 300 requests a minute and 50,000 a day for each IP address.
