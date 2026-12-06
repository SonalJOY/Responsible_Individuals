import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Sparkles, ArrowRight } from 'lucide-react';
import { impactService } from '../../services/api';

function useCountUp(targetVal, duration = 1600, start = false) {
  const [count, setCount] = useState(0);

  const num = useMemo(() => {
    if (typeof targetVal === 'number') return targetVal;
    return parseInt(String(targetVal || '0').replace(/[^0-9]/g, ''), 10) || 0;
  }, [targetVal]);

  useEffect(() => {
    if (!start) return;

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(num);
      return;
    }

    if (num <= 0) {
      setCount(0);
      return;
    }

    let startTime = null;
    let animationFrameId = null;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easeProgress * num));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setCount(num);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [num, duration, start]);

  return count;
}

/**
 * ImpactStats (Citizen Mobilization Network Banner):
 * Displays the Verified Grassroots Volunteers banner with a single primary
 * "Become a Volunteer" CTA linking to /volunteer without duplicating volunteer CTAs.
 */
export default function ImpactStats() {
  const [volunteerCountTarget, setVolunteerCountTarget] = useState(2500);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    async function fetchVolunteerStat() {
      try {
        const data = await impactService.getStatistics();
        if (Array.isArray(data) && data.length > 0) {
          const activeVol = data.find((s) => s.key === 'active_volunteers');
          if (activeVol) {
            const parsed =
              activeVol.raw_number !== undefined
                ? activeVol.raw_number
                : parseInt(String(activeVol.counter_value || '2500').replace(/[^0-9]/g, ''), 10);
            if (parsed > 0) {
              setVolunteerCountTarget(parsed);
            }
          }
        }
      } catch {
        // Fallback to verified baseline count (2500)
      }
    }
    fetchVolunteerStat();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const volunteerCountAnimated = useCountUp(volunteerCountTarget, 1600, inView);

  return (
    <section
      ref={sectionRef}
      className="impact-editorial-section"
      aria-label="Citizen Mobilization Network"
    >
      <div className="container">
        <div className="volunteer-prominent-ribbon">
          <div className="volunteer-ribbon-left">
            <div className="volunteer-ribbon-badge">
              <Sparkles size={14} className="text-accent" aria-hidden="true" />
              <span>CITIZEN MOBILIZATION NETWORK</span>
            </div>
            <div className="volunteer-count-hero">
              <span className="volunteer-count-number">
                {inView ? volunteerCountAnimated.toLocaleString('en-IN') : '0'}
                <span className="volunteer-count-plus">+</span>
              </span>
              <div className="volunteer-count-text">
                <h2 className="volunteer-count-heading">Verified Grassroots Volunteers</h2>
                <p className="volunteer-count-subtext">
                  Contributing over <strong>120,000+ verified service hours</strong> across 42 college chapters and corporate CSR alliances.
                </p>
              </div>
            </div>
          </div>

          <div className="volunteer-ribbon-right">
            <Link to="/volunteer" className="volunteer-join-btn">
              <HeartHandshake size={18} aria-hidden="true" />
              <span>Become a Volunteer</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .impact-editorial-section {
          background-color: transparent;
          padding: 3.5rem 0;
          position: relative;
        }

        .volunteer-prominent-ribbon {
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid rgba(226, 232, 240, 0.9);
          border-left: 5px solid #B45309;
          border-radius: 20px;
          padding: 2rem 2.5rem;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
          align-items: flex-start;
          justify-content: space-between;
        }

        @media (min-width: 992px) {
          .volunteer-prominent-ribbon {
            flex-direction: row;
            align-items: center;
            padding: 2.25rem 3rem;
          }
        }

        .volunteer-ribbon-left {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          max-width: 750px;
        }

        .volunteer-ribbon-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #B45309;
          text-transform: uppercase;
        }

        .volunteer-ribbon-badge .text-accent {
          color: #B45309;
        }

        .volunteer-count-hero {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        @media (min-width: 640px) {
          .volunteer-count-hero {
            flex-direction: row;
            align-items: baseline;
            gap: 1.5rem;
          }
        }

        .volunteer-count-number {
          font-family: var(--font-heading);
          font-size: 3.5rem;
          font-weight: 800;
          color: var(--charcoal-900, #0F172A);
          line-height: 1;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.03em;
        }

        .volunteer-count-plus {
          color: #B45309;
          margin-left: 2px;
        }

        .volunteer-count-text {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .volunteer-count-heading {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--charcoal-900, #0F172A);
          margin: 0;
        }

        .volunteer-count-subtext {
          font-size: 0.95rem;
          color: var(--text-secondary, #475569);
          line-height: 1.5;
          margin: 0;
        }

        .volunteer-join-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          background: #B45309;
          color: #FFFFFF;
          padding: 0.9rem 1.8rem;
          border-radius: var(--radius-pill, 9999px);
          font-weight: 700;
          font-size: 1rem;
          text-decoration: none;
          box-shadow: 0 4px 14px rgba(180, 83, 9, 0.28);
          transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          white-space: nowrap;
        }

        .volunteer-join-btn:hover {
          background: #92400E;
          color: #FFFFFF;
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(146, 64, 14, 0.36);
        }

        @media (prefers-reduced-motion: reduce) {
          .volunteer-count-number {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}
