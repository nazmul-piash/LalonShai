import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Sun,
  Moon,
  BookOpen,
  ExternalLink,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  ARCHIVAL_SONGS,
  ARCHIVE_IMAGES,
  BOOK_SECTIONS,
  CATEGORIES,
  EDITION_INFO,
  SYMBOLS,
  ArchivalSong,
  BookSection,
  CategoryKey,
  SymbolKey,
} from './data/songs';
import { TopBar } from './components/TopBar';
import { ArchivalImage } from './components/ArchivalImage';
import { SongReader, FontScale } from './components/SongReader';
import { SavedDrawer } from './components/SavedDrawer';

type DiscoveryTab = 'categories' | 'symbols' | 'popular' | 'index';
type ReaderMode = 'focused' | 'broadsheet';

const STORAGE_SAVED_KEY = 'lalon_archive_saved_ids_v2';
const STORAGE_NOTES_KEY = 'lalon_archive_personal_notes_v2';
const STORAGE_THEME_KEY = 'lalon_archive_theme_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('categories');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<SymbolKey | null>(null);
  const [selectedSection, setSelectedSection] = useState<BookSection | null>(null);
  const [popularOnly, setPopularOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSongId, setActiveSongId] = useState<string>(ARCHIVAL_SONGS[0].id);
  const [readerMode, setReaderMode] = useState<ReaderMode>('focused');
  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [personalNotes, setPersonalNotes] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTES_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(personalNotes));
    } catch {
      // Ignore storage errors
    }
  }, [personalNotes]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      map[cat.key] = ARCHIVAL_SONGS.filter((s) => s.categories.includes(cat.key)).length;
    }
    return map;
  }, []);

  const symbolCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const sym of SYMBOLS) {
      map[sym] = ARCHIVAL_SONGS.filter((s) => s.symbols.includes(sym)).length;
    }
    return map;
  }, []);

  const popularSongs = useMemo(
    () => ARCHIVAL_SONGS.filter((s) => s.isPopular),
    []
  );

  const filteredSongs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ARCHIVAL_SONGS.filter((song) => {
      if (selectedCategory && !song.categories.includes(selectedCategory)) return false;
      if (selectedSymbol && !song.symbols.includes(selectedSymbol)) return false;
      if (selectedSection && song.bookSection !== selectedSection) return false;
      if (popularOnly && !song.isPopular) return false;
      if (!query) return true;
      return (
        song.title.toLowerCase().includes(query) ||
        song.lyrics.toLowerCase().includes(query) ||
        song.draftReflection.toLowerCase().includes(query) ||
        song.categories.some((c) => c.toLowerCase().includes(query)) ||
        song.symbols.some((s) => s.toLowerCase().includes(query)) ||
        String(song.songNumber).includes(query)
      );
    });
  }, [selectedCategory, selectedSymbol, selectedSection, popularOnly, searchQuery]);

  useEffect(() => {
    if (filteredSongs.length > 0 && !filteredSongs.some((s) => s.id === activeSongId)) {
      setActiveSongId(filteredSongs[0].id);
    }
  }, [filteredSongs, activeSongId]);

  const activeIndex = useMemo(() => {
    const idx = filteredSongs.findIndex((s) => s.id === activeSongId);
    return idx >= 0 ? idx : 0;
  }, [filteredSongs, activeSongId]);

  const activeSong = filteredSongs[activeIndex] ?? null;

  const getRelatedSongs = (song: ArchivalSong): ArchivalSong[] => {
    return ARCHIVAL_SONGS.filter(
      (other) =>
        other.id !== song.id &&
        (other.categories.some((c) => song.categories.includes(c)) ||
          other.symbols.some((s) => song.symbols.includes(s)))
    ).slice(0, 4);
  };

  const savedSongs = useMemo(
    () => ARCHIVAL_SONGS.filter((song) => savedIds.includes(song.id)),
    [savedIds]
  );

  const flaggedSongs = useMemo(
    () => ARCHIVAL_SONGS.filter((s) => s.verificationFlag.status === 'needs_check'),
    []
  );

  const hasActiveFilter = Boolean(
    selectedCategory || selectedSymbol || selectedSection || popularOnly || searchQuery.trim()
  );

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setSelectedSymbol(null);
    setSelectedSection(null);
    setPopularOnly(false);
    setSearchQuery('');
  };

  const handleSelectCategory = (cat: CategoryKey) => {
    setSelectedCategory((prev) => (prev === cat ? null : cat));
    setSelectedSymbol(null);
    setPopularOnly(false);
    setActiveTab('categories');
    document.getElementById('reader')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectSymbol = (sym: SymbolKey) => {
    setSelectedSymbol((prev) => (prev === sym ? null : sym));
    setSelectedCategory(null);
    setPopularOnly(false);
    setActiveTab('symbols');
    document.getElementById('reader')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectSongJump = (songId: string) => {
    clearAllFilters();
    setActiveSongId(songId);
    setReaderMode('focused');
    document.getElementById('reader')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleSaveSong = (songId: string) => {
    setSavedIds((prev) =>
      prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
    );
  };

  const handleSaveNote = (songId: string, note: string) => {
    setPersonalNotes((prev) => ({
      ...prev,
      [songId]: note,
    }));
  };

  const handlePrevSong = () => {
    if (filteredSongs.length <= 1) return;
    const prevIdx = (activeIndex - 1 + filteredSongs.length) % filteredSongs.length;
    setActiveSongId(filteredSongs[prevIdx].id);
  };

  const handleNextSong = () => {
    if (filteredSongs.length <= 1) return;
    const nextIdx = (activeIndex + 1) % filteredSongs.length;
    setActiveSongId(filteredSongs[nextIdx].id);
  };

  const discoveryTabs: { key: DiscoveryTab; label: string }[] = [
    { key: 'categories', label: '১. বিষয় ধরে' },
    { key: 'symbols', label: '২. প্রতীক ধরে' },
    { key: 'popular', label: '৩. জনপ্রিয় গান' },
    { key: 'index', label: '৪. সূচিপত্র ও ভাগ' },
  ];

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FBF8F2] dark:bg-[#171411] text-[#1F1A14] dark:text-[#F4EFE6] transition-colors duration-200"
    >
      <TopBar savedCount={savedIds.length} onOpenSaved={() => setSavedDrawerOpen(true)} />

      <main>
        {/* Institutional Hero + Top Search Bar */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Hero Left Column */}
            <div className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-medium text-[#6E5F4D] dark:text-[#A99B89] tracking-wide">
                  {EDITION_INFO.title} · {EDITION_INFO.year} · নমুনা সংকলন
                </p>

                <h1 className="mt-3 font-serif text-[2.35rem] sm:text-[3.1rem] lg:text-[3.4rem] font-bold tracking-tight leading-[1.16] text-[#1F1A14] dark:text-[#F4EFE6] headline-balance">
                  লালন আর্কাইভ
                </h1>

                <p className="mt-3 font-serif text-lg sm:text-xl text-[#7A4E24] dark:text-[#D5A372]">
                  গানের কথা · বাউল ভাব · প্রামাণ্য সোর্স
                </p>

                <p className="mt-4 text-base text-[#4A3F33] dark:text-[#CFC3B4] leading-[1.78] max-w-[54ch]">
                  ১৯৫৮ সালে কলকাতা বিশ্ববিদ্যালয় থেকে ডক্টর মতিলাল দাশ ও পীযূষকান্তি মহাপাত্রের সম্পাদনায় প্রকাশিত ‘লালন-গীতিকা’ (মোট ৪৬২টি গান) অবলম্বনে এই নমুনা পাঠকক্ষ। এখানে প্রতিটি গানের মূল পাঠ, চলিত গ্রাম্য বাংলায় ভাবের খসড়া এবং মূল বইয়ের সূত্র আলাদা করে রাখা হয়েছে।
                </p>
              </div>

              {/* Prominent Top Search Input */}
              <div className="mt-7">
                <label htmlFor="archive-top-search" className="sr-only">
                  গানের যেকোনো শব্দ লিখুন
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#7A6A55] dark:text-[#9E8F7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="archive-top-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="গানের যেকোনো শব্দ লিখুন (যেমন: খাঁচা, পড়শী, চাঁদ, জাত)..."
                    className="w-full min-h-[46px] pl-10 pr-10 py-2.5 text-sm sm:text-base rounded-md border border-[#D8CCB8] dark:border-[#3A3127] bg-[#FFFFFF] dark:bg-[#1E1A15] text-[#1F1A14] dark:text-[#F4EFE6] placeholder:text-[#8C7B68] focus:outline-none focus:border-[#7A4E24] dark:focus:border-[#C89B6E]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="অনুসন্ধান মুছুন"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6A55] hover:text-[#1F1A14] dark:hover:text-[#F4EFE6] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Hero Right Column */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex-1 flex flex-col">
                <div className="relative flex-1 min-h-[240px] lg:min-h-[340px] overflow-hidden bg-[#EBE4D6] dark:bg-[#231E18] border border-[#E2D8C6] dark:border-[#362E25] rounded-lg">
                  <img
                    src={ARCHIVE_IMAGES.heroEktara}
                    alt="বাউল সাধনার ঐতিহ্যবাহী একতারা ও প্রাচীন বাংলা পুঁথির পাণ্ডুলিপি"
                    referrerPolicy="no-referrer"
                    className="w-full h-full lg:absolute lg:inset-0 object-cover"
                  />
                </div>
                <p className="mt-2.5 text-xs font-serif italic text-[#6E5F4D] dark:text-[#A99B89]">
                  চিত্র ১ — একতারা ও বাংলা পুঁথির সংগ্রহ-ঐতিহ্য, নমুনা পাঠকক্ষ ({ARCHIVAL_SONGS.length}টি গান)
                </p>
              </div>
            </div>
          </div>

          {/* Operational Summary Strip */}
          <div className="mt-8 pt-4 border-t border-b border-[#E5DCCB] dark:border-[#2F2820] pb-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#5C5042] dark:text-[#B9AA98] tabular-nums">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>নমুনা গান: {ARCHIVAL_SONGS.length}টি</span>
              <span aria-hidden="true">·</span>
              <span>মূল বইয়ের মোট সংগ্রহ: ৪৬২টি (মতিলাল দাশ ৩৭১ + রবীন্দ্র-সদন ৮৯ + অনুমোদিত পাঠ)</span>
            </div>
            <div className="text-[#7A4E24] dark:text-[#D5A372] font-medium">
              পাঠের সাইট · কোনো অডিও বা ভিডিও নেই
            </div>
          </div>
        </section>

        {/* Four Discovery Paths */}
        <section
          id="paths"
          aria-label="গান খোঁজার চারটি পথ"
          className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-4 pb-8"
        >
          <div className="bg-[#FFFFFF] dark:bg-[#1E1A15] border border-[#E5DCCB] dark:border-[#322A22] rounded-lg p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#ECE4D5] dark:border-[#2C251E]">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#1F1A14] dark:text-[#F4EFE6]">
                  গান খুঁজে পাওয়ার চারটি পথ
                </h2>
                <p className="text-xs text-[#6E5F4D] dark:text-[#A99B89] mt-1">
                  বিষয়, প্রতীক, জনপ্রিয় পদ অথবা বইয়ের মূল সূচিপত্র ও ভাগ ধরে পড়ুন
                </p>
              </div>

              {/* 4 Path Switcher */}
              <div
                role="tablist"
                aria-label="চারটি পথ"
                className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFE8DA] dark:bg-[#231E18] rounded-lg"
              >
                {discoveryTabs.map((tab) => {
                  const active = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.key)}
                      className={`px-3 py-2 min-h-[38px] text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#7A4E24] dark:bg-[#A67342] text-[#FFFDF9]'
                          : 'text-[#4A3F33] dark:text-[#C8B9A6] hover:text-[#1F1A14] dark:hover:text-[#F4EFE6]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Discovery Path Panel */}
            <div className="pt-5">
              {activeTab === 'categories' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5F4D] dark:text-[#A99B89]">
                    <span>সাতটি মূল ভাবধারা (একটি গানে একাধিক বিষয় থাকতে পারে)</span>
                    <span>এই বিষয়-বিভাজন একটি প্রথম পাঠ</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {CATEGORIES.map((cat) => {
                      const isSelected = selectedCategory === cat.key;
                      const count = categoryCounts[cat.key] || 0;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(isSelected ? null : cat.key);
                            setSelectedSymbol(null);
                            setPopularOnly(false);
                          }}
                          aria-pressed={isSelected}
                          className={`text-left p-4 rounded-md border transition-colors cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#7A4E24] border-[#7A4E24] text-[#FFFDF9] dark:bg-[#A67342] dark:border-[#A67342]'
                              : 'bg-[#FAF6EE] dark:bg-[#191511] border-[#E5DCCB] dark:border-[#322A22] hover:border-[#7A4E24] dark:hover:border-[#A67342]'
                          }`}
                        >
                          <div>
                            <div
                              className={`text-[11px] font-mono tabular-nums ${
                                isSelected
                                  ? 'text-[#F5E6D3]'
                                  : 'text-[#6E5F4D] dark:text-[#A99B89]'
                              }`}
                            >
                              {cat.indexLabel} · {count}টি গান
                            </div>
                            <div className="mt-1 font-serif text-base font-bold">
                              {cat.key}
                            </div>
                          </div>
                          <p
                            className={`mt-2 text-xs leading-relaxed ${
                              isSelected
                                ? 'text-[#F9EFE2]'
                                : 'text-[#5C5042] dark:text-[#B9AA98]'
                            }`}
                          >
                            {cat.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'symbols' && (
                <div className="space-y-4">
                  <p className="text-xs text-[#6E5F4D] dark:text-[#A99B89]">
                    কোনো প্রতীকে চাপ দিলে সেই রূপক বা অনুষঙ্গযুক্ত সব গান সামনে আসবে
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {SYMBOLS.map((sym) => {
                      const isSelected = selectedSymbol === sym;
                      const count = symbolCounts[sym] || 0;
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => {
                            setSelectedSymbol(isSelected ? null : sym);
                            setSelectedCategory(null);
                            setPopularOnly(false);
                          }}
                          aria-pressed={isSelected}
                          className={`px-4 py-2.5 min-h-[42px] rounded-md border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                            isSelected
                              ? 'bg-[#7A4E24] border-[#7A4E24] text-[#FFFDF9] dark:bg-[#A67342] dark:border-[#A67342]'
                              : 'bg-[#FAF6EE] dark:bg-[#191511] border-[#E5DCCB] dark:border-[#322A22] text-[#1F1A14] dark:text-[#F4EFE6] hover:border-[#7A4E24]'
                          }`}
                        >
                          {sym} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'popular' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#6E5F4D] dark:text-[#A99B89]">
                      হাতে বাছাই করা পরিচিত গানের প্রাথমিক তালিকা (পরে পাঠ-অনুযায়ী বিস্তৃত হবে)
                    </p>
                    <button
                      type="button"
                      onClick={() => setPopularOnly((prev) => !prev)}
                      className="text-xs font-semibold text-[#7A4E24] dark:text-[#D5A372] hover:underline cursor-pointer"
                    >
                      {popularOnly ? 'সব গান দেখান' : 'শুধু জনপ্রিয় ৩টি ফিল্টার করুন'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {popularSongs.map((song) => (
                      <button
                        key={song.id}
                        type="button"
                        onClick={() => handleSelectSongJump(song.id)}
                        className="text-left p-4 rounded-md border border-[#E5DCCB] dark:border-[#322A22] bg-[#FAF6EE] dark:bg-[#191511] hover:border-[#7A4E24] dark:hover:border-[#A67342] transition-colors cursor-pointer"
                      >
                        <div className="text-[11px] text-[#6E5F4D] dark:text-[#A99B89] tabular-nums">
                          {song.songNumberLabel} · পৃষ্ঠা {song.printedPage}
                        </div>
                        <div className="mt-1.5 font-serif text-base font-bold text-[#1F1A14] dark:text-[#F4EFE6]">
                          {song.title}
                        </div>
                        <div className="mt-1.5 text-xs text-[#7A4E24] dark:text-[#D5A372]">
                          {song.categories.join(' · ')}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'index' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#6E5F4D] dark:text-[#A99B89]">
                      লালন-গীতিকার দুই ভাগ (প্রথম ভাগ: বাউল গান · দ্বিতীয় ভাগ: বৈষ্ণবভাবাপন্ন গান)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {BOOK_SECTIONS.map((sec) => {
                        const active = selectedSection === sec;
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() =>
                              setSelectedSection(active ? null : sec)
                            }
                            aria-pressed={active}
                            className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#7A4E24] border-[#7A4E24] text-[#FFFDF9] dark:bg-[#A67342] dark:border-[#A67342]'
                                : 'border-[#DFD4C2] dark:border-[#3A3127] text-[#4A3F33] dark:text-[#D7CBBB]'
                            }`}
                          >
                            {sec}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5DCCB] dark:border-[#2F2820] text-xs text-[#6E5F4D] dark:text-[#A99B89]">
                          <th className="py-2.5 pr-4 font-medium">গান নং</th>
                          <th className="py-2.5 pr-4 font-medium">প্রথম লাইন</th>
                          <th className="py-2.5 pr-4 font-medium">বইয়ের ভাগ</th>
                          <th className="py-2.5 font-medium">ছাপা পৃষ্ঠা</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFE7D8] dark:divide-[#2A231C]">
                        {[...ARCHIVAL_SONGS]
                          .sort((a, b) => a.songNumber - b.songNumber)
                          .map((song) => (
                            <tr
                              key={song.id}
                              className="hover:bg-[#FAF6EE] dark:hover:bg-[#231E18]"
                            >
                              <td className="py-2.5 pr-4 font-mono text-xs tabular-nums text-[#6E5F4D] dark:text-[#A99B89]">
                                {song.songNumber}
                              </td>
                              <td className="py-2.5 pr-4">
                                <button
                                  type="button"
                                  onClick={() => handleSelectSongJump(song.id)}
                                  className="font-serif font-semibold text-[#1F1A14] dark:text-[#F4EFE6] hover:text-[#7A4E24] dark:hover:text-[#D5A372] text-left cursor-pointer"
                                >
                                  {song.title}
                                </button>
                              </td>
                              <td className="py-2.5 pr-4 text-xs text-[#5C5042] dark:text-[#B9AA98]">
                                {song.bookSection}
                              </td>
                              <td className="py-2.5 text-xs tabular-nums text-[#5C5042] dark:text-[#B9AA98]">
                                {song.printedPage}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Reader Workspace Toolbar + Master-Detail Reader */}
        <section
          id="reader"
          aria-label="পাঠকক্ষ"
          className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-10"
        >
          {/* Active Filter Status & Comfort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DCCB] dark:border-[#2F2820]">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-serif font-bold text-[#1F1A14] dark:text-[#F4EFE6] tabular-nums">
                পাঠকক্ষ ({filteredSongs.length}টি গান)
              </span>
              {hasActiveFilter && (
                <>
                  <span className="text-[#8C7B68]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#7A4E24] dark:text-[#D5A372]">
                    {[
                      selectedCategory && `বিষয়: ${selectedCategory}`,
                      selectedSymbol && `প্রতীক: ${selectedSymbol}`,
                      selectedSection && selectedSection,
                      popularOnly && 'জনপ্রিয় গান',
                      searchQuery.trim() && `খোঁজ: “${searchQuery.trim()}”`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="ml-1 text-xs underline underline-offset-4 text-[#5C5042] dark:text-[#B9AA98] hover:text-[#1F1A14] dark:hover:text-[#F4EFE6] cursor-pointer"
                  >
                    ফিল্টার সরান
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* View Mode Switch */}
              <div
                role="group"
                aria-label="পাঠের ধরন"
                className="flex items-center p-1 bg-[#EFE8DA] dark:bg-[#231E18] rounded-md"
              >
                <button
                  type="button"
                  onClick={() => setReaderMode('focused')}
                  aria-pressed={readerMode === 'focused'}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    readerMode === 'focused'
                      ? 'bg-[#FFFFFF] dark:bg-[#332B22] text-[#1F1A14] dark:text-[#F4EFE6]'
                      : 'text-[#5C5042] dark:text-[#B9AA98]'
                  }`}
                >
                  একক পাতা
                </button>
                <button
                  type="button"
                  onClick={() => setReaderMode('broadsheet')}
                  aria-pressed={readerMode === 'broadsheet'}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    readerMode === 'broadsheet'
                      ? 'bg-[#FFFFFF] dark:bg-[#332B22] text-[#1F1A14] dark:text-[#F4EFE6]'
                      : 'text-[#5C5042] dark:text-[#B9AA98]'
                  }`}
                >
                  সব একসাথে
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFontScale((prev) => (prev === 'normal' ? 'large' : 'normal'))}
                aria-pressed={fontScale === 'large'}
                className="px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border border-[#DFD4C2] dark:border-[#362E25] bg-[#FFFFFF] dark:bg-[#1E1A15] text-[#4A3F33] dark:text-[#D7CBBB] hover:bg-[#F5EFE4] dark:hover:bg-[#28221C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                অক্ষর: {fontScale === 'large' ? 'বড়' : 'স্বাভাবিক'}
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label={darkMode ? 'দিনের কাগজ থিমে ফিরুন' : 'সন্ধ্যার পাঠ থিম চালু করুন'}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border border-[#DFD4C2] dark:border-[#362E25] bg-[#FFFFFF] dark:bg-[#1E1A15] text-[#4A3F33] dark:text-[#D7CBBB] hover:bg-[#F5EFE4] dark:hover:bg-[#28221C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>দিন</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>সন্ধ্যা</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {filteredSongs.length === 0 ? (
            <div className="my-12 py-16 px-6 text-center bg-[#FFFFFF] dark:bg-[#1E1A15] border border-[#E5DCCB] dark:border-[#322A22] rounded-lg">
              <BookOpen
                className="w-7 h-7 mx-auto mb-3 text-[#7A4E24] dark:text-[#D5A372]"
                aria-hidden="true"
              />
              <p className="font-serif text-xl font-semibold text-[#1F1A14] dark:text-[#F4EFE6]">
                এই ফিল্টার বা শব্দে কোনো গান পাওয়া যায়নি
              </p>
              <p className="text-sm text-[#6E5F4D] dark:text-[#A99B89] mt-2">
                নমুনা সংকলনে এখনো ৮টি গান রয়েছে; সব গান দেখতে ফিল্টার সরিয়ে নিন।
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 px-4 py-2 min-h-[40px] text-sm font-medium bg-[#7A4E24] text-[#FFFDF9] rounded-md hover:bg-[#633E1B] transition-colors cursor-pointer"
              >
                সব গান দেখান
              </button>
            </div>
          ) : readerMode === 'focused' ? (
            <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Index Column */}
              <aside
                aria-label="গানের সূচি"
                className="lg:col-span-4 bg-[#FFFFFF] dark:bg-[#1E1A15] border border-[#E5DCCB] dark:border-[#322A22] rounded-lg overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-[#ECE4D5] dark:border-[#2C251E] flex items-center justify-between">
                  <h2 className="font-serif text-base font-bold text-[#1F1A14] dark:text-[#F4EFE6]">
                    তালিকা
                  </h2>
                  <span className="text-xs text-[#6E5F4D] dark:text-[#A99B89] tabular-nums">
                    {filteredSongs.length}টি গান
                  </span>
                </div>

                <ul className="divide-y divide-[#ECE4D5] dark:divide-[#2C251E]">
                  {filteredSongs.map((song) => {
                    const isSelected = song.id === activeSong?.id;
                    return (
                      <li key={song.id}>
                        <button
                          type="button"
                          onClick={() => setActiveSongId(song.id)}
                          aria-current={isSelected ? 'true' : undefined}
                          className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#F5EFE4] dark:bg-[#27211A]'
                              : 'hover:bg-[#FAF6EE] dark:hover:bg-[#221D17]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#6E5F4D] dark:text-[#A99B89] tabular-nums">
                            <span>
                              {song.songNumberLabel} · পৃষ্ঠা {song.printedPage}
                            </span>
                            {savedIds.includes(song.id) && (
                              <span className="text-[#7A4E24] dark:text-[#D5A372] font-medium">
                                সংরক্ষিত
                              </span>
                            )}
                          </div>
                          <div
                            className={`mt-1.5 font-serif text-base font-semibold leading-snug ${
                              isSelected
                                ? 'text-[#7A4E24] dark:text-[#E0B183]'
                                : 'text-[#1F1A14] dark:text-[#F4EFE6]'
                            }`}
                          >
                            {song.title}
                          </div>
                          <p className="mt-1 text-xs text-[#6E5F4D] dark:text-[#9E8F7E] line-clamp-1">
                            {song.categories.join(' · ')}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              {/* Right Focused Reader Column */}
              <div className="lg:col-span-8">
                {activeSong && (
                  <SongReader
                    song={activeSong}
                    relatedSongs={getRelatedSongs(activeSong)}
                    isSaved={savedIds.includes(activeSong.id)}
                    onToggleSave={toggleSaveSong}
                    personalNote={personalNotes[activeSong.id] ?? ''}
                    onSaveNote={handleSaveNote}
                    fontScale={fontScale}
                    mode="focused"
                    onSelectCategory={handleSelectCategory}
                    onSelectSymbol={handleSelectSymbol}
                    onSelectSong={handleSelectSongJump}
                    onPrev={handlePrevSong}
                    onNext={handleNextSong}
                    currentIndex={activeIndex}
                    totalCount={filteredSongs.length}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="mt-7 space-y-10">
              {filteredSongs.map((song) => (
                <SongReader
                  key={song.id}
                  song={song}
                  relatedSongs={getRelatedSongs(song)}
                  isSaved={savedIds.includes(song.id)}
                  onToggleSave={toggleSaveSong}
                  personalNote={personalNotes[song.id] ?? ''}
                  onSaveNote={handleSaveNote}
                  fontScale={fontScale}
                  mode="broadsheet"
                  onSelectCategory={handleSelectCategory}
                  onSelectSymbol={handleSelectSymbol}
                  onSelectSong={handleSelectSongJump}
                />
              ))}
            </div>
          )}
        </section>

        {/* Provenance & Archival Edition Section */}
        <section
          id="sources"
          className="border-t border-[#E5DCCB] dark:border-[#2F2820] max-w-[1200px] mx-auto px-4 sm:px-6 py-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <ArchivalImage
                src={ARCHIVE_IMAGES.manuscriptPlate}
                alt="১৯৫৮ সালের মুদ্রিত বাংলা গানের সংকলন গ্রন্থের খোলা পাতা"
                caption="চিত্র ২ — ১৯৫৮ সালে কলকাতা বিশ্ববিদ্যালয় থেকে প্রকাশিত ‘লালন-গীতিকা’ সংকলনের পাঠশালা ও সংরক্ষণ আবহ"
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium text-[#7A4E24] dark:text-[#D5A372]">
                মূল গ্রন্থ ও প্রকাশনা তথ্য
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F1A14] dark:text-[#F4EFE6] headline-balance">
                {EDITION_INFO.title} ({EDITION_INFO.year})
              </h2>
              <p className="text-base text-[#4A3F33] dark:text-[#CFC3B4] leading-[1.8] max-w-[62ch]">
                সম্পাদক: {EDITION_INFO.editors}। প্রকাশক: {EDITION_INFO.publisher}। মূল গ্রন্থে মোট ৪৬২টি গান দুই ভাগে বিন্যস্ত—প্রথম ভাগ ‘বাউল গান’ এবং দ্বিতীয় ভাগ ‘বৈষ্ণবভাবাপন্ন গান’ (মতিলাল দাশের সংগ্রহের ৩৭১টি এবং রবীন্দ্র-সদনের খাতা থেকে আরও ৮৯টি, সঙ্গে দ্বৈত মুদ্রণ ও অনুমোদিত পাঠ)।
              </p>
              <p className="text-sm text-[#5C5042] dark:text-[#B9AA98] leading-[1.75] max-w-[62ch]">
                বইয়ের কিছু গান দুবার ছাপা হয়েছে (যেমন ৩৮ ও ৮২, ১৩৬ ও ৪৫৫)—পূর্ণ সংস্করণে এগুলোকে একই পাতায় জুড়ে দেওয়া হবে এবং রবীন্দ্র-সদনের খাতা থেকে নেওয়া চৌকো বন্ধনীর [ ] বাড়তি লাইনগুলো আলাদা চিহ্নে রাখা হবে।
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={EDITION_INFO.archiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] border border-[#7A4E24] dark:border-[#C89B6E] text-[#7A4E24] dark:text-[#E0B183] hover:bg-[#7A4E24] hover:text-[#FFFDF9] dark:hover:bg-[#A67342] dark:hover:text-[#FFFDF9] text-sm font-semibold rounded-md transition-colors whitespace-nowrap"
                >
                  <span>ইন্টারনেট আর্কাইভ (মূল স্ক্যান)</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={EDITION_INFO.wikisourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] border border-[#DFD4C2] dark:border-[#3A3127] text-[#4A3F33] dark:text-[#D7CBBB] hover:border-[#7A4E24] text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                >
                  <span>বাংলা উইকিসংকলন সূচি</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Extensible JSON Guide & OCR Verification Audit */}
        <section
          id="guide"
          className="border-t border-[#E5DCCB] dark:border-[#2F2820] bg-[#F5EFE4]/60 dark:bg-[#1B1713]"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* How to add remaining 450+ songs */}
            <div className="lg:col-span-6 bg-[#FFFFFF] dark:bg-[#1E1A15] border border-[#E5DCCB] dark:border-[#322A22] rounded-lg p-6 sm:p-7 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#1F1A14] dark:text-[#F4EFE6]">
                বাকি ৪৫০+ গান কীভাবে যোগ হবে (JSON কাঠামো)
              </h2>
              <p className="text-sm text-[#4A3F33] dark:text-[#CFC3B4] leading-[1.75]">
                সব গানের তথ্য আলাদা একটি ডেটা ফাইলে (<span className="font-mono text-xs">src/data/songs.json</span>) রাখা হয়েছে। কোনো সার্ভার বা ডেটাবেস ছাড়াই নিচের প্রতিটি ফিল্ড পূর্ণ করে নতুন গান যোগ করলেই স্বয়ংক্রিয়ভাবে সূচিপত্র, বিষয়, প্রতীক ও খোঁজার ঘরে যুক্ত হয়ে যাবে:
              </p>
              <ul className="text-xs sm:text-sm text-[#5C5042] dark:text-[#B9AA98] space-y-2 leading-relaxed list-disc pl-5">
                <li>
                  <span className="font-mono">songNumber</span> ও <span className="font-mono">printedPage</span>: বইয়ের গান নম্বর ও ছাপা পৃষ্ঠা।
                </li>
                <li>
                  <span className="font-mono">bookSection</span>: ‘প্রথম ভাগ: বাউল গান’ বা ‘দ্বিতীয় ভাগ: বৈষ্ণবভাবাপন্ন গান’।
                </li>
                <li>
                  <span className="font-mono">lyrics</span> ও <span className="font-mono">variants</span>: মূল কথা ও নিচের পাঠান্তর/[রবীন্দ্র-সদন] বন্ধনী-পাঠ আলাদা ঘরে।
                </li>
                <li>
                  <span className="font-mono">duplicateOf</span>: ৩৮/৮২ ও ১৩৬/৪৫৫-এর মতো দ্বৈত গান জুড়ে দেওয়ার জন্য।
                </li>
                <li>
                  <span className="font-mono">draftReflection</span>: পিয়াশের পর্যালোচনার পর চূড়ান্ত বাউল ভাবার্থ।
                </li>
              </ul>
            </div>

            {/* Doubtful / Needs Verification List */}
            <div className="lg:col-span-6 bg-[#FFFFFF] dark:bg-[#1E1A15] border border-[#E5DCCB] dark:border-[#322A22] rounded-lg p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle
                  className="w-5 h-5 text-[#9A3412] dark:text-[#FDBA74] shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-bold text-[#1F1A14] dark:text-[#F4EFE6]">
                  যাচাই বাকি এমন গানের তালিকা ({flaggedSongs.length}টি)
                </h2>
              </div>
              <p className="text-sm text-[#4A3F33] dark:text-[#CFC3B4] leading-[1.75]">
                আন্দাজে কোনো শব্দ বা পৃষ্ঠা নম্বর না বসিয়ে যে অংশগুলো মূল স্ক্যান/উইকিসংকলন থেকে মিলিয়ে দেখা প্রয়োজন, সেগুলো নিচে আলাদা করা হলো:
              </p>
              <ul className="divide-y divide-[#ECE4D5] dark:divide-[#2C251E] text-xs sm:text-sm">
                {flaggedSongs.map((song) => (
                  <li key={song.id} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => handleSelectSongJump(song.id)}
                      className="font-serif font-semibold text-[#1F1A14] dark:text-[#F4EFE6] hover:text-[#7A4E24] dark:hover:text-[#D5A372] text-left cursor-pointer"
                    >
                      {song.songNumberLabel}: {song.title}
                    </button>
                    <p className="text-xs text-[#6E5F4D] dark:text-[#A99B89] mt-1 leading-relaxed">
                      {song.verificationFlag.note}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E5DCCB] dark:border-[#2F2820] bg-[#F5EFE4]/50 dark:bg-[#14110E]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E5F4D] dark:text-[#9E8F7E]">
          <div>
            <span className="font-serif font-bold text-sm text-[#1F1A14] dark:text-[#F4EFE6]">
              লালন আর্কাইভ
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>লালন-গীতিকা (১৯৫৮) ভিত্তিক নমুনা সংকলন ({ARCHIVAL_SONGS.length}টি গান)</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href={EDITION_INFO.archiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1F1A14] dark:hover:text-[#F4EFE6] hover:underline underline-offset-4"
            >
              ইন্টারনেট আর্কাইভ
            </a>
            <a
              href={EDITION_INFO.wikisourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1F1A14] dark:hover:text-[#F4EFE6] hover:underline underline-offset-4"
            >
              উইকিসংকলন
            </a>
            <a
              href="#top"
              className="hover:text-[#1F1A14] dark:hover:text-[#F4EFE6] hover:underline underline-offset-4"
            >
              উপরে ফিরে যান
            </a>
          </div>
        </div>
      </footer>

      <SavedDrawer
        open={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedSongs={savedSongs}
        personalNotes={personalNotes}
        onSelectSong={handleSelectSongJump}
        onRemoveSaved={toggleSaveSong}
      />
    </div>
  );
}
