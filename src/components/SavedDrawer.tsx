import React, { useEffect } from 'react';
import { X, ArrowUpRight, Trash2, Bookmark } from 'lucide-react';
import { ArchivalSong } from '../data/songs';

interface SavedDrawerProps {
  open: boolean;
  onClose: () => void;
  savedSongs: ArchivalSong[];
  personalNotes: Record<string, string>;
  onSelectSong: (songId: string) => void;
  onRemoveSaved: (songId: string) => void;
}

export const SavedDrawer: React.FC<SavedDrawerProps> = ({
  open,
  onClose,
  savedSongs,
  personalNotes,
  onSelectSong,
  onRemoveSaved,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#1F1A14]/45 dark:bg-black/65 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FBF8F2] dark:bg-[#1B1713] border-l border-[#E2D8C6] dark:border-[#322A22] h-full flex flex-col shadow-xl">
        <div className="px-6 py-5 border-b border-[#E5DCCB] dark:border-[#2F2820] flex items-center justify-between gap-4">
          <div>
            <h2
              id="saved-drawer-title"
              className="font-serif text-xl font-bold text-[#1F1A14] dark:text-[#F4EFE6]"
            >
              সংরক্ষিত পাঠ
            </h2>
            <p className="text-xs text-[#6E5F4D] dark:text-[#A99B89] mt-0.5 tabular-nums">
              ব্যক্তিগত পাঠতালিকা · {savedSongs.length}টি গান
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="তালিকা বন্ধ করুন"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#DFD4C2] dark:border-[#362E25] text-[#5C5042] dark:text-[#C8B9A6] hover:bg-[#F2ECE0] dark:hover:bg-[#26211B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {savedSongs.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-[#D9CEBA] dark:border-[#383027] rounded-lg px-6">
              <Bookmark
                className="w-6 h-6 mx-auto mb-3 text-[#7A4E24] dark:text-[#C89B6E]"
                aria-hidden="true"
              />
              <p className="font-serif text-base font-medium text-[#1F1A14] dark:text-[#F4EFE6]">
                এখনো কোনো গান সংরক্ষণ করা হয়নি
              </p>
              <p className="text-sm text-[#6E5F4D] dark:text-[#A99B89] mt-2 leading-relaxed">
                পাঠকক্ষে যেকোনো গানের পাশে থাকা ‘সংরক্ষণ করুন’ বোতামে চাপ দিলে সেটি এখানে জমা থাকবে।
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5DCCB] dark:divide-[#2F2820]">
              {savedSongs.map((song) => {
                const note = personalNotes[song.id]?.trim();
                return (
                  <li key={song.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-[#6E5F4D] dark:text-[#A99B89] tabular-nums">
                          {song.songNumberLabel} · পৃষ্ঠা {song.printedPage}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSong(song.id);
                            onClose();
                          }}
                          className="mt-1 text-left font-serif text-lg font-semibold text-[#1F1A14] dark:text-[#F4EFE6] hover:text-[#7A4E24] dark:hover:text-[#D9AA7A] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <span>{song.title}</span>
                          <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(song.id)}
                        aria-label={`${song.title} তালিকা থেকে সরান`}
                        className="p-2 text-[#6E5F4D] dark:text-[#A99B89] hover:text-[#9A3412] dark:hover:text-[#F87171] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {song.categories.length > 0 && (
                      <p className="text-xs text-[#5C5042] dark:text-[#B9AA98] mt-1">
                        {song.categories.join(' · ')}
                      </p>
                    )}
                    {note && (
                      <div className="mt-3 p-3 bg-[#F3EDE2] dark:bg-[#231E18] rounded-md text-xs text-[#4A3F33] dark:text-[#D7CBBB] leading-relaxed">
                        <span className="font-semibold">ব্যক্তিগত টীকা: </span>
                        {note}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};
