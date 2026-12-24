export interface Ayah {
  /** "surah:ayah", for example "2:255". */
  key: string;
  surah: number;
  /** The number of the ayah in the riwayah of Hafs. */
  ayah: number;
  /** Page of the Madinah mushaf, 1 to 604. */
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
  /** The page of the ayah on quranpedia.net. */
  url: string;
  /** Present when `translations` is requested. A book that has no text for the ayah is not in the list. */
  translations?: BookText[];
  /** Present when `tafsirs` is requested. */
  tafsirs?: BookText[];
  /** Present when `recitation` is requested. */
  audio?: { recitation: number; url: string };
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
  reciter_en: string | null;
  reciter_ar: string | null;
  style: 'murattal' | 'mujawwad' | 'muallim' | null;
  riwayah: 'hafs';
  /** In `recitations()`. Replace `{surah:3}` and `{ayah:3}` with the numbers, with three digits: `002255.mp3`. */
  audio_url_template?: string;
  /** Only with `files: 'surah'`: the surahs that have audio and times. */
  surahs?: number[];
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

/** The answer of the API, unchanged. */
export interface Answer<Data, Meta = { total: number }> {
  data: Data;
  meta: Meta;
}

/** The books and the recitation of the request, so an app can name them without a second call. */
export interface AyahMeta {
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
  matched_in: 'text' | 'translation' | 'key';
}

type List = string | number | readonly (string | number)[];

export interface AyahOptions {
  /** Language codes or ids, at most 5: 'en', ['en', 'ur'], 1947. */
  translations?: List;
  /** Language codes or ids, at most 5: 'ar', 136. For 50 ayahs or fewer. */
  tafsirs?: List;
  /** An id from `recitations()`. */
  recitation?: number;
  /** Add the footnotes, and keep their marks in the text. */
  footnotes?: boolean;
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

export interface Client {
  surahs(request?: RequestOptions): Promise<Answer<Surah[]>>;
  surah(surah: number, request?: RequestOptions): Promise<Pick<Answer<Surah>, 'data'>>;
  surahAyahs(surah: number, options?: AyahOptions & { from?: number; to?: number }, request?: RequestOptions): AyahList;
  ayah(key: AyahKey, options?: AyahOptions, request?: RequestOptions): Promise<Answer<Ayah, AyahMeta>>;
  /** At most 300 ayahs, in the order of the keys: '2:255,112:1-4' or ['2:255', '112:1-4']. */
  ayahs(keys: string | readonly string[], options?: AyahOptions, request?: RequestOptions): AyahList;
  randomAyah(options?: AyahOptions, request?: RequestOptions): Promise<Answer<Ayah, AyahMeta>>;
  ayahNumbering(key: AyahKey, request?: RequestOptions): Promise<Pick<Answer<AyahNumbering>, 'data'>>;
  juzs(request?: RequestOptions): Promise<Answer<Juz[]>>;
  juzAyahs(juz: number, options?: Omit<AyahOptions, 'tafsirs'>, request?: RequestOptions): AyahList;
  pageAyahs(page: number, options?: AyahOptions, request?: RequestOptions): AyahList;
  search(q: string, options?: SearchOptions, request?: RequestOptions): Promise<Answer<Ayah[], SearchMeta>>;
  translations(options?: { language?: string }, request?: RequestOptions): Promise<Answer<BookRow[]>>;
  tafsirs(options?: { language?: string }, request?: RequestOptions): Promise<Answer<BookRow[]>>;
  /** One MP3 file for each ayah. With `files: 'surah'`: one file for each surah, for `surahRecitation()`. */
  recitations(options?: { files?: 'ayah' | 'surah' }, request?: RequestOptions): Promise<Answer<Recitation[]>>;
  surahRecitation(recitation: number, surah: number, request?: RequestOptions): Promise<Answer<SurahRecitation, { recitation: Recitation }>>;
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
