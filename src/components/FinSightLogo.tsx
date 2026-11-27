import React from 'react';
import finsightLogoImg from '../assets/images/finsight-logo.jpg';
import finsightLogoTransparent from '../assets/images/finsight-logo-transparent.png';

export interface FinSightLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  className?: string;
  withGlow?: boolean;
  transparent?: boolean;
  alt?: string;
}

export const FinSightLogo: React.FC<FinSightLogoProps> = ({
  size = 'md',
  className = '',
  withGlow = true,
  transparent = false,
  alt = 'FinSight AI Logo'
}) => {
  const sizeMap: Record<string, string> = {
    xs: 'w-7 h-7 min-w-[28px]',
    sm: 'w-9 h-9 min-w-[36px]',
    md: 'w-12 h-12 min-w-[48px]',
    lg: 'w-14 h-14 sm:w-16 sm:h-16 min-w-[56px]',
    xl: 'w-20 h-20 sm:w-22 sm:h-22 min-w-[80px]',
    '2xl': 'w-28 h-28 sm:w-32 sm:h-32 min-w-[112px]',
    '3xl': 'w-36 h-36 sm:w-44 sm:h-44 min-w-[144px]'
  };

  const dimension = sizeMap[size] || sizeMap.md;
  const imageSource = transparent ? finsightLogoTransparent : finsightLogoImg;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${dimension} ${className}`}>
      {withGlow && (
        <div 
          className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-blue-600/30 via-cyan-500/25 to-amber-500/20 blur-xs opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none"
          aria-hidden="true"
        />
      )}
      
      <img
        src={imageSource}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="eager"
        className="w-full h-full object-contain relative select-none rounded-xl drop-shadow-sm transition-transform duration-200 hover:scale-[1.03]"
        onError={(e) => {
          // Fallback to standard logo if transparent fails to load
          const target = e.currentTarget;
          if (target.src !== finsightLogoImg) {
            target.src = finsightLogoImg;
          }
        }}
      />
    </div>
  );
};


