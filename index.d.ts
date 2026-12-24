export interface Ayah {
  /** "surah:ayah", for example "2:255". */
  key: string;
  surah: number;
  /** The number of the ayah in the mushaf of the request. Without `mushaf`, this is the mushaf of Hafs. */
  ayah: number;
  /** Page of the printed mushaf, 1 to 604. */
  page: number;
  juz: number;
  /** 1 to 60. */
  hizb: number;
  /** Quarter of a hizb, 1 to 240. */
  rubu_al_hizb: number;
  /** The mushaf has a mark of sajdah on this ayah. */
  sajdah: boolean;
  /** Quran text. Show it unchanged. */
  text: string;
  /** On the first ayah of a surah: the basmalah that the mushaf prints above it. Show it on its own line, without a number. */
  basmalah?: string;
  /** With a mushaf that is not Hafs: the ayahs of Hafs that have these words, as keys for `ayahs()`. */
  hafs_ayahs?: string;
  /** The page of the ayah on quranpedia.net. */
  url: string;
  /** Present when `words` is requested. */
  words?: Word[];
  /** Present when `translations` is requested. A book that has no text for the ayah is not in the list. */
  translations?: BookText[];
  /** Present when `tafsirs` is requested. */
  tafsirs?: BookText[];
  /** Present when `recitation` is requested. */
  audio?: { recitation: number; url: string };
  /** In a search of the Quran text: the positions of the words to highlight. `words(text)` has the same positions. It is empty when the search found another form of the words. */
  matched_words?: number[];
}

export interface Word {
  /** 1 is the first word. */
  position: number;
  text: string;
  translation_en: string;
  transliteration: string;
}

/** The ten qiraahs have two riwayahs each. */
export type Riwayah =
  | 'qalun' | 'warsh' | 'bazzi' | 'qunbul' | 'duri_an_abu_amr' | 'susi' | 'hisham' | 'ibn_dhakwan' | 'shubah' | 'hafs'
  | 'khalaf_an_hamzah' | 'khallad' | 'abu_al_harith' | 'duri_an_kisai' | 'ibn_wardan' | 'ibn_jammaz' | 'ruways' | 'rawh' | 'ishaq' | 'idris';

export interface Mushaf {
  id: number;
  name_en: string;
  name_ar: string;
  /** Send this code, or the id, as `mushaf`. */
  riwayah: Riwayah;
  qiraah: string;
  numbering: CountingSystem;
  ayah_count: number;
  page_count: number;
  /** The font for the text of this mushaf. */
  font_url: string;
  font_woff2_url: string;
  /** The pages as images, with the place of each ayah on them. */
  svg_zip_url: string | null;
  png_zip_url: string | null;
  text_source_url: string;
  url: string;
}

export interface BookText {
  id: number;
  language: string;
  direction: 'ltr' | 'rtl';
  /** Plain text, not HTML. */
  text: string;
  /** Present when `footnotes` is requested. */
  footnotes?: string | null;
}

export interface Surah {
  surah: number;
  name_ar: string;
  name_en: string;
  /** The meaning of the name, in English. */
  meaning_en: string;
  ayah_count: number;
  first_page: number;
  last_page: number;
  first_juz: number;
  revelation: 'makki' | 'madani' | null;
  revelation_order: number | null;
}

export interface Juz {
  juz: number;
  first_ayah: string;
  last_ayah: string;
  ayah_count: number;
  first_page: number;
  last_page: number;
  /** The first ayah of each of the 8 quarters. A hizb starts at the first and at the fifth. */
  rubu_al_hizbs: string[];
}

export interface Book {
  id: number;
  name_en: string;
  name_ar: string | null;
  author_en: string | null;
  author_ar: string | null;
  language: string;
  language_name: string;
  language_name_ar: string;
  language_name_native: string;
  direction: 'ltr' | 'rtl';
  /** How many of the 6236 ayahs have text in this book. */
  ayah_count: number | null;
  /** The publisher. When it is not null, show its name and version with the text. */
  source: { name: string; key: string; version: string | null; url: string } | null;
}

export interface BookRow extends Book {
  /** The language code alone selects this book. */
  is_default: boolean;
}

export interface Recitation {
  id: number;
  name_ar: string;
  reciter_id: number;
  reciter_en: string | null;
  reciter_ar: string | null;
  style: 'murattal' | 'mujawwad' | 'muallim' | null;
  riwayah: Riwayah;
  /** The count of the ayah numbers in the files or in the times. */
  numbering: CountingSystem;
  /** The mushaf that has these ayah numbers. */
  mushaf_id: number | null;
  /** One MP3 file for each ayah, or for each surah. */
  files: 'ayah' | 'surah';
  /** The same recitation in the other set of files. */
  ayah_files_id: number | null;
  surah_files_id: number | null;
  /** In `recitations()`. Replace `{surah:3}` and `{ayah:3}` with the numbers, with three digits: `002255.mp3`. */
  audio_url_template?: string;
  /** Only with `files: 'surah'`: the surahs that have audio and times. */
  surahs?: number[];
  /** Only with `files: 'surah'`: the surahs that have audio without times. */
  surahs_audio_only?: number[];
}

