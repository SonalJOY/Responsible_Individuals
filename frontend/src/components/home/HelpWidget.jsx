import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  X,
  HeartHandshake,
  Heart,
  Building2,
  Mail,
  Phone,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { SOCIAL_LINKS } from '../../data/socialLinks';

/**
 * HelpWidget:
 * Immediately visible "How can we help?" floating assistance entry point on the homepage.
 * Connects visitors directly to Responsible Individuals' real existing pages and verified
 * WhatsApp / Contact channels without overlapping hero copy, navigation, or social icons.
 */
export default function HelpWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (isOpen && widgetRef.current && !widgetRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={widgetRef} className="ri-help-widget-root">
      {isOpen && (
        <div
          id="ri-help-panel"
          className="ri-help-panel"
          role="dialog"
          aria-label="How can we help?"
        >
          <div className="ri-help-panel-header">
            <div>
              <span className="ri-help-panel-eyebrow">Responsible Individuals</span>
              <h3 className="ri-help-panel-title">How can we help?</h3>
            </div>
            <button
              type="button"
              className="ri-help-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close help menu"
            >
              <X size={18} />
            </button>
          </div>

          <p className="ri-help-panel-intro">
            Choose an option below to connect with our team or explore how to participate.
          </p>

          <nav className="ri-help-options" aria-label="Quick help links">
            <Link to="/volunteer" className="ri-help-option" onClick={() => setIsOpen(false)}>
              <span className="ri-help-opt-icon opt-saffron" aria-hidden="true">
                <HeartHandshake size={17} />
              </span>
              <span className="ri-help-opt-text">
                <strong>Volunteer With Us</strong>
                <span>Join weekend drives &amp; grassroots programs</span>
              </span>
              <ArrowRight size={15} className="ri-help-opt-arrow" aria-hidden="true" />
            </Link>

            <Link to="/donate" className="ri-help-option" onClick={() => setIsOpen(false)}>
              <span className="ri-help-opt-icon opt-blue" aria-hidden="true">
                <Heart size={17} />
              </span>
              <span className="ri-help-opt-text">
                <strong>Support Our Work</strong>
                <span>Contribute towards community initiatives</span>
              </span>
              <ArrowRight size={15} className="ri-help-opt-arrow" aria-hidden="true" />
            </Link>

            <Link to="/partners" className="ri-help-option" onClick={() => setIsOpen(false)}>
              <span className="ri-help-opt-icon opt-teal" aria-hidden="true">
                <Building2 size={17} />
              </span>
              <span className="ri-help-opt-text">
                <strong>Corporate &amp; CSR Partnerships</strong>
                <span>Collaborate on measurable local impact</span>
              </span>
              <ArrowRight size={15} className="ri-help-opt-arrow" aria-hidden="true" />
            </Link>

            <a
              href={SOCIAL_LINKS.whatsapp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ri-help-option"
              onClick={() => setIsOpen(false)}
            >
              <span className="ri-help-opt-icon opt-navy" aria-hidden="true">
                <MessageCircle size={17} />
              </span>
              <span className="ri-help-opt-text">
                <strong>Chat on WhatsApp</strong>
                <span>Direct message: {SOCIAL_LINKS.whatsapp.phoneNumber}</span>
              </span>
              <ExternalLink size={15} className="ri-help-opt-arrow" aria-hidden="true" />
            </a>

            <Link to="/contact" className="ri-help-option" onClick={() => setIsOpen(false)}>
              <span className="ri-help-opt-icon opt-indigo" aria-hidden="true">
                <Mail size={17} />
              </span>
              <span className="ri-help-opt-text">
                <strong>Send an Enquiry</strong>
                <span>Write to our team via the Contact page</span>
              </span>
              <ArrowRight size={15} className="ri-help-opt-arrow" aria-hidden="true" />
            </Link>
          </nav>

          <div className="ri-help-panel-footer">
            <Phone size={13} aria-hidden="true" />
            <span>+91 99000 16979</span>
            <span aria-hidden="true">•</span>
            <span>theresponsibleindividuals@gmail.com</span>
          </div>
        </div>
      )}

      <button
        type="button"
        className={`ri-help-trigger-btn ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="ri-help-panel"
        aria-label="How can we help? Open quick assistance menu"
      >
        <span className="ri-help-trigger-icon" aria-hidden="true">
          {isOpen ? <X size={18} /> : <MessageCircle size={18} />}
        </span>
        <span className="ri-help-trigger-label">How can we help?</span>
      </button>

      <style>{`
        .ri-help-widget-root {
          position: fixed;
          bottom: 22px;
          right: 22px;
          z-index: 995;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.75rem;
        }

        .ri-help-trigger-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          background: #0F172A;
          color: #FFFFFF;
          border: 1.5px solid rgba(251, 191, 36, 0.55);
          border-radius: var(--radius-pill, 9999px);
          padding: 0.62rem 1.25rem 0.62rem 0.72rem;
          font-family: var(--font-body);
          font-size: 0.92rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 10px 28px rgba(15, 23, 42, 0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
        }

        .ri-help-trigger-btn:hover {
          background: #1E293B;
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(15, 23, 42, 0.34);
        }

        .ri-help-trigger-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #F59E0B;
          color: #0F172A;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ri-help-trigger-label {
          white-space: nowrap;
        }

        .ri-help-panel {
          width: 340px;
          max-width: calc(100vw - 28px);
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          border-radius: 18px;
          box-shadow: 0 22px 48px rgba(15, 23, 42, 0.22);
          overflow: hidden;
          animation: fadeIn 0.2s ease-out;
        }

        .ri-help-panel-header {
          background: #0F172A;
          color: #FFFFFF;
          padding: 1.1rem 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .ri-help-panel-eyebrow {
          display: block;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #FBBF24;
          margin-bottom: 0.15rem;
        }

        .ri-help-panel-title {
          font-family: var(--font-heading);
          font-size: 1.15rem;
          font-weight: 800;
          color: #FFFFFF;
          margin: 0;
          line-height: 1.2;
        }

        .ri-help-close-btn {
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #FFFFFF;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .ri-help-close-btn:hover {
          background: rgba(255, 255, 255, 0.22);
        }

        .ri-help-panel-intro {
          font-size: 0.84rem;
          line-height: 1.5;
          color: #475569;
          padding: 0.9rem 1.25rem 0.4rem 1.25rem;
          margin: 0;
        }

        .ri-help-options {
          display: flex;
          flex-direction: column;
          padding: 0.5rem 0.75rem 0.75rem 0.75rem;
          gap: 0.35rem;
        }

        .ri-help-option {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem 0.7rem;
          border-radius: 12px;
          text-decoration: none;
          color: #0F172A;
          transition: background-color 0.18s ease;
        }

        .ri-help-option:hover {
          background: #F8FAFC;
        }

        .ri-help-opt-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .opt-saffron {
          background: #FFF7ED;
          color: #B45309;
        }
        .opt-blue {
          background: #EFF6FF;
          color: #1D4ED8;
        }
        .opt-teal {
          background: #F0FDFA;
          color: #0F766E;
        }
        .opt-navy {
          background: #F1F5F9;
          color: #0F172A;
        }
        .opt-indigo {
          background: #EEF2FF;
          color: #4338CA;
        }

        .ri-help-opt-text {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }

        .ri-help-opt-text strong {
          font-size: 0.88rem;
          font-weight: 700;
          color: #0F172A;
          line-height: 1.25;
        }

        .ri-help-opt-text span {
          font-size: 0.76rem;
          color: #475569;
          line-height: 1.35;
        }

        .ri-help-opt-arrow {
          color: #64748B;
          flex-shrink: 0;
        }

        .ri-help-panel-footer {
          background: #F8FAFC;
          border-top: 1px solid #E2E8F0;
          padding: 0.7rem 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.4rem;
          font-size: 0.72rem;
          font-weight: 600;
          color: #334155;
        }

        @media (max-width: 768px) {
          .ri-help-widget-root {
            bottom: 14px;
            right: 12px;
          }
          .ri-help-trigger-btn {
            padding: 0.5rem 1rem 0.5rem 0.6rem;
            font-size: 0.84rem;
          }
          .ri-help-trigger-icon {
            width: 30px;
            height: 30px;
          }
        }
      `}</style>
    </div>
  );
}
