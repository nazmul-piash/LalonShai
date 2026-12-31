import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ArchivalImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  imgClassName?: string;
  className?: string;
}

export const ArchivalImage: React.FC<ArchivalImageProps> = ({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/9]',
  imgClassName = '',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative overflow-hidden bg-[#EBE4D6] dark:bg-[#231E18] border border-[#E2D8C6] dark:border-[#362E25] ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-opacity duration-200 ${imgClassName}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F2ECE0] to-[#E4DAC7] dark:from-[#26211B] dark:to-[#1B1713]">
            <BookOpen className="w-7 h-7 text-[#7A4E24] dark:text-[#C89B6E] mb-3" aria-hidden="true" />
            <p className="font-serif text-sm text-[#4A3F33] dark:text-[#D7CBBB] max-w-xs leading-relaxed">
              {alt}
            </p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-serif italic text-[#6E5F4D] dark:text-[#A99B89] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
