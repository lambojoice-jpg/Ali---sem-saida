import React, { useState } from 'react';
import {
  ShoppingBag,
  MessageCircle,
  Phone,
  Sparkles,
  Facebook,
  Instagram,
  Youtube,
  Music,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateHome: () => void;
  onOpenWhatsApp: () => void;
  onOpenAIAssistant?: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  onNavigateHome,
  onOpenWhatsApp,
  onOpenAIAssistant,
  isAdmin = false,
  onOpenAdmin,
}) => {
  const [logoClickCount, setLogoClickCount] = useState(0);

  const handleBrandClick = () => {
    onNavigateHome();
    const nextCount = logoClickCount + 1;
    setLogoClickCount(nextCount);

    if (nextCount >= 3) {
      if (onOpenAdmin) onOpenAdmin();
      setLogoClickCount(0);
    } else {
      setTimeout(() => setLogoClickCount(0), 3000);
    }
  };

  return (
    <header id="app-main-header" className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-gray-100 shadow-xs">
      {/* Top micro bar with official delivery banner and official social networks */}
      <div className="bg-[#70375E] text-white px-3 py-1.5 text-[11px] font-medium flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 text-[#ECA172] shrink-0" />
          <span className="truncate">Entregas rápidas em Luanda • Morro Bento &amp; São Paulo</span>
        </div>

        {/* Official Social Links (TikTok, YouTube, Instagram, Facebook) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 text-white/90">
          <span className="text-[10px] text-white/60 hidden md:inline font-bold uppercase tracking-wider">
            Redes Oficiais:
          </span>

          {/* TikTok */}
          <a
            id="top-social-tiktok"
            href={STORE_CONFIG.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#ECA172] flex items-center gap-1 transition px-1.5 py-0.5 rounded hover:bg-white/10"
            title={`TikTok: ${STORE_CONFIG.tiktok}`}
            aria-label="TikTok Oficial"
          >
            <Music className="w-3 h-3 text-[#ECA172]" />
            <span className="hidden sm:inline text-[10px] font-bold">TikTok</span>
          </a>

          {/* Instagram */}
          <a
            id="top-social-instagram"
            href={STORE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#ECA172] flex items-center gap-1 transition px-1.5 py-0.5 rounded hover:bg-white/10"
            title={`Instagram: ${STORE_CONFIG.instagram}`}
            aria-label="Instagram Oficial"
          >
            <Instagram className="w-3 h-3 text-[#E27B88]" />
            <span className="hidden sm:inline text-[10px] font-bold">Instagram</span>
          </a>

          {/* YouTube */}
          <a
            id="top-social-youtube"
            href={STORE_CONFIG.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#ECA172] flex items-center gap-1 transition px-1.5 py-0.5 rounded hover:bg-white/10"
            title="Canal Oficial Sem Saída no YouTube"
            aria-label="YouTube Oficial"
          >
            <Youtube className="w-3 h-3 text-red-400" />
            <span className="hidden sm:inline text-[10px] font-bold">YouTube</span>
          </a>

          {/* Facebook */}
          <a
            id="top-social-facebook"
            href={STORE_CONFIG.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#ECA172] flex items-center gap-1 transition px-1.5 py-0.5 rounded hover:bg-white/10"
            title="Facebook Oficial: Ali - Sem Saída"
            aria-label="Facebook Oficial"
          >
            <Facebook className="w-3 h-3 text-[#1877F2]" />
            <span className="hidden md:inline text-[10px] font-bold">Facebook</span>
          </a>
        </div>
      </div>

      {/* Main navigation header */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Brand identity (3-click secret admin trigger for owner) */}
        <button
          id="header-brand-btn"
          onClick={handleBrandClick}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
          title="Sem Saída Luanda"
        >
          {/* Official Brand Logo */}
          <div className="group-hover:scale-105 transition-transform duration-200 shrink-0">
            <BrandLogo size="lg" shape="rounded" withRing withShadow />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg tracking-tight text-[#70375E] leading-none">
                SEM SAÍDA
              </span>
            </div>
            <p className="text-[11px] text-[#E27B88] font-bold leading-tight">
              Ali Sem Saída • Luanda
            </p>
          </div>
        </button>

        {/* Quick action buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* AI Assistant CTA Button */}
          {onOpenAIAssistant && (
            <button
              id="header-ai-btn"
              type="button"
              onClick={onOpenAIAssistant}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#70375E]/10 to-[#9A4C84]/15 hover:from-[#70375E]/20 hover:to-[#9A4C84]/25 text-[#70375E] border border-[#70375E]/20 active:scale-95 transition text-xs font-bold shadow-2xs group"
              title="Assistente IA: Uso & Resolução de Problemas"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#70375E] group-hover:rotate-12 transition-transform" />
              <span className="hidden sm:inline">IA Materiais</span>
            </button>
          )}

          {/* Contacto Direto Telefónico 947 876 304 (Reposicionado para a barra de acções principal) */}
          <a
            id="header-phone-contact-btn"
            href={`tel:${STORE_CONFIG.phonePrimary}`}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FAF6F8] hover:text-[#70375E] text-gray-800 text-xs font-bold border border-gray-200 transition active:scale-95 shadow-2xs"
            title="Ligar para o atendimento: 947 876 304"
          >
            <Phone className="w-3.5 h-3.5 text-[#70375E]" />
            <span>947 876 304</span>
          </a>

          {/* Contacto Telefónico Mobile (ícone de chamada direta) */}
          <a
            id="header-phone-mobile-btn"
            href={`tel:${STORE_CONFIG.phonePrimary}`}
            className="flex md:hidden p-2 rounded-lg text-gray-700 hover:text-[#70375E] hover:bg-gray-100 transition"
            title="Ligar para 947 876 304"
            aria-label="Ligar para 947 876 304"
          >
            <Phone className="w-4 h-4 text-[#70375E]" />
          </a>

          {/* Admin Access Button - ONLY shown if logged in as Admin */}
          {isAdmin && onOpenAdmin && (
            <button
              id="header-admin-btn"
              type="button"
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg active:scale-95 transition text-xs font-bold border bg-[#70375E] text-white border-[#70375E] shadow-2xs animate-fade-in"
              title="Painel de Administração Activo"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#ECA172]" />
              <span className="hidden sm:inline">Painel Admin</span>
            </button>
          )}

          {/* WhatsApp Quick CTA */}
          <button
            id="header-whatsapp-btn"
            onClick={onOpenWhatsApp}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366]/10 text-[#075E54] hover:bg-[#25D366]/20 transition text-xs font-semibold"
            title="Falar no WhatsApp oficial"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span className="hidden xs:inline">WhatsApp</span>
          </button>

          {/* Cart trigger button */}
          <button
            id="header-cart-btn"
            onClick={onOpenCart}
            className="relative p-2 rounded-lg text-[#70375E] hover:bg-gray-100 transition focus:outline-none"
            aria-label="Abrir Carrinho"
          >
            <ShoppingBag className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#E27B88] text-white text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-xs animate-in zoom-in-75">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

