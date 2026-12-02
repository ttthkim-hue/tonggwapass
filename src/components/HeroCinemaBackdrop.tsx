'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/siteConfig';

export function HeroCinemaBackdrop() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(false);

  const posterSrc = `${SITE_CONFIG.basePath}/hero-cinema-poster.webp`;
  const videoSrc = `${SITE_CONFIG.basePath}/hero-cinema.mp4`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      video.pause();
      setPaused(true);
      return;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setPaused(true);
      });
    }
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  };

  return (
    <>
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover object-[right_52%] opacity-95 pointer-events-none select-none"
        width={1280}
        height={720}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={posterSrc}
        aria-hidden="true"
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      {/* Directional dark-obsidian readability scrim keeping left headline WCAG AAA sharp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(5,12,24,0.96) 0%, rgba(5,12,24,0.84) 42%, rgba(5,12,24,0.18) 68%, rgba(5,12,24,0.04) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(5,12,24,1) 0%, rgba(5,12,24,0) 100%)',
        }}
      />

      {/* Discreet cinema reel playback control */}
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={paused ? '배경 영상 재생' : '배경 영상 일시정지'}
        className="no-print absolute right-4 bottom-4 sm:right-6 sm:bottom-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090E1A]/70 backdrop-blur-md border border-white/15 text-[12px] font-semibold text-slate-300 hover:text-white hover:border-white/30"
      >
        {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        <span>{paused ? '영상 재생' : '일시정지'}</span>
      </button>
    </>
  );
}
