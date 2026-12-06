import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  Target,
  GraduationCap,
  HeartPulse,
  TreePine,
  Users,
  ArrowRight,
  Compass,
} from 'lucide-react';

/**
 * VisionMissionSection:
 * Placed immediately after the Hero so visitors understand why Responsible Individuals
 * exists, its approved Vision & Mission, and its four grassroots commitment pillars
 * before exploring specific programs.
 *
 * Uses color-blind-safe brand accents (Deep Navy, Deep Saffron, Royal Blue, Deep Teal, Deep Indigo)
 * with WCAG AA contrast throughout.
 */
export default function VisionMissionSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const commitments = [
    {
      id: 'education',
      label: 'Education',
      detail: 'Opening doors through experiential learning, classroom upgrades, and digital literacy.',
      icon: GraduationCap,
      accent: '#B45309',
      tint: '#FFF7ED',
      border: 'rgba(180, 83, 9, 0.22)',
    },
    {
      id: 'health',
      label: 'Health',
      detail: 'Empowering lives with holistic hygiene, sanitation, and safe drinking water access.',
      icon: HeartPulse,
      accent: '#1D4ED8',
      tint: '#EFF6FF',
      border: 'rgba(29, 78, 216, 0.22)',
    },
    {
      id: 'environment',
      label: 'Environmental Sustainability',
      detail: 'Championing lake rejuvenation, biodiversity planting, and clean community ecosystems.',
      icon: TreePine,
      accent: '#0F766E',
      tint: '#F0FDFA',
      border: 'rgba(15, 118, 110, 0.22)',
    },
    {
      id: 'community',
      label: 'Community Development',
      detail: 'Uniting citizens, volunteers, and partners for long-term grassroots ownership.',
      icon: Users,
      accent: '#4338CA',
      tint: '#EEF2FF',
      border: 'rgba(67, 56, 202, 0.22)',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="vision-mission"
      className={`vm-home-section ${isVisible ? 'is-revealed' : ''}`}
      aria-labelledby="vm-section-title"
    >
      <div className="container">
        {/* Section Header */}
        <div className="vm-header">
          <div className="vm-eyebrow">
            <Compass size={15} aria-hidden="true" />
            <span>Our Purpose &amp; Direction</span>
          </div>
          <h2 id="vm-section-title" className="vm-title">
            Our Vision &amp; Mission
          </h2>
          <p className="vm-intro">
            Every project we take on is rooted in the belief that lasting change happens when individuals come together, take responsibility, and act with purpose.
          </p>
        </div>

        {/* Split Vision & Mission Panels (Approved Organization Copy) */}
        <div className="vm-grid">
          {/* Vision Card */}
          <article className="vm-card vm-card-vision" aria-labelledby="vm-vision-heading">
            <div className="vm-card-badge vm-badge-vision">
              <Eye size={15} aria-hidden="true" />
              <span>Our Vision</span>
            </div>
            <h3 id="vm-vision-heading" className="vm-statement vm-statement-light">
              &ldquo;To create a world where every life we touch is empowered, nurtured, and inspired to thrive.&rdquo;
            </h3>
            <p className="vm-support vm-support-light">
              We believe that true change begins with compassion and responsibility. Our vision is to be a catalyst for positive impact, thereby igniting waves of change.
            </p>
          </article>

          {/* Mission Card */}
          <article className="vm-card vm-card-mission" aria-labelledby="vm-mission-heading">
            <div className="vm-card-badge vm-badge-mission">
              <Target size={15} aria-hidden="true" />
              <span>Our Mission</span>
            </div>
            <h3 id="vm-mission-heading" className="vm-statement vm-statement-dark">
              &ldquo;Build a platform that brings together passionate volunteers who believe in giving back to the community.&rdquo;
            </h3>
            <p className="vm-support vm-support-dark">
              Through collaboration and shared purpose, we aim to inspire one another and nurture a culture of responsibility—transforming every individual into a Responsible Individual.
            </p>
          </article>
        </div>

        {/* Four Core Commitments */}
        <div className="vm-commitments-wrap" aria-label="Areas of organizational commitment">
          <div className="vm-commitments-grid">
            {commitments.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.id}
                  className="vm-commitment-card"
                  style={{
                    '--vm-accent': item.accent,
                    '--vm-tint': item.tint,
                    '--vm-border': item.border,
                  }}
                >
                  <div className="vm-commitment-icon" aria-hidden="true">
                    <IconComp size={19} />
                  </div>
                  <div className="vm-commitment-copy">
                    <h4 className="vm-commitment-title">{item.label}</h4>
                    <p className="vm-commitment-desc">{item.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clear About Us CTA */}
        <div className="vm-cta-row">
          <Link to="/about" className="vm-about-btn">
            <span>About Us</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <style>{`
        .vm-home-section {
          background-color: transparent;
          padding: 5.25rem 0;
          position: relative;
          width: 100%;
        }

        .vm-header {
          text-align: center;
          max-width: 760px;
          margin: 0 auto 3rem auto;
        }

        .vm-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #FFF7ED;
          border: 1px solid rgba(180, 83, 9, 0.28);
          color: #92400E;
          padding: 0.36rem 1.05rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 1rem;
        }

        .vm-title {
          font-family: var(--font-heading);
          font-size: clamp(2.1rem, 3.8vw, 3.1rem);
          font-weight: 800;
          color: #0F172A;
          letter-spacing: -0.025em;
          line-height: 1.15;
          margin-bottom: 0.9rem;
        }

        .vm-intro {
          font-family: var(--font-body);
          font-size: clamp(1rem, 1.3vw, 1.15rem);
          line-height: 1.7;
          color: #334155;
          margin: 0 auto;
        }

        .vm-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.75rem;
          margin-bottom: 2rem;
          align-items: stretch;
        }

        @media (min-width: 900px) {
          .vm-grid {
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
          }
        }

        .vm-card {
          border-radius: 20px;
          padding: 2.25rem 2.25rem;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          gap: 1.15rem;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .vm-card:hover {
          transform: translateY(-3px);
        }

        .vm-card-vision {
          background: #0F172A;
          border: 1px solid rgba(251, 191, 36, 0.3);
          border-top: 4px solid #F59E0B;
          box-shadow: 0 14px 32px rgba(15, 23, 42, 0.14);
        }

        .vm-card-mission {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-top: 4px solid #1D4ED8;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
        }

        .vm-card-badge {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          gap: 0.45rem;
          padding: 0.34rem 0.9rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .vm-badge-vision {
          background: rgba(251, 191, 36, 0.16);
          color: #FDE68A;
          border: 1px solid rgba(251, 191, 36, 0.4);
        }

        .vm-badge-mission {
          background: #EFF6FF;
          color: #1D4ED8;
          border: 1px solid rgba(29, 78, 216, 0.24);
        }

        .vm-statement {
          font-family: var(--font-heading);
          font-size: clamp(1.25rem, 1.9vw, 1.55rem);
          font-weight: 800;
          line-height: 1.38;
          letter-spacing: -0.015em;
          margin: 0;
        }

        .vm-statement-light {
          color: #FFFFFF;
        }

        .vm-statement-dark {
          color: #0F172A;
        }

        .vm-support {
          font-family: var(--font-body);
          font-size: 0.98rem;
          line-height: 1.7;
          margin: 0;
        }

        .vm-support-light {
          color: #E2E8F0;
        }

        .vm-support-dark {
          color: #334155;
        }

        /* Four Commitments Row */
        .vm-commitments-wrap {
          margin-bottom: 2.5rem;
        }

        .vm-commitments-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }

        @media (min-width: 640px) {
          .vm-commitments-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .vm-commitments-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 1.15rem;
          }
        }

        .vm-commitment-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-top: 3px solid var(--vm-accent);
          border-radius: 14px;
          padding: 1.25rem;
          display: flex;
          align-items: flex-start;
          gap: 0.85rem;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }

        .vm-commitment-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
          border-color: var(--vm-accent);
        }

        .vm-commitment-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: var(--vm-tint);
          color: var(--vm-accent);
          border: 1px solid var(--vm-border);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .vm-commitment-copy {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .vm-commitment-title {
          font-family: var(--font-heading);
          font-size: 0.98rem;
          font-weight: 800;
          color: #0F172A;
          line-height: 1.25;
          margin: 0;
        }

        .vm-commitment-desc {
          font-size: 0.85rem;
          line-height: 1.5;
          color: #475569;
          margin: 0;
        }

        /* About Us CTA */
        .vm-cta-row {
          display: flex;
          justify-content: center;
        }

        .vm-about-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          background: #B45309;
          color: #FFFFFF;
          font-weight: 700;
          font-size: 1rem;
          padding: 0.85rem 2rem;
          border-radius: var(--radius-pill, 9999px);
          text-decoration: none;
          box-shadow: 0 6px 18px rgba(180, 83, 9, 0.28);
          transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
        }

        .vm-about-btn:hover {
          background: #92400E;
          color: #FFFFFF;
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(146, 64, 14, 0.36);
        }

        @media (max-width: 768px) {
          .vm-home-section {
            padding: 3.75rem 0;
          }
          .vm-card {
            padding: 1.65rem 1.45rem;
          }
        }
      `}</style>
    </section>
  );
}