export interface Reciter {
  id: number;
  name_en: string | null;
  name_ar: string | null;
  url: string;
  recitations: Recitation[];
}

export interface SurahFile {
  surah: number;
  /** One MP3 file of the whole surah. */
  url: string;
  /** Null when there are no times. */
  duration_ms: number | null;
  /** In the order of the recitation. */
  ayahs: { key: string; start_ms: number; end_ms: number }[];
}

export interface SurahRecitation {
  surah: number;
  /** One MP3 file of the whole surah. */
  url: string;
  duration_ms: number | null;
  /** In the order of the recitation. An ayah that the reciter repeats is there two times. */
  ayahs: { key: string; start_ms: number; end_ms: number; words: { position: number; start_ms: number; end_ms: number }[] }[];
}

export type CountingSystem = 'madani_first' | 'madani_last' | 'makki' | 'kufi' | 'basri' | 'dimashqi';

export interface AyahNumbering {
  key: string;
  has_differences: boolean;
  systems: {
    /** `kufi` is the count of Hafs, which every ayah number of the API has. */
    system: CountingSystem;
    name_en: string;
    name_ar: string | null;
    numbers: number[];
    merged_with_previous: boolean;
    merged_with_next: boolean;
  }[];
  disputed_boundaries: {
    position: 'start' | 'internal' | 'end';
    word: string;
    counted_by: CountingSystem[];
    not_counted_by: CountingSystem[];
    sources: { work: string; locator: string | null }[];
  }[];
}

/** What an app that keeps the data has to get again, and what it has to delete. */
export interface Changes {
  changed: {
    mushafs: { mushaf_id: number; surahs: number[] }[];
    book_texts: { book_id: number; surahs: number[] }[];
    books: number[];
    fatwas: number[];
    reflections: number[];
    topics: number[];
  };
  removed: { books: number[]; reflections: number[] };
}

/** The answer of the API, unchanged. */
export interface Answer<Data, Meta = { total: number }> {
  data: Data;
  meta: Meta;
}

/** The books and the recitation of the request, so an app can name them without a second call. */
export interface AyahMeta {
  /** Present when the request names a mushaf. */
  mushaf?: Mushaf;
  /** The credit for the words. Show it when you publish them. Present with `words` and in `searchRoot()`. */
  words?: { name: string; author: string; url: string; license: string };
  translations?: Book[];
  tafsirs?: Book[];
  recitation?: Recitation;
}

export interface SearchMeta extends AyahMeta {
  /** The number of ayahs that match, on all pages. */
  total: number;
  page: number;
  per_page: number;
  last_page: number;
  /** Where the words are. `key` when the query is an ayah key, such as '2:255'. */
  matched_in: 'text' | 'translation' | 'key' | 'root';
  /** The surahs that the query names, such as 'yusuf' or '18'. Usually empty. Show them above the ayahs. */
  surahs: Surah[];
}

type List = string | number | readonly (string | number)[];

export interface MushafOptions {
  /** A riwayah or an id from `mushafs()`: 'warsh', 4. The ayah numbers of the request and of the answer are those of this mushaf. */
  mushaf?: string | number;
}

export interface AyahOptions extends MushafOptions {
  /** Language codes or ids, at most 5: 'en', ['en', 'ur'], 1947. `ayah()` also takes 'all'. */
  translations?: List;
  /** Language codes or ids, at most 5: 'ar', 136. For 50 ayahs or fewer. */
  tafsirs?: List;
  /** An id from `recitations()`. */
  recitation?: number;
  /** Add the footnotes, and keep their marks in the text. */
  footnotes?: boolean;
  /** Add each word with its English translation and its transliteration. For Hafs only. */
  words?: boolean;
}

export interface MushafAyahsOptions {
  /** One language code or id. */
  translations?: string | number;
  footnotes?: boolean;
}

export interface RecitationOptions {
  /** One MP3 file for each ayah, or for each surah. The default is 'ayah'. */
  files?: 'ayah' | 'surah';
  /** The default is 'hafs'. */
  riwayah?: Riwayah;
  /** With `files: 'surah'`: 'any' adds the recitations that have audio without times. */
  timings?: 'required' | 'any';
}

export interface SearchOptions extends AyahOptions {
  /** Search in this translation: a language code or an id. An Arabic query that it does not have is searched in the Quran text. */
  translation?: string | number;
  page?: number;
  per_page?: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
}

