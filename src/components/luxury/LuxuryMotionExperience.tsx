import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { BrandLogo } from '../BrandLogo';
import { Sparkles } from 'lucide-react';

export const LuxuryMotionExperience: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showLoader, setShowLoader] = useState(true);
  const [isLoaderFinished, setIsLoaderFinished] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const loaderRef = useRef<HTMLDivElement>(null);
  const logoWrapperRef = useRef<HTMLDivElement>(null);
  const logoTextRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Custom Cursor Refs
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });

  // 1. Verificação de Touch Device e Inicialização de Lenis Smooth Scroll
  useEffect(() => {
    const isTouch =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    setIsTouchDevice(isTouch);

    let lenis: Lenis | null = null;
    let rafId: number;

    try {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.2,
        syncTouch: false,
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };

      rafId = requestAnimationFrame(raf);
    } catch (err) {
      console.warn('Lenis smooth scroll running in fallback mode', err);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);

  // 2. Super Loader Cinematográfico (GSAP Timeline)
  useEffect(() => {
    // Verificar se já visualizou nesta sessão para não cansar o utilizador
    const hasSeenLoader = sessionStorage.getItem('semsaida_loader_seen');
    if (hasSeenLoader) {
      setShowLoader(false);
      setIsLoaderFinished(true);
      return;
    }

    if (!logoWrapperRef.current || !loaderRef.current) return;

    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem('semsaida_loader_seen', 'true');
        gsap.to(loaderRef.current, {
          opacity: 0,
          scale: 1.03,
          filter: 'blur(10px)',
          duration: 0.6,
          ease: 'power3.inOut',
          onComplete: () => {
            setShowLoader(false);
            setIsLoaderFinished(true);
          },
        });
      },
    });

    tl.fromTo(
      logoWrapperRef.current,
      { scale: 0, opacity: 0, rotation: -8, filter: 'blur(20px)' },
      {
        scale: 1.15,
        opacity: 1,
        rotation: 0,
        filter: 'blur(0px)',
        duration: 0.9,
        ease: 'power4.out',
      }
    )
      .to(logoWrapperRef.current, {
        scale: 1,
        duration: 0.35,
        ease: 'power2.out',
      })
      .fromTo(
        logoTextRef.current,
        { opacity: 0, y: 15, letterSpacing: '0.3em' },
        { opacity: 1, y: 0, letterSpacing: '0.15em', duration: 0.45, ease: 'power2.out' },
        '-=0.2'
      )
      .to({}, { duration: 0.3 }); // Pequena pausa dramática

    return () => {
      tl.kill();
    };
  }, []);

  // 3. Sistema de Partículas Luminosas / Poeira Estelar no Background (Canvas 60 FPS)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize, { passive: true });

    // Criar partículas com a paleta da marca: Vinho, Pêssego Dourado e Rosa
    const colors = [
      'rgba(226, 123, 136, 0.45)', // Rosa nobre
      'rgba(236, 161, 114, 0.45)', // Pêssego dourado
      'rgba(112, 55, 94, 0.35)',   // Vinho imperial
      'rgba(255, 255, 255, 0.5)',  // Brilho luz
    ];

    const particleCount = isTouchDevice ? 24 : 45;
    const particles = Array.from({ length: particleCount }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.2 + 0.8,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: -Math.random() * 0.5 - 0.1, // flutua para cima suavemente
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.8 + 0.2,
      pulseSpeed: Math.random() * 0.02 + 0.01,
      angle: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY;
        p.x += p.speedX;
        p.angle += p.pulseSpeed;

        // Reposicionar se sair do ecrã
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const currentOpacity = p.opacity * (0.6 + Math.sin(p.angle) * 0.4);

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.1, currentOpacity);
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isTouchDevice]);

  // 4. Cursor Customizado Premium & Microinterações Magnéticas (Apenas Desktop)
  useEffect(() => {
    if (isTouchDevice) return;

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };

      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Loop suave com interpolação linear (LERP) para o anel exterior do cursor
    let cursorRaf: number;
    const updateRing = () => {
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.18;

      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
      }

      cursorRaf = requestAnimationFrame(updateRing);
    };

    cursorRaf = requestAnimationFrame(updateRing);

    // Efeito de expansão do cursor ao passar sobre botões, produtos ou links
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest('button, a, input, select, [data-interactive="true"], [id^="product-card-"]');
      if (interactive && cursorRingRef.current) {
        cursorRingRef.current.classList.add('cursor-ring-active');
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest('button, a, input, select, [data-interactive="true"], [id^="product-card-"]');
      if (interactive && cursorRingRef.current) {
        cursorRingRef.current.classList.remove('cursor-ring-active');
      }
    };

    // Efeito Magnético sutil em botões marcados
    const handleMagneticMove = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-magnetic="true"]');
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = (e.clientX - centerX) * 0.25;
      const distY = (e.clientY - centerY) * 0.25;

      target.style.transform = `translate3d(${distX}px, ${distY}px, 0) scale(1.02)`;
    };

    const handleMagneticLeave = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-magnetic="true"]');
      if (!target) return;
      target.style.transform = `translate3d(0px, 0px, 0px) scale(1)`;
      target.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    };

    window.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('mouseout', handleMouseOut);
    window.addEventListener('mousemove', handleMagneticMove);
    window.addEventListener('mouseleave', handleMagneticLeave, true);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('mousemove', handleMagneticMove);
      window.removeEventListener('mouseleave', handleMagneticLeave, true);
      cancelAnimationFrame(cursorRaf);
    };
  }, [isTouchDevice]);

  return (
    <>
      {/* 1. SUPER LOADER CINEMATOGRÁFICO DE ABERTURA */}
      {showLoader && (
        <div
          ref={loaderRef}
          id="cinematic-super-loader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0C060B] text-white select-none overflow-hidden"
        >
          {/* Luzes de fundo com Aurora e Mesh Gradient */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-[#70375E]/35 blur-[120px] -top-24 -left-24 pointer-events-none animate-pulse" />
          <div className="absolute w-[450px] h-[450px] rounded-full bg-[#E27B88]/25 blur-[130px] -bottom-24 -right-24 pointer-events-none" />
          <div className="absolute w-[300px] h-[300px] rounded-full bg-[#ECA172]/20 blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

          {/* Efeito de Reflexo / Specular Sweep */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none animate-shine-sweep" />

          <div className="relative z-10 flex flex-col items-center text-center px-4">
            {/* Logo com Glow */}
            <div
              ref={logoWrapperRef}
              className="relative p-6 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-2xl shadow-[0_0_60px_rgba(112,55,94,0.5)]"
            >
              <div className="relative z-10">
                <BrandLogo size="xl" shape="circle" withRing withShadow />
              </div>
              {/* Brilho pulsante atrás do logo */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-[#70375E] via-[#E27B88] to-[#ECA172] opacity-30 blur-xl -z-10 animate-pulse" />
            </div>

            {/* Texto da Marca com Split Reveal */}
            <div ref={logoTextRef} className="mt-6 space-y-1.5 opacity-0">
              <span className="text-[10px] font-black tracking-[0.25em] uppercase text-[#ECA172] block">
                Loja Sem Saída • Luanda
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider">
                SEM SAÍDA
              </h1>
              <p className="text-xs text-white/70 font-light flex items-center justify-center gap-1.5 pt-1">
                <Sparkles className="w-3 h-3 text-[#E27B88]" />
                <span>Experiência Digital Exclusiva</span>
              </p>
            </div>

            {/* Linha de Progresso Ultra-Fina */}
            <div className="w-32 sm:w-48 h-[2px] bg-white/10 rounded-full mt-8 overflow-hidden relative">
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#70375E] via-[#E27B88] to-[#ECA172] w-full animate-loader-progress" />
            </div>

            {/* Botão Saltar para conveniência rápida */}
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem('semsaida_loader_seen', 'true');
                setShowLoader(false);
                setIsLoaderFinished(true);
              }}
              className="mt-6 text-[10px] uppercase font-bold tracking-widest text-white/40 hover:text-white/80 transition px-3 py-1 rounded-full border border-white/10"
            >
              Entrar na Loja
            </button>
          </div>
        </div>
      )}

      {/* 2. BACKGROUND VIVO: AURORA MESH + PARTÍCULAS CANVAS (60 FPS) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Camada Canvas de Partículas Luminosas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
        />

        {/* Efeito Aurora Mesh Gradient Subtil nas extremidades */}
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-gradient-to-br from-[#70375E]/10 to-[#E27B88]/10 blur-3xl pointer-events-none animate-aurora-slow" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-gradient-to-bl from-[#ECA172]/10 to-[#70375E]/10 blur-3xl pointer-events-none animate-aurora-reverse" />
        <div className="absolute -bottom-40 left-1/4 w-[500px] h-96 rounded-full bg-gradient-to-tr from-[#E27B88]/08 to-[#ECA172]/08 blur-3xl pointer-events-none" />
      </div>

      {/* 3. BESPOKE LUXURY CUSTOM CURSOR (Apenas Desktop Não-Touch) */}
      {!isTouchDevice && (
        <>
          <div
            ref={cursorDotRef}
            className="fixed top-0 left-0 w-2.5 h-2.5 bg-[#70375E] rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-multiply transition-opacity duration-300"
          />
          <div
            ref={cursorRingRef}
            className="fixed top-0 left-0 w-8 h-8 rounded-full border border-[#70375E]/40 pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 transition-[width,height,background-color,border-color] duration-200 backdrop-blur-[0.5px]"
          />
        </>
      )}

      {/* 4. CONTEÚDO PRINCIPAL DA APLICAÇÃO */}
      <div className="relative z-10">{children}</div>
    </>
  );
};
