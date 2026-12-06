import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, Phone, MapPin, Send, CheckCircle2, ArrowUp } from 'lucide-react';
import { contactService } from '../../services/api';
import riLogo from '../../assets/ri-logo.png';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await contactService.subscribeNewsletter(email);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer-editorial-root">
      <div className="container footer-content">
        <div className="footer-grid">
          {/* Col 1: Brand & Mission */}
          <div className="footer-col brand-col">
            <div className="footer-logo">
              <div className="footer-logo-icon">
                <img src={riLogo} alt="Responsible Individuals" className="footer-ri-logo" />
              </div>
              <div className="footer-logo-text">
                <span className="footer-brand-name">
                  <span className="footer-title">RESPONSIBLE</span>{' '}
                  <span className="footer-subtitle">INDIVIDUALS</span>
                </span>
                <span className="footer-tagline">Touching Lives!</span>
              </div>
            </div>
            <p className="footer-desc">
              Building responsible, self-sustaining communities through measurable grassroots interventions in ecological restoration, quality education, and community stewardship.
            </p>
            <div className="tax-exemption-tag">
              <span className="tax-badge">80G Verified</span>
              <span>All donations eligible for 50% Indian tax deduction</span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links">
              <li><Link to="/about">Our Story & Mission</Link></li>
              <li><Link to="/projects">Community Projects</Link></li>
              <li><Link to="/events">Events & Cleanup Drives</Link></li>
              <li><Link to="/gallery">Photo & Video Gallery</Link></li>
              <li><Link to="/volunteer">Volunteer With Us</Link></li>
            </ul>
          </div>

          {/* Col 3: Get Involved */}
          <div className="footer-col">
            <h4 className="footer-heading">Get Involved</h4>
            <ul className="footer-links">
              <li><Link to="/volunteer">Volunteer Opportunities</Link></li>
              <li><Link to="/donate">Make a Donation</Link></li>
              <li><Link to="/partners">Corporate CSR Partnerships</Link></li>
              <li><Link to="/careers">Careers & Fellowships</Link></li>
              <li><Link to="/contact">Contact & Grievance</Link></li>
              <li><Link to="/admin-portal">Admin Staff Portal</Link></li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Contact */}
          <div className="footer-col">
            <h4 className="footer-heading">Stay Informed</h4>
            <p className="footer-newsletter-text">
              Subscribe to receive our monthly community impact reports and volunteer drive announcements.
            </p>

            {subscribed ? (
              <div className="subscribe-success">
                <CheckCircle2 size={18} color="var(--primary-saffron, #F97316)" />
                <span>Thank you for subscribing!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="newsletter-form">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="newsletter-input"
                />
                <button type="submit" disabled={loading} className="newsletter-btn" aria-label="Subscribe">
                  <Send size={15} />
                </button>
              </form>
            )}

            <div className="footer-contact-info">
              <div className="contact-line">
                <MapPin size={15} /> <span>#48, 5th B Cross, Near Kabir Mutt, Kengeri Satellite Town, Bengaluru 560060</span>
              </div>
              <div className="contact-line">
                <Mail size={15} /> <span>theresponsibleindividuals@gmail.com</span>
              </div>
              <div className="contact-line">
                <Phone size={15} /> <span>+91 99000 16979 / +91 78992 77968</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Responsible Individuals Foundation. Registered Section 8 Non-Profit Organization.</p>
          <div className="footer-bottom-links">
            <Link to="/contact">Privacy Policy</Link>
            <Link to="/contact">Terms of Service</Link>
            <Link to="/contact">Annual Disclosures</Link>
          </div>
          <button onClick={scrollToTop} className="back-to-top-btn" aria-label="Scroll to top">
            <span>Back to top</span>
            <ArrowUp size={15} />
          </button>
        </div>
      </div>

      <style>{`
        .footer-editorial-root {
          position: relative;
          z-index: 20;
          width: 100%;
          background: #0F172A;
          color: #94A3B8;
          padding: 5.5rem 0 2.5rem 0;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 -10px 30px rgba(15, 23, 42, 0.25);
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
        }
        @media (min-width: 640px) {
          .footer-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .footer-grid {
            grid-template-columns: 1.35fr 0.8fr 0.85fr 1.2fr;
            gap: 3.5rem;
          }
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 1.25rem;
        }
        .footer-logo-icon {
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .footer-ri-logo {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .footer-logo-text {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }
        .footer-brand-name {
          display: inline-flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 0.3rem;
          line-height: 1.15;
        }
        /* Single consistent brand color for RESPONSIBLE INDIVIDUALS on dark surface */
        .footer-title,
        .footer-subtitle {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.05rem;
          color: #FFFFFF;
          letter-spacing: 0.04em;
        }
        /* Distinct complementary accessible brand color for Touching Lives! */
        .footer-tagline {
          font-family: var(--font-body);
          font-size: 0.82rem;
          font-weight: 700;
          color: #FBBF24;
          letter-spacing: 0.04em;
        }
        .footer-desc {
          font-size: 0.9rem;
          line-height: 1.65;
          margin-bottom: 1.5rem;
          color: #CBD5E1;
        }
        .tax-exemption-tag {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          font-size: 0.8rem;
          color: #E2E8F0;
          background: rgba(255, 255, 255, 0.05);
          padding: 0.55rem 0.85rem;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .tax-badge {
          background: #F59E0B;
          color: #0F172A;
          font-size: 0.72rem;
          font-weight: 800;
          padding: 0.18rem 0.55rem;
          border-radius: var(--radius-sm);
          white-space: nowrap;
        }
        .footer-heading {
          color: #FFFFFF;
          font-size: 1.05rem;
          margin-bottom: 1.5rem;
          font-weight: 800;
          letter-spacing: 0.02em;
        }
        .footer-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .footer-links a {
          color: #94A3B8;
          font-size: 0.925rem;
          transition: color var(--transition-fast);
        }
        .footer-links a:hover {
          color: var(--primary-saffron, #F59E0B);
        }
        .footer-newsletter-text {
          font-size: 0.875rem;
          margin-bottom: 1rem;
          line-height: 1.55;
          color: #94A3B8;
        }
        .newsletter-form {
          display: flex;
          position: relative;
          margin-bottom: 1.5rem;
        }
        .newsletter-input {
          width: 100%;
          padding: 0.75rem 3rem 0.75rem 1.15rem;
          background: #1E293B;
          border: 1px solid #334155;
          border-radius: var(--radius-pill);
          color: #FFFFFF;
          font-size: 0.875rem;
        }
        .newsletter-input:focus {
          outline: none;
          border-color: var(--primary-saffron, #F59E0B);
        }
        .newsletter-btn {
          position: absolute;
          right: 4px;
          top: 4px;
          bottom: 4px;
          width: 38px;
          background: #B45309;
          color: #FFFFFF;
          border: none;
          border-radius: var(--radius-pill);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-fast);
        }
        .newsletter-btn:hover {
          background: #92400E;
          color: #FFFFFF;
        }
        .subscribe-success {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #FBBF24;
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
        }
        .footer-contact-info {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          font-size: 0.85rem;
        }
        .contact-line {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          color: #CBD5E1;
        }
        .footer-bottom {
          margin-top: 4.5rem;
          padding-top: 1.75rem;
          border-top: 1px solid #1E293B;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          align-items: center;
          font-size: 0.825rem;
          color: #94A3B8;
        }
        @media (min-width: 768px) {
          .footer-bottom {
            flex-direction: row;
            justify-content: space-between;
          }
        }
        .footer-bottom-links {
          display: flex;
          gap: 1.5rem;
        }
        .footer-bottom-links a {
          color: #94A3B8;
          transition: color var(--transition-fast);
        }
        .footer-bottom-links a:hover {
          color: #FFFFFF;
        }
        .back-to-top-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #94A3B8;
          padding: 0.35rem 0.85rem;
          border-radius: var(--radius-pill);
          cursor: pointer;
          font-size: 0.78rem;
          font-weight: 600;
          transition: all var(--transition-fast);
        }
        .back-to-top-btn:hover {
          background: rgba(245, 158, 11, 0.18);
          color: var(--primary-saffron, #F59E0B);
          border-color: rgba(245, 158, 11, 0.35);
        }
      `}</style>
    </footer>
  );
}
