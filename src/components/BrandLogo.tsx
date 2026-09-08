import React, { useState, useEffect } from 'react';
import defaultLogoImg from '../assets/images/ali_logo_official_1788456818102.jpg';
import { getStoredLogo, EVENT_LOGO_UPDATED } from '../lib/productsStore';
import { STORE_CONFIG } from '../config/storeConfig';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'custom';
  className?: string;
  withRing?: boolean;
  withShadow?: boolean;
  shape?: 'rounded' | 'circle' | 'square';
  overrideSrc?: string | null;
}

const sizeClasses = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
  '2xl': 'w-28 h-28',
  custom: '',
};

const shapeClasses = {
  rounded: 'rounded-2xl',
  circle: 'rounded-full',
  square: 'rounded-xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
  withRing = false,
  withShadow = false,
  shape = 'rounded',
  overrideSrc,
}) => {
  const [storedLogo, setStoredLogo] = useState<string | null>(() => getStoredLogo());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const handleLogoUpdate = (e: Event) => {
      const customEv = e as CustomEvent<string | null>;
      setStoredLogo(customEv.detail !== undefined ? customEv.detail : getStoredLogo());
      setImgError(false);
    };

    window.addEventListener(EVENT_LOGO_UPDATED, handleLogoUpdate);
    window.addEventListener('storage', handleLogoUpdate);
    return () => {
      window.removeEventListener(EVENT_LOGO_UPDATED, handleLogoUpdate);
      window.removeEventListener('storage', handleLogoUpdate);
    };
  }, []);

  const dimensionClass = sizeClasses[size];
  const borderClass = shapeClasses[shape];
  const ringStyle = withRing ? 'ring-2 ring-[#E4007F]/40 ring-offset-2 ring-offset-white' : '';
  const shadowStyle = withShadow ? 'shadow-md shadow-[#70375E]/10' : '';

  // Determina a imagem a ser renderizada: overrideSrc > storedLogo > STORE_CONFIG.logoUrl > defaultLogoImg
  const activeSrc =
    overrideSrc ||
    (!imgError && storedLogo
      ? storedLogo
      : STORE_CONFIG.logoUrl || defaultLogoImg);

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden bg-white shrink-0 select-none transition-transform ${dimensionClass} ${borderClass} ${ringStyle} ${shadowStyle} ${className}`}
    >
      <img
        src={activeSrc}
        alt="Ali - Sem Saída"
        className="w-full h-full object-contain"
        referrerPolicy="no-referrer"
        loading="eager"
        onError={() => setImgError(true)}
      />
    </div>
  );
};

