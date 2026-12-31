import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  PenLine,
  AlertCircle,
} from 'lucide-react';
import { ArchivalSong, CategoryKey, SymbolKey } from '../data/songs';
import { ArchivalImage } from './ArchivalImage';

export type FontScale = 'normal' | 'large';

interface SongReaderProps {
  song: ArchivalSong;
  relatedSongs: ArchivalSong[];
  isSaved: boolean;
  onToggleSave: (songId: string) => void;
  personalNote: string;
  onSaveNote: (songId: string, note: string) => void;
  fontScale: FontScale;
  mode: 'focused' | 'broadsheet';
  onSelectCategory: (category: CategoryKey) => void;
  onSelectSymbol: (symbol: SymbolKey) => void;
  onSelectSong: (songId: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
  currentIndex?: number;
  totalCount?: number;
}

export const SongReader: React.FC<SongReaderProps> = ({
  song,
  relatedSongs,
  isSaved,
  onToggleSave,
  personalNote,
  onSaveNote,
  fontScale,
  mode,
  onSelectCategory,
  onSelectSymbol,
  onSelectSong,
  onPrev,
  onNext,
  currentIndex = 0,
  totalCount = 1,
}) => {
  const [copied, setCopied] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [draftNote, setDraftNote] = useState(personalNote);

  useEffect(() => {
    setDraftNote(personalNote);
    setNoteOpen(Boolean(personalNote));
  }, [song.id, personalNote]);

  const handleCopy = async () => {
    const formatted = `${song.title}\n\n${song.lyrics}\n\nভাব (খসড়া পাঠ): ${song.draftReflection}\nসোর্স: ${song.sourceNote}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const lyricSizeClass =
    fontScale === 'large'
      ? 'text-[1.35rem] sm:text-[1.52rem] leading-[2.05]'
      : 'text-[1.16rem] sm:text-[1.3rem] leading-[1.95]';

  const proseSizeClass =
    fontScale === 'large'
      ? 'text-[1.1rem] leading-[1.88]'
      : 'text-[1.02rem] leading-[1.82]';

  const stanzas = song.lyrics.split('\n\n');

  return (
    <article
      aria-labelledby={`song-title-${song.id}`}
      className="bg-[#FFFFFF] dark:bg-[#1E1A15] border border-[#E5DCCB] dark:border-[#322A22] rounded-lg overflow-hidden"
    >
      {/* 1. ওপরে গানের নাম (প্রথম লাইন) ও প্রামাণ্য সূচি-তথ্য */}
      <div className="px-5 sm:px-10 pt-7 pb-6 border-b border-[#ECE4D5] dark:border-[#2C251E] flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6E5F4D] dark:text-[#A99B89] tabular-nums">
            <span>{song.bookSection}</span>
            <span aria-hidden="true">·</span>
            <span>{song.songNumberLabel}</span>
            <span aria-hidden="true">·</span>
            <span>পৃষ্ঠা: {song.printedPage}</span>
          </div>

          <h2
            id={`song-title-${song.id}`}
            className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#1F1A14] dark:text-[#F4EFE6] headline-balance leading-snug"
          >
            {song.title}
          </h2>
        </div>

        {/* Copy & Save Utility Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border border-[#DFD4C2] dark:border-[#3A3127] text-[#4A3F33] dark:text-[#D7CBBB] hover:bg-[#F5EFE4] dark:hover:bg-[#28221C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A4E24]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#14532D] dark:text-[#86EFAC]" aria-hidden="true" />
                <span>কপি হয়েছে</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>গান কপি</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(song.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A4E24] ${
              isSaved
                ? 'bg-[#7A4E24] border-[#7A4E24] text-[#FFFDF9] dark:bg-[#A67342] dark:border-[#A67342]'
                : 'border-[#DFD4C2] dark:border-[#3A3127] text-[#4A3F33] dark:text-[#D7CBBB] hover:bg-[#F5EFE4] dark:hover:bg-[#28221C]'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isSaved ? 'সংরক্ষিত' : 'সংরক্ষণ করুন'}</span>
          </button>
        </div>
      </div>

      {/* Asymmetric Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Main Column: ২. গানের কথা -> ৩. বাউল ভাবের ব্যাখ্যা -> ৪. ট্যাগ -> ৫. সোর্স -> ৬. সম্পর্কিত গান */}
        <div className="lg:col-span-8 px-5 sm:px-10 py-8 space-y-9">
          {/* ২. গানের কথা (স্তবক ও লাইন ভেঙে, যেমন গাওয়া হয়) */}
          <section aria-label="গানের কথা">
            <div className="text-xs font-medium text-[#7A6A55] dark:text-[#9E8F7E] mb-4">
              গানের কথা
            </div>
            <div className="py-6 border-y border-[#E9E1D2] dark:border-[#2E271F] space-y-6">
              {stanzas.map((stanza, sIdx) => (
                <div
                  key={sIdx}
                  className={`font-serif text-[#1F1A14] dark:text-[#F4EFE6] space-y-1.5 ${lyricSizeClass}`}
                >
                  {stanza.split('\n').map((line, lIdx) => {
                    const isEllipsis = line.trim() === '...';
                    return (
                      <p
                        key={lIdx}
                        className={
                          isEllipsis
                            ? 'text-[#8C7B68] dark:text-[#8E7F6E] tracking-[0.25em] py-1'
                            : 'text-[#1F1A14] dark:text-[#F4EFE6]'
                        }
                      >
                        {line}
                      </p>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* পাঠান্তর আলাদা রাখা হয়েছে (গানের কথার সাথে মিশিয়ে নয়) */}
            {song.variants.length > 0 && (
              <div className="mt-4 pt-3 text-xs text-[#6E5F4D] dark:text-[#A99B89] space-y-1.5 leading-relaxed">
                <div className="font-semibold text-[#5C5042] dark:text-[#C8B9A6]">
                  পাঠান্তর ও বাড়তি পাঠ (আলাদা টীকা):
                </div>
                {song.variants.map((variant, idx) => (
                  <p key={idx}>{variant}</p>
                ))}
              </div>
            )}
          </section>

          {/* ৩. বাউল ঢঙে ভাবের ব্যাখ্যা (খসড়া পাঠ, পাঠ্যবইয়ের টীকা নয়) */}
          <section aria-label="ভাবের ব্যাখ্যা">
            <div className="bg-[#F4EDE1] dark:bg-[#25201A] rounded-lg px-6 py-7">
              <div className="text-xs font-medium text-[#7A4E24] dark:text-[#D5A372] mb-3">
                বাউল ভাবের পাঠ (খসড়া)
              </div>
              <p
                className={`font-serif text-[#292119] dark:text-[#EAE2D6] max-w-[64ch] ${proseSizeClass}`}
              >
                {song.draftReflection}
              </p>
              <p className="mt-5 pt-4 border-t border-[#E4D9C7] dark:border-[#362E25] text-xs text-[#6E5F4D] dark:text-[#A99B89] leading-relaxed">
                এটি এই গানের একটি পাঠ, চূড়ান্ত অর্থ নয়। লালনের গানের ব্যাখ্যা নিয়ে গবেষকদের মধ্যে মতভেদ আছে।
              </p>
            </div>
          </section>

          {/* Optional Associated Archival Plate */}
          {song.plateImage && (
            <ArchivalImage
              src={song.plateImage.src}
              alt={song.plateImage.alt}
              caption={song.plateImage.caption}
              aspectClass="aspect-[16/9]"
            />
          )}

          {/* ৪. ট্যাগসমূহ (বিষয় ও প্রতীক — চাপলে ওই ভাগে যাওয়া যায়) */}
          <section aria-label="বিষয় ও প্রতীক" className="pt-2 border-t border-[#ECE4D5] dark:border-[#2C251E]">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
              <h3 className="text-xs font-semibold text-[#5C5042] dark:text-[#C8B9A6]">
                ট্যাগসমূহ (চাপলে ওই বিভাগে যান)
              </h3>
              <span className="text-[11px] text-[#7A6A55] dark:text-[#9E8F7E]">
                এই বিষয়-বিভাজন একটি প্রথম পাঠ
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {song.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md bg-[#F2ECE0] dark:bg-[#28221C] hover:bg-[#7A4E24] hover:text-[#FFFDF9] dark:hover:bg-[#A67342] text-[#4A3F33] dark:text-[#D7CBBB] transition-colors cursor-pointer whitespace-nowrap"
                >
                  বিষয়: {cat}
                </button>
              ))}

              {song.symbols.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => onSelectSymbol(sym)}
                  className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md border border-[#DFD4C2] dark:border-[#3A3127] hover:border-[#7A4E24] hover:text-[#7A4E24] dark:hover:text-[#E0B183] text-[#5C5042] dark:text-[#B9AA98] transition-colors cursor-pointer whitespace-nowrap"
                >
                  প্রতীক: {sym}
                </button>
              ))}
            </div>
          </section>

          {/* ৫. একেবারে নিচে সোর্স */}
          <section
            aria-label="প্রামাণ্য সোর্স"
            className="pt-5 border-t border-[#ECE4D5] dark:border-[#2C251E] space-y-3"
          >
            <h3 className="text-xs font-semibold text-[#5C5042] dark:text-[#C8B9A6]">
              সোর্স
            </h3>
            <p className="text-sm text-[#3F352B] dark:text-[#DCD1C2] leading-relaxed">
              {song.sourceNote}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <a
                href={song.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#7A4E24] dark:text-[#D5A372] hover:underline underline-offset-4"
              >
                <span>উইকিসংকলনে এই পাতা দেখুন</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={song.archiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#5C5042] dark:text-[#C8B9A6] hover:text-[#7A4E24] dark:hover:text-[#D5A372] hover:underline underline-offset-4"
              >
                <span>ইন্টারনেট আর্কাইভে মূল বই</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* ৬. একই বিষয় বা প্রতীকের আরও গান + আগের ও পরের গান */}
          {(relatedSongs.length > 0 || (mode === 'focused' && onPrev && onNext)) && (
            <section
              aria-label="আরও গান ও নেভিগেশন"
              className="pt-6 border-t border-[#ECE4D5] dark:border-[#2C251E] space-y-6"
            >
              {relatedSongs.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#5C5042] dark:text-[#C8B9A6] mb-3">
                    একই বিষয় বা প্রতীকের আরও গান
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedSongs.map((rel) => (
                      <li key={rel.id}>
                        <button
                          type="button"
                          onClick={() => onSelectSong(rel.id)}
                          className="w-full text-left p-3.5 rounded-md border border-[#E5DCCB] dark:border-[#322A22] hover:border-[#7A4E24] dark:hover:border-[#A67342] bg-[#FAF6EE] dark:bg-[#191511] transition-colors cursor-pointer"
                        >
                          <div className="text-[11px] text-[#6E5F4D] dark:text-[#A99B89] tabular-nums">
                            {rel.songNumberLabel} · {rel.categories[0]}
                          </div>
                          <div className="mt-1 font-serif text-sm font-semibold text-[#1F1A14] dark:text-[#F4EFE6] line-clamp-1">
                            {rel.title}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {mode === 'focused' && onPrev && onNext && totalCount > 1 && (
                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onPrev}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] text-xs font-medium rounded-md border border-[#DFD4C2] dark:border-[#3A3127] text-[#4A3F33] dark:text-[#D7CBBB] hover:bg-[#EFE7D8] dark:hover:bg-[#26211B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>আগের গান</span>
                  </button>

                  <span className="text-xs text-[#6E5F4D] dark:text-[#9E8F7E] tabular-nums">
                    {currentIndex + 1} / {totalCount}
                  </span>

                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] text-xs font-medium rounded-md border border-[#DFD4C2] dark:border-[#3A3127] text-[#4A3F33] dark:text-[#D7CBBB] hover:bg-[#EFE7D8] dark:hover:bg-[#26211B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>পরের গান</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Margin Rail: বইয়ের তথ্য, যাচাই অবস্থা ও ব্যক্তিগত পাঠনোট */}
        <aside className="lg:col-span-4 bg-[#FAF6EE] dark:bg-[#1A1612] border-t lg:border-t-0 lg:border-l border-[#ECE4D5] dark:border-[#2C251E] px-6 py-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-[#6E5F4D] dark:text-[#A99B89] mb-3">
                গ্রন্থসূত্র ও ছাপা বিবরণ
              </h3>
              <dl className="divide-y divide-[#E7DEC9] dark:divide-[#2D261F] text-sm">
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[#6E5F4D] dark:text-[#9E8F7E]">গান নম্বর</dt>
                  <dd className="font-medium text-[#1F1A14] dark:text-[#EFE9DE] tabular-nums">
                    {song.songNumber}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[#6E5F4D] dark:text-[#9E8F7E]">ছাপা পৃষ্ঠা</dt>
                  <dd className="font-medium text-[#1F1A14] dark:text-[#EFE9DE] tabular-nums">
                    {song.printedPage}
                  </dd>
                </div>
                <div className="py-2.5 flex flex-col gap-1">
                  <dt className="text-[#6E5F4D] dark:text-[#9E8F7E]">বইয়ের ভাগ</dt>
                  <dd className="text-[#1F1A14] dark:text-[#EFE9DE]">
                    {song.bookSection}
                  </dd>
                </div>
              </dl>
            </div>

            {/* যাচাই চিহ্ন (OCR / পৃষ্ঠা যাচাই অবস্থা) */}
            {song.verificationFlag.status === 'needs_check' && (
              <div className="pt-5 border-t border-[#E7DEC9] dark:border-[#2D261F]">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] dark:text-[#FDBA74] mb-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>যাচাই চিহ্ন</span>
                </div>
                <p className="text-xs text-[#6E5F4D] dark:text-[#B9AA98] leading-relaxed">
                  {song.verificationFlag.note}
                </p>
              </div>
            )}

            {/* Personal Margin Note (পিয়াশ বা পাঠকের খসড়া পর্যালোচনা নোট) */}
            <div className="pt-5 border-t border-[#E7DEC9] dark:border-[#2D261F]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-semibold text-[#6E5F4D] dark:text-[#A99B89]">
                  ব্যক্তিগত পাঠনোট
                </h3>
                {!noteOpen && (
                  <button
                    type="button"
                    onClick={() => setNoteOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7A4E24] dark:text-[#D5A372] hover:underline cursor-pointer"
                  >
                    <PenLine className="w-3 h-3" aria-hidden="true" />
                    <span>যোগ করুন</span>
                  </button>
                )}
              </div>

              {noteOpen ? (
                <div className="space-y-2.5">
                  <textarea
                    rows={4}
                    value={draftNote}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftNote(val);
                      onSaveNote(song.id, val);
                    }}
                    placeholder="খসড়া ব্যাখ্যা বা গানের পাঠ নিয়ে নিজের মন্তব্য লিখে রাখুন..."
                    aria-label={`${song.title} গানের ব্যক্তিগত পাঠনোট`}
                    className="w-full rounded-md border border-[#D8CCB8] dark:border-[#3A3127] bg-[#FFFFFF] dark:bg-[#171411] px-3 py-2 text-sm text-[#1F1A14] dark:text-[#F4EFE6] placeholder:text-[#968775] focus:outline-none focus:border-[#7A4E24] dark:focus:border-[#C89B6E] leading-relaxed"
                  />
                  <p className="text-[11px] text-[#6E5F4D] dark:text-[#9E8F7E]">
                    নোট স্বয়ংক্রিয়ভাবে ব্রাউজারে সংরক্ষিত থাকে।
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#7A6A55] dark:text-[#8E7F6E] leading-relaxed">
                  খসড়া ভাবার্থ সংশোধন বা তুলনামূলক পাঠ এখানে লিখে রাখতে পারেন।
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
};
