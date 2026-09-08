import React from 'react';

export interface SocialIconProps {
  className?: string;
  variant?: 'color' | 'white' | 'monochrome';
  size?: number | string;
}

/**
 * Logotipo Oficial do TikTok
 * Design autêntico com a nota musical e os acentos característicos Ciano (#25F4EE) e Vermelho/Magenta (#FE2C55).
 */
export const TikTokIcon: React.FC<SocialIconProps> = ({
  className = 'w-4 h-4',
  variant = 'color',
}) => {
  if (variant === 'white') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
      </svg>
    );
  }

  // Versão colorida oficial com as nuances 3D (Ciano + Vermelho Neon + Branco)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Camada Ciano (#25F4EE) */}
      <path
        d="M18.8 6.2a4.83 4.83 0 0 1-3.77-4.25V1.5h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V8.9a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 4.2 19.6a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.03-.09z"
        fill="#25F4EE"
      />
      {/* Camada Vermelha / Magenta (#FE2C55) */}
      <path
        d="M20.2 7.1a4.83 4.83 0 0 1-3.77-4.25V2.4h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.8a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.6 20.5a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.03-.09z"
        fill="#FE2C55"
      />
      {/* Camada Central Branca */}
      <path
        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

/**
 * Logotipo Oficial do Instagram
 * Apresenta o clássico gradiente multicolorido oficial (Amarelo, Rosa, Roxo, Magenta e Azul)
 * e o glifo autêntico da câmara fotográfica.
 */
export const InstagramIcon: React.FC<SocialIconProps> = ({
  className = 'w-4 h-4',
  variant = 'color',
}) => {
  if (variant === 'white') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="instagram-gradient" cx="30%" cy="107%" r="135%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      {/* Fundo com Gradiente Oficial */}
      <rect width="24" height="24" rx="6" fill="url(#instagram-gradient)" />
      {/* Contorno da Câmera em Branco */}
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.6"
      />
      {/* Lente Central */}
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
      {/* Flash */}
      <circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * Logotipo Oficial do Facebook
 * Círculo Azul Oficial (#1877F2) com o 'f' branco clássico e proporção original da Meta.
 */
export const FacebookIcon: React.FC<SocialIconProps> = ({
  className = 'w-4 h-4',
  variant = 'color',
}) => {
  if (variant === 'white') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
        fill="#1877F2"
      />
      <path
        d="M16.671 15.482l.532-3.47h-3.328v-2.25c0-.949.465-1.874 1.956-1.874h1.533V4.935s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.233H7.078v3.47h3.067v8.385c.613.096 1.24.145 1.875.145.635 0 1.262-.049 1.875-.145v-8.385h2.776z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

/**
 * Logotipo Oficial do YouTube
 * Retângulo arredondado Vermelho Oficial (#FF0000) com o triângulo Play branco proporcional.
 */
export const YouTubeIcon: React.FC<SocialIconProps> = ({
  className = 'w-4 h-4',
  variant = 'color',
}) => {
  if (variant === 'white') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.75 15.02V8.98l6 3.02-6 3.02z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
        fill="#FF0000"
      />
      <polygon points="9.75,15.02 15.75,12 9.75,8.98" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * Logotipo Oficial do WhatsApp
 * Balão de conversa Verde Oficial (#25D366) com o fone de telefone branco clássico e contorno de cauda.
 */
export const WhatsAppIcon: React.FC<SocialIconProps> = ({
  className = 'w-4 h-4',
  variant = 'color',
}) => {
  if (variant === 'white') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.18-.573c.974.534 1.967.818 3.151.819 3.182 0 5.769-2.587 5.77-5.766.001-3.182-2.586-5.761-5.77-5.761zm3.395 8.167c-.143.402-1.018.767-1.397.816-.38.049-.877.07-2.883-.715-1.724-.674-2.833-2.42-2.919-2.535-.086-.115-.7-.931-.7-1.776 0-.845.444-1.261.602-1.433.158-.172.344-.215.459-.215.115 0 .23 0 .33.006.105.006.246-.04.385.294.144.344.487 1.19.53 1.277.043.086.072.187.014.302-.057.115-.086.187-.172.287-.086.1-.18.223-.257.3-.086.086-.176.18-.076.352.1.172.443.731.95 1.183.652.58 1.202.76 1.374.846.172.086.273.072.373-.043.1-.115.43-.502.545-.674.115-.172.23-.143.387-.086.158.057 1.004.473 1.176.56.172.086.287.129.33.201.043.072.043.416-.1.818zM12 2C6.477 2 2 6.477 2 12c0 1.891.528 3.66 1.447 5.174L2 22l4.965-1.405C8.423 21.503 10.158 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="11" fill="#25D366" />
      <path
        d="M17.5 14.3c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
