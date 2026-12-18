import React, { useState } from 'react';

interface ProductImageProps {
  images: [string, string];
  alt: string;
  className?: string;
  enableHoverSwap?: boolean;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  images,
  alt,
  className = '',
  enableHoverSwap = true,
}) => {
  const [primaryError, setPrimaryError] = useState(false);
  const [secondaryError, setSecondaryError] = useState(false);

  const fallbackSvg = (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#ebe6da] p-4 text-center text-[#57554d]">
      <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em]">
        QUICKEEE ARCHIVE
      </div>
      <div className="mt-1 text-xs font-medium text-[#121210] line-clamp-2">{alt}</div>
    </div>
  );

  if (primaryError) {
    return <div className={`overflow-hidden ${className}`}>{fallbackSvg}</div>;
  }

  return (
    <div className={`relative overflow-hidden bg-[#e8e3d5] ${className}`}>
      <img
        src={images[0]}
        alt={alt}
        loading="lazy"
        onError={() => setPrimaryError(true)}
        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
          enableHoverSwap && !secondaryError ? 'group-hover:opacity-0 transition-all duration-500' : ''
        }`}
      />
      {enableHoverSwap && images[1] && !secondaryError && (
        <img
          src={images[1]}
          alt={`${alt} alternate angle`}
          loading="lazy"
          onError={() => setSecondaryError(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.05] group-hover:opacity-100"
        />
      )}
    </div>
  );
};
