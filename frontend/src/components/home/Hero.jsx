import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Sparkles } from 'lucide-react';
import riLogo from '../../assets/ri-logo.png';
import FoldText from './FoldText';
import { BRAND_IDENTITY, HERO_TRUST_INDICATORS } from '../../data/organizationConfig';

const SLOW_MOTION_PLAYBACK_RATE = 0.5;

const HERO_COLLAGE_VIDEOS = [
  {
    id: 'bg1',
    src: '/videos/bg1.mp4',
    poster: '/images/about-hero.jpg',
    position: 'left',
    alt: 'Responsible Individuals grassroots community action scene 1',
  },
  {
    id: 'bg2',
    src: '/videos/bg2.mp4',
    poster: '/images/about-vision.jpg',
    position: 'center',
    alt: 'Responsible Individuals grassroots community action scene 2',
  },
  {
    id: 'bg3',
    src: '/videos/bg3.mp4',
    poster: '/images/about-mission.jpg',
    position: 'right',
    alt: 'Responsible Individuals grassroots community action scene 3',
  },
];

export default function Hero() {
  const videoRefs = useRef({});
  const [videoErrors, setVideoErrors] = useState({});
  const [reducedMotion, setReducedMotion] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  ));

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const listener = (e) => setReducedMotion(e.matches);
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
  }, []);

  const applySlowMotion = useCallback((videoEl) => {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.defaultPlaybackRate = SLOW_MOTION_PLAYBACK_RATE;
    videoEl.playbackRate = SLOW_MOTION_PLAYBACK_RATE;
  }, []);

  useEffect(() => {
    const videos = Object.values(videoRefs.current).filter(Boolean);

    if (reducedMotion) {
      videos.forEach((videoEl) => {
        videoEl.pause();
      });
      return undefined;
    }

    const startAllVideos = () => {
      videos.forEach((videoEl) => {
        applySlowMotion(videoEl);
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Browser autoplay policy prevented immediate playback; handled gracefully
          });
        }
      });
    };

    startAllVideos();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        startAllVideos();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      videos.forEach((videoEl) => {
        videoEl.pause();
      });
    };
  }, [reducedMotion, applySlowMotion]);

  const handleVideoError = useCallback((id) => {
    setVideoErrors((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  return (
    <section className="hero-editorial-root">
      {/* 1. Three-Video Slow-Motion Cinematic Collage Background (z-index: 0) */}
      <div className="hero-video-collage" aria-hidden="true">
        {HERO_COLLAGE_VIDEOS.map((item) => {
          const showFallback = reducedMotion || Boolean(videoErrors[item.id]);
          return (
            <div
              key={item.id}
              className={`hero-collage-panel hero-collage-panel--${item.position}`}
            >
              {!showFallback ? (
                <video
                  ref={(el) => {
                    if (el) {
                      videoRefs.current[item.id] = el;
                    } else {
                      delete videoRefs.current[item.id];
                    }
                  }}
                  src={item.src}
                  poster={item.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  controls={false}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="hero-collage-video"
                  onLoadedMetadata={(e) => applySlowMotion(e.currentTarget)}
                  onCanPlay={(e) => applySlowMotion(e.currentTarget)}
                  onPlay={(e) => applySlowMotion(e.currentTarget)}
                  onError={() => handleVideoError(item.id)}
                />
              ) : (
                <img
                  src={item.poster}
                  alt={item.alt}
                  className="hero-collage-video"
                  loading="eager"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* 2. Consistent Semi-Transparent Dark Scrim Overlay for High Text Readability (z-index: 1) */}
      <div className="hero-video-bg-overlay" aria-hidden="true" />

      {/* 3. Foreground Hero Content (z-index: 10 - strictly above Dot Grid & Video) */}
      <div className="container hero-layout-container">
        {/* Top Eyebrow Badge — Year removed per verification */}
        <div className="hero-eyebrow-wrap hero-fade-item" style={{ animationDelay: '0.05s' }}>
          <div className="hero-badge-pill">
            <img src={riLogo} alt="" className="hero-badge-mini-logo" />
            <Sparkles size={14} className="hero-badge-sparkle" aria-hidden="true" />
            <span>{BRAND_IDENTITY.heroLabel}</span>
          </div>
        </div>

        {/* FoldText Entrance Heading — Exactly Single Instance H1 */}
        <h1 className="hero-heading-wrapper">
          <FoldText
            text="We are Responsible Individuals who believe change begins with us."
            splitBy="word"
            hinge="top"
            duration={0.8}
            stagger={0.04}
            ease="power3.out"
            perspective={800}
            creaseShading={0.28}
            trigger="mount"
            fontSize="clamp(30px, 3.6vw, 54px)"
            fontWeight={800}
            color="#FFFFFF"
            highlightWords={['Responsible', 'Individuals']}
            highlightColor="#FBBF24"
            className="hero-fold-headline"
          />
        </h1>

        {/* Supporting Subheading */}
        <p className="hero-subtagline hero-fade-item" style={{ animationDelay: '0.2s' }}>
          Empowering individuals, creating sustainable impacts.
        </p>

        {/* Organizational Origin Paragraph */}
        <p className="hero-mission-lead hero-fade-item" style={{ animationDelay: '0.32s' }}>
          Responsible Individuals began with a simple belief that small, consistent actions can create a big change. A group of like-minded individuals came together, united by a shared vision of a better world—one where education opens doors, health empowers lives, the environment thrives, and communities rise together.
        </p>

        {/* Retained Organizational Description */}
        <p className="hero-org-description hero-fade-item" style={{ animationDelay: '0.42s' }}>
          Responsible Individuals connects communities, volunteers, donors, and corporate CSR partners through transparent, data-driven grassroots action to solve water, ecological, and educational challenges.
        </p>

        {/* CTA Cluster */}
        <div className="hero-cta-cluster hero-fade-item" style={{ animationDelay: '0.52s' }}>
          <Link to="/projects" className="btn-editorial-primary">
            <span>Explore Our Work</span>
            <div className="btn-arrow-circle" aria-hidden="true">
              <ArrowRight size={16} />
            </div>
          </Link>
          <Link to="/volunteer" className="btn-editorial-secondary">
            <span>Join as a Volunteer</span>
          </Link>
        </div>

        {/* Updated Trust Indicators */}
        <div className="hero-proof-bar hero-fade-item" style={{ animationDelay: '0.62s' }} aria-label="Organization trust indicators">
          {HERO_TRUST_INDICATORS.map((indicator) => (
            <div key={indicator.id} className="proof-item">
              <CheckCircle size={16} className="proof-icon" aria-hidden="true" />
              <span>{indicator.label}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .hero-editorial-root {
          position: relative;
          min-height: calc(100vh - 78px);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 2.4rem 1.5rem 2.25rem 1.5rem;
          background-color: #0F172A;
          width: 100%;
        }

        /* 1. Three-Video Slow-Motion Cinematic Collage Background: z-index: 0 */
        .hero-video-collage {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-template-rows: 1fr;
          gap: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
          background-color: #0F172A;
        }

        .hero-collage-panel {
          position: relative;
          width: 100%;
          height: 100%;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
          background-color: #0F172A;
        }

        .hero-collage-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          pointer-events: none;
          filter: brightness(0.84) contrast(1.05);
        }

        /* 2. Consistent Semi-Transparent Dark Scrim Overlay across all 3 panels: z-index: 1 */
        .hero-video-bg-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(15, 23, 42, 0.72) 0%,
            rgba(15, 23, 42, 0.64) 48%,
            rgba(15, 23, 42, 0.82) 100%
          );
          z-index: 1;
          pointer-events: none;
        }

        /* Responsive Collage: Keep 3 equal horizontal columns on desktop & tablet;
           stack all 3 panels vertically on narrow mobile viewports so none become thin slivers */
        @media (max-width: 639px) {
          .hero-video-collage {
            grid-template-columns: 1fr;
            grid-template-rows: repeat(3, minmax(0, 1fr));
          }
        }

        /* 3. Foreground Hero Layout: z-index: 10 (strictly above Dot Grid z-index: 2) */
        .hero-layout-container {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          max-width: 980px;
          margin: 0 auto;
          width: 100%;
        }

        .hero-eyebrow-wrap {
          margin-bottom: 1.1rem;
        }

        .hero-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(186, 230, 253, 0.42);
          padding: 0.42rem 1.2rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.84rem;
          font-weight: 700;
          color: #FFFFFF;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25);
          letter-spacing: 0.03em;
        }

        .hero-badge-mini-logo {
          width: 22px;
          height: 22px;
          object-fit: contain;
          filter: brightness(1.15);
        }

        .hero-badge-sparkle {
          color: #7DD3FC;
        }

        /* Hero FoldText Headline */
        .hero-heading-wrapper {
          position: relative;
          width: 100%;
          margin: 0 0 0.85rem 0;
          padding: 0;
          font-size: inherit;
          font-weight: inherit;
          text-align: center;
          display: block;
        }

        .hero-fold-headline {
          font-family: var(--font-heading, "Outfit", sans-serif);
          text-align: center;
          display: inline-block;
          max-width: 940px;
          line-height: 1.14;
          filter: drop-shadow(0 4px 18px rgba(0, 0, 0, 0.45));
        }

        .hero-subtagline {
          font-family: var(--font-heading, "Outfit", sans-serif);
          font-size: clamp(1.1rem, 1.65vw, 1.4rem);
          font-weight: 700;
          color: #FDE68A;
          line-height: 1.4;
          margin: 0 auto 1rem auto;
          max-width: 760px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
          letter-spacing: -0.01em;
        }

        .hero-mission-lead {
          font-family: var(--font-body);
          font-size: clamp(0.98rem, 1.18vw, 1.1rem);
          line-height: 1.68;
          color: #F8FAFC;
          max-width: 790px;
          margin: 0 auto 0.85rem auto;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.55);
          font-weight: 400;
        }

        .hero-org-description {
          font-family: var(--font-body);
          font-size: clamp(0.9rem, 1.05vw, 0.98rem);
          line-height: 1.6;
          color: #E2E8F0;
          max-width: 740px;
          margin: 0 auto 1.65rem auto;
          padding-top: 0.75rem;
          border-top: 1px solid rgba(255, 255, 255, 0.16);
          text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
          font-weight: 500;
        }

        /* CTA Buttons Cluster */
        .hero-cta-cluster {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1.75rem;
        }

        .btn-editorial-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          background: #F59E0B;
          color: #0F172A;
          font-weight: 800;
          font-size: 1rem;
          padding: 0.82rem 1.75rem;
          border-radius: var(--radius-pill, 9999px);
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.32);
          transition: background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
          text-decoration: none;
        }

        .btn-editorial-primary:hover {
          background: #FBBF24;
          color: #0F172A;
          transform: translateY(-2px);
          box-shadow: 0 10px 26px rgba(251, 191, 36, 0.42);
        }

        .btn-arrow-circle {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: rgba(15, 23, 42, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.25s ease;
        }

        .btn-editorial-primary:hover .btn-arrow-circle {
          transform: translateX(4px);
        }

        .btn-editorial-secondary {
          display: inline-flex;
          align-items: center;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          color: #FFFFFF;
          font-weight: 700;
          font-size: 1rem;
          padding: 0.82rem 1.75rem;
          border-radius: var(--radius-pill, 9999px);
          border: 1.5px solid rgba(255, 255, 255, 0.45);
          transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
          text-decoration: none;
        }

        .btn-editorial-secondary:hover {
          background: rgba(255, 255, 255, 0.2);
          border-color: #FFFFFF;
          color: #FFFFFF;
          transform: translateY(-2px);
        }

        /* Proof Bar / Trust Indicators */
        .hero-proof-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 1rem 2rem;
          padding-top: 1.2rem;
          border-top: 1px solid rgba(255, 255, 255, 0.2);
          width: 100%;
          max-width: 820px;
        }

        .proof-item {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: #F8FAFC;
          font-size: 0.9rem;
          font-weight: 600;
        }

        .proof-icon {
          color: #7DD3FC;
          flex-shrink: 0;
        }

        /* Subtle Fade In Animation */
        .hero-fade-item {
          animation: heroFadeIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
          transform: translateY(14px);
        }

        @keyframes heroFadeIn {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .hero-editorial-root {
            padding: 2.75rem 1.25rem 3rem 1.25rem;
            min-height: auto;
          }
          .hero-eyebrow-wrap {
            margin-bottom: 0.95rem;
          }
          .hero-mission-lead {
            margin-bottom: 0.75rem;
          }
          .hero-org-description {
            margin-bottom: 1.45rem;
          }
          .hero-cta-cluster {
            flex-direction: column;
            width: 100%;
            gap: 0.85rem;
            margin-bottom: 1.5rem;
          }
          .btn-editorial-primary,
          .btn-editorial-secondary {
            width: 100%;
            justify-content: center;
          }
          .hero-proof-bar {
            gap: 0.75rem;
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>
    </section>
  );
}
