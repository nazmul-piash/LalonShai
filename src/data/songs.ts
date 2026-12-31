import rawData from './songs.json';

export type CategoryKey =
  | 'দেহতত্ত্ব'
  | 'মনের মানুষ ও আত্মতত্ত্ব'
  | 'গুরুতত্ত্ব'
  | 'জাতপাত ও মানবতা'
  | 'বাহাস'
  | 'মৃত্যু ও জন্মান্তর'
  | 'বৈষ্ণবভাবাপন্ন';

export type SymbolKey =
  | 'পাখি'
  | 'খাঁচা'
  | 'চাঁদ'
  | 'নদী'
  | 'আরশিনগর'
  | 'মীন'
  | 'ঘর'
  | 'ফুল';

export type BookSection =
  | 'প্রথম ভাগ: বাউল গান'
  | 'দ্বিতীয় ভাগ: বৈষ্ণবভাবাপন্ন গান';

export interface ArchivalSong {
  id: string;
  songNumber: number;
  songNumberLabel: string;
  printedPage: string;
  bookSection: BookSection;
  title: string;
  lyrics: string;
  variants: string[];
  draftReflection: string;
  categories: CategoryKey[];
  symbols: SymbolKey[];
  isPopular: boolean;
  sourceNote: string;
  sourceUrl: string;
  archiveUrl: string;
  duplicateOf: string | null;
  verificationFlag: {
    status: 'verified' | 'needs_check';
    note?: string;
  };
  plateImage?: {
    src: string;
    alt: string;
    caption: string;
  };
}

export interface CategoryMeta {
  key: CategoryKey;
  indexLabel: string;
  description: string;
}

export const ARCHIVE_IMAGES = {
  heroEktara: '/src/assets/images/lalon_hero_ektara_1798697935304.jpg',
  manuscriptPlate: '/src/assets/images/lalon_manuscript_plate_1798697934740.jpg',
  riverArshinagar: '/src/assets/images/bengal_river_arshinagar_1798697935190.jpg',
} as const;

export const EDITION_INFO = rawData.edition;
export const ARCHIVAL_SONGS = rawData.songs as ArchivalSong[];

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'দেহতত্ত্ব',
    indexLabel: '০১',
    description: 'শরীরই ঘর বা খাঁচা, ভেতরে অচেনা কিছুর বাস।',
  },
  {
    key: 'মনের মানুষ ও আত্মতত্ত্ব',
    indexLabel: '০২',
    description: 'নিজের ভেতরে নিজেকে চেনা ও পড়শীর সন্ধান।',
  },
  {
    key: 'গুরুতত্ত্ব',
    indexLabel: '০৩',
    description: 'মুরশিদ, সিরাজ সাঁই ও গুরুর পথনির্দেশ।',
  },
  {
    key: 'জাতপাত ও মানবতা',
    indexLabel: '০৪',
    description: 'মানুষই সত্য, জাত-ধর্মের ভেদাভেদের কোনো রূপ নেই।',
  },
  {
    key: 'বাহাস',
    indexLabel: '০৫',
    description: 'ধর্মীয় আচার, শাস্ত্র, কাশী ও মক্কা নিয়ে তর্ক ও প্রশ্ন।',
  },
  {
    key: 'মৃত্যু ও জন্মান্তর',
    indexLabel: '০৬',
    description: 'কাঁচা বাঁশের খাঁচা খসে পড়া ও আসা-যাওয়ার খেলা।',
  },
  {
    key: 'বৈষ্ণবভাবাপন্ন',
    indexLabel: '০৭',
    description: 'লালন-গীতিকার দ্বিতীয় ভাগ: রাধাকৃষ্ণ ও গৌরাঙ্গলীলার পদ (পূর্ণ সংকলনে যুক্ত হবে)।',
  },
];

export const SYMBOLS: SymbolKey[] = [
  'পাখি',
  'খাঁচা',
  'চাঁদ',
  'নদী',
  'আরশিনগর',
  'মীন',
  'ঘর',
  'ফুল',
];

export const BOOK_SECTIONS: BookSection[] = [
  'প্রথম ভাগ: বাউল গান',
  'দ্বিতীয় ভাগ: বৈষ্ণবভাবাপন্ন গান',
];
