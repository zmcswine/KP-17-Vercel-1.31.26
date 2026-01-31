'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';

type Slide = { src: string; alt: string };

export default function ImageCarousel() {
  const slides: Slide[] = useMemo(
    () => [
      { src: '/images/kp-confident.png', alt: 'KP confident' },
      { src: '/images/kp-fierce.png', alt: 'KP fierce' },
      { src: '/images/kp-youtube-banner.png', alt: 'KP YouTube banner' },
      { src: '/images/kp-silhouette.png', alt: 'KP brand badge' },
    ],
    []
  );

  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const go = (next: number) => {
    const len = slides.length;
    setIndex(((next % len) + len) % len);
  };

  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  // Autoplay
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 4500);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [slides.length]);

  // Keyboard arrows
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    const end = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    if (start == null || end == null) return;
    const delta = start - end;
    if (Math.abs(delta) < 35) return; // ignore tiny swipes
    if (delta > 0) next();
    else prev();
  };

  return (
    <div className="carousel" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} aria-roledescription="carousel">
      <button className="carouselBtn left" onClick={prev} aria-label="Previous image">
        ‹
      </button>

      <div className="carouselViewport">
        <div className="carouselTrack" style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((s) => (
            <div className="carouselSlide" key={s.src}>
              <div className="carouselMedia">
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 768px) 92vw, 900px"
                  style={{ objectFit: 'contain' }}
                  priority={s.src === '/images/kp-confident.png'}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className="carouselBtn right" onClick={next} aria-label="Next image">
        ›
      </button>

      <div className="carouselDots" aria-label="Carousel pagination">
        {slides.map((_, i) => (
          <button
            key={i}
            className={i === index ? 'dot active' : 'dot'}
            onClick={() => go(i)}
            aria-label={`Go to image ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
