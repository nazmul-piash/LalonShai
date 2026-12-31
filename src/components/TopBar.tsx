import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  savedCount: number;
  onOpenSaved: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ savedCount, onOpenSaved }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#paths', label: 'চারটি পথ' },
    { href: '#reader', label: 'পাঠকক্ষ' },
    { href: '#sources', label: 'উৎস' },
    { href: '#guide', label: 'সংযোজন ও যাচাই' },
  ];

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FBF8F2]/95 dark:bg-[#171411]/95 backdrop-blur-sm border-b border-[#E5DCCB] dark:border-[#2F2820]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-xl font-bold tracking-tight text-[#1F1A14] dark:text-[#F4EFE6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A4E24]"
        >
          লালন আর্কাইভ
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5042] dark:text-[#B9AA98]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#1F1A14] dark:hover:text-[#F4EFE6] hover:underline underline-offset-4 decoration-[#7A4E24]/50 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A4E24]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSaved}
            className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#7A4E24] hover:bg-[#633E1B] dark:bg-[#A67342] dark:hover:bg-[#8E5F33] text-[#FFFDF9] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A4E24] tabular-nums"
          >
            সংরক্ষিত পাঠ ({savedCount})
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'নেভিগেশন মেনু খুলুন'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#DFD4C2] dark:border-[#362E25] text-[#1F1A14] dark:text-[#F4EFE6] hover:bg-[#F2ECE0] dark:hover:bg-[#231E18] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="মোবাইল নেভিগেশন"
          className="md:hidden border-t border-[#E5DCCB] dark:border-[#2F2820] bg-[#FBF8F2] dark:bg-[#171411] px-4 py-3 flex flex-col gap-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNavClick}
              className="py-2.5 px-3 text-base font-medium text-[#1F1A14] dark:text-[#F4EFE6] hover:bg-[#F2ECE0] dark:hover:bg-[#231E18] rounded-md transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
