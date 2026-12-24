const BASE_URL = 'https://api.quranpedia.net/v2';

/** A font that has all the marks of `text`. The `.ttf` for mobile apps has the same address. */
export const FONT_URL = 'https://api.quranpedia.net/fonts/uthmanic-hafs.woff2';

/** A longer wait means that the daily limit is reached, so a retry is useless. */
const MAX_WAIT_SECONDS = 60;

export class QuranpediaError extends Error {
  constructor(status, body) {
    const error = typeof body?.error === 'object' && body.error !== null ? body.error : {};
    super([error.message ?? body?.message ?? `The Quranpedia API answered ${status}.`, error.hint].filter(Boolean).join(' '));
    this.name = 'QuranpediaError';
    this.status = status;
    this.code = error.code ?? (status === 429 ? 'too_many_requests' : 'http_error');
    this.hint = error.hint;
  }
}

export function createClient({ baseUrl = BASE_URL, fetch: request = (...args) => globalThis.fetch(...args), retries = 2 } = {}) {
  async function get(path, params = {}, { signal } = {}) {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === false) continue;
      query.set(name, Array.isArray(value) ? value.join(',') : value === true ? '1' : String(value));
    }
    const url = `${baseUrl}${path}${query.size ? `?${query}` : ''}`;

    for (let attempt = 0; ; attempt++) {
      const response = await request(url, { headers: { Accept: 'application/json' }, signal });
      if (response.ok) return response.json();

      const wait = Number(response.headers.get('Retry-After')) || 2 ** attempt;
      const canRetry = (response.status === 429 || response.status >= 500) && attempt < retries && wait <= MAX_WAIT_SECONDS;
      if (!canRetry) throw new QuranpediaError(response.status, await response.json().catch(() => null));

      await pause(wait * 1000, signal);
    }
  }

  return {
    get,
    surahs: (options, request) => get('/surahs', options, request),
    surah: (surah, options, request) => get(`/surahs/${surah}`, options, request),
    surahAyahs: (surah, options, request) => get(`/surahs/${surah}/ayahs`, options, request),
    ayah: (key, options, request) => get(`/ayahs/${key}`, options, request),
    ayahs: (keys, options, request) => get('/ayahs', { keys, ...options }, request),
    randomAyah: (options, request) => get('/ayahs/random', options, request),
    ayahNumbering: (key, request) => get(`/ayahs/${key}/numbering`, {}, request),
    juzs: (options, request) => get('/juzs', options, request),
    juzAyahs: (juz, options, request) => get(`/juzs/${juz}/ayahs`, options, request),
    pageAyahs: (page, options, request) => get(`/pages/${page}/ayahs`, options, request),
    mushafs: (request) => get('/mushafs', {}, request),
    mushafAyahs: (mushaf, options, request) => get(`/mushafs/${mushaf}/ayahs`, options, request),
    search: (q, options, request) => get('/search', { q, ...options }, request),
    searchRoot: (root, options, request) => get('/search', { root, ...options }, request),
    translations: (options, request) => get('/translations', options, request),
    tafsirs: (options, request) => get('/tafsirs', options, request),
    recitations: (options, request) => get('/recitations', options, request),
    reciters: (options, request) => get('/reciters', options, request),
    surahRecitation: (recitation, surah, request) => get(`/recitations/${recitation}/surahs/${surah}`, {}, request),
    surahRecitations: (recitation, request) => get(`/recitations/${recitation}/surahs`, {}, request),
    changes: (since, request) => get('/changes', { since }, request),
  };
}

export const quran = createClient();

/** The text of the ayah and its number in the end mark of the mushaf. The font of `FONT_URL` draws it. */
export const withEndMark = ({ text, ayah }) => `${text} \u06DD${String(ayah).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[digit])}`;

/** The words of a text. Word 1 is the first one, as in the word times of a recitation. */
export const words = (text) => text.split(' ').filter((word) => word !== '۞');

/** The last ayah or word that has started. Words can overlap, and there can be a pause between ayahs. */
export const partAt = (parts, ms) => parts.findLast((part) => ms >= part.start_ms);

function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