type AyahKey = `${number}:${number}`;
type AyahList = Promise<Answer<Ayah[], AyahMeta & { total: number }>>;

type QuranList<Row> = Promise<Answer<Row[], { total: number; mushaf?: Mushaf }>>;

export interface Client {
  /** Any other path of the API: `get('/books/136')`. The paths are in https://api.quranpedia.net/openapi.json. */
  get<Body = Answer<unknown, unknown>>(path: string, params?: Record<string, List | boolean | null | undefined>, request?: RequestOptions): Promise<Body>;
  surahs(options?: MushafOptions, request?: RequestOptions): QuranList<Surah>;
  surah(surah: number, options?: MushafOptions, request?: RequestOptions): Promise<Pick<Answer<Surah>, 'data'>>;
  surahAyahs(surah: number, options?: AyahOptions & { from?: number; to?: number }, request?: RequestOptions): AyahList;
  ayah(key: AyahKey, options?: AyahOptions, request?: RequestOptions): Promise<Answer<Ayah, AyahMeta>>;
  /** At most 300 ayahs, in the order of the keys: '2:255,112:1-4' or ['2:255', '112:1-4']. */
  ayahs(keys: string | readonly string[], options?: AyahOptions, request?: RequestOptions): AyahList;
  randomAyah(options?: AyahOptions, request?: RequestOptions): Promise<Answer<Ayah, AyahMeta>>;
  ayahNumbering(key: AyahKey, request?: RequestOptions): Promise<Pick<Answer<AyahNumbering>, 'data'>>;
  juzs(options?: MushafOptions, request?: RequestOptions): QuranList<Juz>;
  juzAyahs(juz: number, options?: Omit<AyahOptions, 'tafsirs'>, request?: RequestOptions): AyahList;
  pageAyahs(page: number, options?: AyahOptions, request?: RequestOptions): AyahList;
  /** One mushaf for each riwayah that has a text. */
  mushafs(request?: RequestOptions): Promise<Answer<Mushaf[]>>;
  /** All ayahs of a mushaf in one answer, for an app that works offline. */
  mushafAyahs(mushaf: string | number, options?: MushafAyahsOptions, request?: RequestOptions): AyahList;
  search(q: string, options?: SearchOptions, request?: RequestOptions): Promise<Answer<Ayah[], SearchMeta>>;
  /** The ayahs that have a word of this Arabic root. */
  searchRoot(root: string, options?: Omit<SearchOptions, 'translation'>, request?: RequestOptions): Promise<Answer<Ayah[], SearchMeta>>;
  translations(options?: { language?: string }, request?: RequestOptions): Promise<Answer<BookRow[]>>;
  tafsirs(options?: { language?: string }, request?: RequestOptions): Promise<Answer<BookRow[]>>;
  /** One MP3 file for each ayah. With `files: 'surah'`: one file for each surah, for `surahRecitation()`. */
  recitations(options?: RecitationOptions, request?: RequestOptions): Promise<Answer<Recitation[]>>;
  /** The reciters, each with their recitations. */
  reciters(options?: { riwayah?: Riwayah }, request?: RequestOptions): Promise<Answer<Reciter[]>>;
  surahRecitation(recitation: number, surah: number, request?: RequestOptions): Promise<Answer<SurahRecitation, { recitation: Recitation }>>;
  /** All surahs of a recitation, with the time of each ayah and without the words. */
  surahRecitations(recitation: number, request?: RequestOptions): Promise<Answer<SurahFile[], { total: number; recitation: Recitation }>>;
  /** What changed since a date: '2026-12-25'. */
  changes(since: string, request?: RequestOptions): Promise<Answer<Changes, { since: string; until: string }>>;
}

export class QuranpediaError extends Error {
  status: number;
  /** For the program, for example 'ayah_not_found' or 'unknown_translation'. */
  code: string;
  /** How to correct the request. It is also a part of `message`. */
  hint?: string;
}

export function createClient(options?: { baseUrl?: string; fetch?: typeof fetch; retries?: number }): Client;

export const quran: Client;

/** A font that has all the marks of `text`. The `.ttf` for mobile apps has the same address. */
export const FONT_URL: string;

/** The text of the ayah and its number in the end mark of the mushaf. The font of `FONT_URL` draws it. */
export function withEndMark(ayah: Pick<Ayah, 'text' | 'ayah'>): string;

/** The words of a text. Word 1 is the first one, as in the word times of a recitation. */
export function words(text: string): string[];

/** The ayah or the word of a `SurahRecitation` that the reciter says at this time. Before the first one, it is undefined. */
export function partAt<Part extends { start_ms: number }>(parts: readonly Part[], ms: number): Part | undefined;
