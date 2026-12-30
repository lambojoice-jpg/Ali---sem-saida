import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Megaphone, Play, Sparkles, Tag } from 'lucide-react';
import { Campaign, CampaignSeason } from '../types';
import { resolveVideoMedia } from '../lib/productsStore';

interface CampaignBannerProps {
  campaigns: Campaign[];
}

const SEASON_LABELS: Record<CampaignSeason, string> = {
  PROMOCAO: 'PROMOÇÃO',
  NATAL: 'NATAL',
  BLACK_FRIDAY: 'BLACK FRIDAY',
  ANO_NOVO: 'ANO NOVO',
  CAMPANHA: 'CAMPANHA',
  ANUNCIO: 'ANÚNCIO',
};

export const CampaignBanner: React.FC<CampaignBannerProps> = ({ campaigns }) => {
  const activeCampaigns = useMemo(() => campaigns.filter((c) => c.isActive), [campaigns]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showMedia, setShowMedia] = useState(false);
  const [failedMediaUrl, setFailedMediaUrl] = useState<string | null>(null);

  useEffect(() => {
    if (activeCampaigns.length <= 1) return;
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        setActiveIndex((prev) => (prev + 1) % activeCampaigns.length);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [activeCampaigns.length]);

  useEffect(() => {
    if (activeIndex >= activeCampaigns.length) {
      setActiveIndex(0);
    }
  }, [activeCampaigns.length, activeIndex]);

  if (activeCampaigns.length === 0) return null;

  const current = activeCampaigns[activeIndex] || activeCampaigns[0];
  const rawBg = (current.bgColor || '').trim();
  const bgColor = !rawBg || /^#(70375E|5D2B4E|5F2B4E|451B38)$/i.test(rawBg) ? '#9E0B55' : rawBg;
  const textColor = current.textColor || '#FFFFFF';
  const hasMedia = current.mediaType !== 'none' && Boolean(current.mediaUrl?.trim());
  const campaignMedia =
    current.mediaType === 'video' && current.mediaUrl
      ? resolveVideoMedia(current.mediaUrl)
      : null;

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % activeCampaigns.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + activeCampaigns.length) % activeCampaigns.length);
  };

  return (
    <section
      id="campaign-banner-section"
      aria-label="Campanhas e Promoções Ativas"
      className="w-full relative overflow-hidden border-b border-black/10 shadow-sm"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      {/* Animated Marquee Strip */}
      <div className="flex items-center h-9 sm:h-10 relative">
        <div
          className="shrink-0 z-10 h-full px-3 flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-wider border-r border-white/15 shadow-sm"
          style={{ backgroundColor: bgColor }}
        >
          {current.season === 'NATAL' || current.season === 'ANO_NOVO' ? (
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
          ) : current.season === 'BLACK_FRIDAY' || current.season === 'PROMOCAO' ? (
            <Tag className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="hidden xs:inline">{SEASON_LABELS[current.season] || 'DESTAQUE'}</span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="animate-semsaida-marquee items-center text-xs sm:text-sm font-bold tracking-wide">
            <span className="px-6 inline-flex items-center gap-2">
              <span>{current.marqueeText}</span>
              <span className="opacity-50">•</span>
            </span>
            <span className="px-6 inline-flex items-center gap-2" aria-hidden="true">
              <span>{current.marqueeText}</span>
              <span className="opacity-50">•</span>
            </span>
            <span className="px-6 inline-flex items-center gap-2" aria-hidden="true">
              <span>{current.marqueeText}</span>
              <span className="opacity-50">•</span>
            </span>
            <span className="px-6 inline-flex items-center gap-2" aria-hidden="true">
              <span>{current.marqueeText}</span>
              <span className="opacity-50">•</span>
            </span>
          </div>
        </div>

        <div
          className="shrink-0 z-10 h-full flex items-center gap-1 px-2 border-l border-white/15"
          style={{ backgroundColor: bgColor }}
        >
          {hasMedia && (
            <button
              type="button"
              onClick={() => setShowMedia((prev) => !prev)}
              className="px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black bg-white/15 hover:bg-white/25 transition flex items-center gap-1 whitespace-nowrap"
              title={showMedia ? 'Ocultar flyer ou vídeo' : 'Ver flyer ou vídeo da campanha'}
            >
              {current.mediaType === 'video' && <Play className="w-3 h-3" />}
              <span>{showMedia ? 'Ocultar' : current.mediaType === 'video' ? 'Ver Vídeo' : 'Ver Flyer'}</span>
            </button>
          )}

          {activeCampaigns.length > 1 && (
            <div className="hidden sm:flex items-center">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1 rounded-md hover:bg-white/15 transition"
                aria-label="Campanha anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-1 rounded-md hover:bg-white/15 transition"
                aria-label="Próxima campanha"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Campaign Flyer Image / Video (mounted only when opened to avoid wasted bandwidth) */}
      {hasMedia && showMedia && (
        <div className="overflow-hidden bg-black/20 py-3 px-3 sm:px-6 transition-all duration-300">
          <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden bg-black/40 shadow-lg border border-white/15">
            {current.mediaType === 'image' && current.mediaUrl && (
              <a
                href={current.linkUrl || undefined}
                target={current.linkUrl ? '_blank' : undefined}
                rel={current.linkUrl ? 'noopener noreferrer' : undefined}
                className="block relative bg-black/60"
              >
                {failedMediaUrl === current.mediaUrl ? (
                  <div className="py-10 px-4 text-center text-white/90 text-xs font-semibold">
                    Não foi possível carregar a imagem desta campanha agora.
                  </div>
                ) : (
                  <img
                    src={current.mediaUrl}
                    alt={current.title}
                    onError={() => setFailedMediaUrl(current.mediaUrl || null)}
                    className="w-full max-h-[420px] object-contain mx-auto bg-black/60"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3 sm:p-4 text-white pointer-events-none">
                  <p className="text-xs sm:text-sm font-black drop-shadow-sm">{current.title}</p>
                </div>
              </a>
            )}

            {current.mediaType === 'video' && campaignMedia && (
              <div className="aspect-video w-full max-h-[380px] bg-black">
                {campaignMedia.mode === 'iframe' ? (
                  <iframe
                    src={campaignMedia.src}
                    title={current.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : campaignMedia.mode === 'video' ? (
                  <video
                    src={campaignMedia.src}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center text-white">
                    <a
                      href={campaignMedia.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-white text-[#9E0B55] font-bold text-xs inline-flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>{campaignMedia.actionLabel}</span>
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
