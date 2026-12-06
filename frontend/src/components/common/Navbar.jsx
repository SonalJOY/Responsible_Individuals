import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Heart, Menu, X, ChevronDown, 
  User, LogOut, LayoutDashboard 
} from 'lucide-react';
import riLogo from '../../assets/ri-logo.png';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const closeTimeoutRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard accessibility: Escape key closes all open menus
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeMenus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const handleDropdownEnter = (name) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setDropdownOpen(name);
  };

  const handleDropdownLeave = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(null);
    }, 150);
  };

  const handleDropdownBlur = (e) => {
    // If focus leaves the entire dropdown wrapper, dismiss dropdown menu
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDropdownOpen(null);
    }
  };

  const toggleDropdown = (name) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setDropdownOpen(prev => (prev === name ? null : name));
  };

  const closeMenus = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setMobileMenuOpen(false);
    setDropdownOpen(null);
  };

  const handleDropdownItemClick = (e, targetPath, hash) => {
    closeMenus();
    if (hash && (location.pathname === targetPath || location.pathname === `${targetPath}/`)) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const isAboutActive = location.pathname === '/about' || location.pathname.startsWith('/about/');
  const isInvolvedActive = ['/volunteer', '/volunteer-portal', '/donate', '/partners', '/events'].some(
    (p) => location.pathname === p || location.pathname.startsWith(`${p}/`)
  );

  return (
    <header className={`navbar-container navbar-entrance ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner nav-inner-fluid">
        {/* Brand Logo with Transparent Background Official Emblem & Tagline */}
        <Link to="/" className="brand-logo" onClick={closeMenus}>
          <div className="logo-image-wrapper">
            <img 
              src={riLogo} 
              alt="Responsible Individuals Logo" 
              className="navbar-ri-logo" 
            />
          </div>
          <div className="logo-text">
            <span className="logo-brand-name">
              <span className="logo-title">RESPONSIBLE</span>{' '}
              <span className="logo-subtitle">INDIVIDUALS</span>
            </span>
            <span className="logo-tagline">Touching Lives!</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} aria-current={isActive('/') ? 'page' : undefined}>
            Home
          </Link>

          {/* About Dropdown with Separate Text Link & Chevron Toggle */}
          <div 
            className="nav-dropdown-wrapper" 
            onMouseEnter={() => handleDropdownEnter('about')} 
            onMouseLeave={handleDropdownLeave}
            onBlur={handleDropdownBlur}
          >
            <div className={`nav-split-link ${isAboutActive ? 'active' : ''} ${dropdownOpen === 'about' ? 'is-open' : ''}`}>
              <Link 
                to="/about" 
                className={`nav-link nav-split-anchor ${isAboutActive ? 'active' : ''}`}
                aria-current={isAboutActive ? 'page' : undefined}
                onClick={closeMenus}
              >
                About
              </Link>
              <button 
                type="button"
                className={`nav-chevron-btn ${dropdownOpen === 'about' ? 'is-open' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleDropdown('about');
                }}
                aria-label="Toggle About submenu"
                aria-haspopup="true"
                aria-expanded={dropdownOpen === 'about'}
              >
                <ChevronDown size={14} className="nav-chevron-icon" />
              </button>
            </div>
            {dropdownOpen === 'about' && (
              <div 
                className="dropdown-menu" 
                role="menu"
                aria-label="About Submenu"
                onMouseEnter={() => handleDropdownEnter('about')}
                onMouseLeave={handleDropdownLeave}
              >
                <Link 
                  to="/about#vision" 
                  className="dropdown-item" 
                  role="menuitem"
                  onClick={(e) => handleDropdownItemClick(e, '/about', '#vision')}
                >
                  Our Story & Vision
                </Link>
                <Link 
                  to="/about#approach" 
                  className="dropdown-item" 
                  role="menuitem"
                  onClick={(e) => handleDropdownItemClick(e, '/about', '#approach')}
                >
                  8-Stage Action Model
                </Link>
                <Link 
                  to="/about#leadership" 
                  className="dropdown-item" 
                  role="menuitem"
                  onClick={(e) => handleDropdownItemClick(e, '/about', '#leadership')}
                >
                  Leadership Team
                </Link>
                <Link 
                  to="/about#csr-partners" 
                  className="dropdown-item" 
                  role="menuitem"
                  onClick={(e) => handleDropdownItemClick(e, '/about', '#csr-partners')}
                >
                  CSR & Partners
                </Link>
              </div>
            )}
          </div>

          <Link to="/projects" className={`nav-link ${isActive('/projects') ? 'active' : ''}`} aria-current={isActive('/projects') ? 'page' : undefined}>
            Our Work
          </Link>

          <Link to="/impact" className={`nav-link ${isActive('/impact') ? 'active' : ''}`} aria-current={isActive('/impact') ? 'page' : undefined}>
            Impact
          </Link>

          {/* Get Involved Dropdown with hover stability bridge */}
          <div 
            className="nav-dropdown-wrapper" 
            onMouseEnter={() => handleDropdownEnter('involved')} 
            onMouseLeave={handleDropdownLeave}
            onBlur={handleDropdownBlur}
          >
            <button 
              type="button"
              className={`nav-link nav-btn-dropdown ${isInvolvedActive ? 'active' : ''} ${dropdownOpen === 'involved' ? 'is-open' : ''}`}
              onClick={() => toggleDropdown('involved')}
              aria-haspopup="true"
              aria-expanded={dropdownOpen === 'involved'}
            >
              <span>Get Involved</span>
              <ChevronDown size={14} className="nav-chevron-icon" />
            </button>
            {dropdownOpen === 'involved' && (
              <div 
                className="dropdown-menu" 
                role="menu"
                aria-label="Get Involved Submenu"
                onMouseEnter={() => handleDropdownEnter('involved')}
                onMouseLeave={handleDropdownLeave}
              >
                <Link to="/volunteer" className="dropdown-item" role="menuitem" onClick={closeMenus}>Volunteer With Us</Link>
                <Link to="/volunteer-portal" className="dropdown-item" role="menuitem" onClick={closeMenus}>Volunteer Portal</Link>
                <Link to="/donate" className="dropdown-item" role="menuitem" onClick={closeMenus}>Make a Donation</Link>
                <Link to="/partners" className="dropdown-item" role="menuitem" onClick={closeMenus}>Corporate / CSR Partnerships</Link>
                <Link to="/events" className="dropdown-item" role="menuitem" onClick={closeMenus}>Events & Drives</Link>
              </div>
            )}
          </div>

          <Link to="/stories" className={`nav-link ${isActive('/stories') ? 'active' : ''}`} aria-current={isActive('/stories') ? 'page' : undefined}>
            Stories
          </Link>

          <Link to="/gallery" className={`nav-link ${isActive('/gallery') ? 'active' : ''}`} aria-current={isActive('/gallery') ? 'page' : undefined}>
            Gallery
          </Link>

          <Link to="/contact" className={`nav-link ${isActive('/contact') ? 'active' : ''}`} aria-current={isActive('/contact') ? 'page' : undefined}>
            Contact
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="nav-actions">
          {isAdmin && (
            <Link to="/admin-portal" className="admin-pill-link" title="Admin Portal">
              <LayoutDashboard size={15} />
              <span>Admin</span>
            </Link>
          )}

          {user ? (
            <div className="user-profile-menu">
              <Link to="/volunteer/dashboard" className="user-greeting" title="Volunteer Portal">
                Hi, {user.first_name || 'User'}
              </Link>
              <button onClick={logout} className="logout-icon-btn" title="Sign Out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-link">Sign In</Link>
          )}

          <Link to="/donate" className="btn-nav-donate">
            <Heart size={15} fill="currentColor" />
            <span>Donate</span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button 
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer animate-fade-in">
          <div className="mobile-links">
            <Link to="/" className={`mobile-nav-link ${isActive('/') ? 'active' : ''}`} onClick={closeMenus}>Home</Link>
            <Link to="/about" className={`mobile-nav-link ${isAboutActive ? 'active' : ''}`} onClick={closeMenus}>About Us & Approach</Link>
            <Link to="/projects" className={`mobile-nav-link ${isActive('/projects') ? 'active' : ''}`} onClick={closeMenus}>Our Work & Projects</Link>
            <Link to="/impact" className={`mobile-nav-link ${isActive('/impact') ? 'active' : ''}`} onClick={closeMenus}>Impact Dashboard</Link>
            <Link to="/volunteer" className={`mobile-nav-link ${isActive('/volunteer') ? 'active' : ''}`} onClick={closeMenus}>Volunteer Opportunities</Link>
            <Link to="/volunteer-portal" className={`mobile-nav-link ${isActive('/volunteer-portal') ? 'active' : ''}`} onClick={closeMenus}>Volunteer Portal</Link>
            <Link to="/events" className={`mobile-nav-link ${isActive('/events') ? 'active' : ''}`} onClick={closeMenus}>Events & Drives</Link>
            <Link to="/stories" className={`mobile-nav-link ${isActive('/stories') ? 'active' : ''}`} onClick={closeMenus}>Stories of Change</Link>
            <Link to="/gallery" className={`mobile-nav-link ${isActive('/gallery') ? 'active' : ''}`} onClick={closeMenus}>Photo Gallery</Link>
            <Link to="/partners" className={`mobile-nav-link ${isActive('/partners') ? 'active' : ''}`} onClick={closeMenus}>CSR & Partnerships</Link>
            <Link to="/careers" className={`mobile-nav-link ${isActive('/careers') ? 'active' : ''}`} onClick={closeMenus}>Careers</Link>
            <Link to="/contact" className={`mobile-nav-link ${isActive('/contact') ? 'active' : ''}`} onClick={closeMenus}>Contact Us</Link>
            
            <div className="mobile-auth-section">
              {isAdmin && (
                <Link to="/admin-portal" className="btn btn-secondary mobile-btn" onClick={closeMenus}>
                  <LayoutDashboard size={18} /> Admin Portal
                </Link>
              )}
              {user ? (
                <button onClick={() => { logout(); closeMenus(); }} className="btn btn-secondary mobile-btn">
                  <LogOut size={18} /> Sign Out ({user.email})
                </button>
              ) : (
                <Link to="/login" className="btn btn-secondary mobile-btn" onClick={closeMenus}>
                  Sign In
                </Link>
              )}
              <Link to="/donate" className="btn btn-primary mobile-btn mobile-btn-donate" onClick={closeMenus}>
                <Heart size={16} fill="currentColor" /> Donate Now
              </Link>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .navbar-container {
          position: sticky;
          top: 0;
          left: 0;
          right: 0;
          width: 100%;
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          z-index: 1000;
          overflow: visible;
          background: rgba(253, 251, 247, 0.96);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--border-subtle);
          transition: background 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        /* Subtle Entrance Animation on Load */
        .navbar-entrance {
          animation: navSlideDown 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes navSlideDown {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .navbar-container.scrolled {
          background: rgba(253, 251, 247, 0.99);
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
          border-bottom-color: rgba(226, 232, 240, 0.95);
        }
        .nav-inner {
          width: 100%;
          max-width: 100%;
          padding: 0 clamp(1.25rem, 3vw, 3.5rem);
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 78px;
          box-sizing: border-box;
          overflow: visible;
        }
        .brand-logo {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          text-decoration: none;
          flex-shrink: 0;
          padding: 0.2rem 0;
        }
        .logo-image-wrapper {
          width: 54px;
          height: 54px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .navbar-ri-logo {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform var(--transition-fast);
        }
        .brand-logo:hover .navbar-ri-logo {
          transform: scale(1.05);
        }
        .logo-text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0.16rem;
        }
        .logo-brand-name {
          display: inline-flex;
          align-items: baseline;
          flex-wrap: nowrap;
          gap: 0.28rem;
          line-height: 1.1;
        }
        /* Single consistent brand color for RESPONSIBLE INDIVIDUALS */
        .logo-title,
        .logo-subtitle {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.02rem;
          color: #0F172A;
          letter-spacing: 0.035em;
          line-height: 1.1;
          white-space: nowrap;
        }
        /* Distinct complementary accessible brand color for tagline */
        .logo-tagline {
          font-family: var(--font-body);
          font-size: 0.76rem;
          font-weight: 700;
          color: #B45309;
          letter-spacing: 0.04em;
          line-height: 1.15;
        }

        /* Uniform, centered desktop navigation */
        .desktop-nav {
          display: none;
          align-items: center;
          justify-content: center;
          flex: 1;
          gap: clamp(0.35rem, 0.9vw, 1.05rem);
          margin: 0 clamp(0.75rem, 1.5vw, 2rem);
        }
        @media (min-width: 1024px) {
          .desktop-nav {
            display: flex;
          }
        }
        @media (min-width: 1024px) and (max-width: 1279px) {
          .nav-inner {
            padding: 0 1.15rem;
          }
          .desktop-nav {
            gap: 0.25rem;
            margin: 0 0.5rem;
          }
          .nav-link,
          .nav-split-link {
            font-size: 0.84rem;
          }
          .nav-link {
            padding: 0.48rem 0.5rem;
          }
          .nav-split-link {
            padding: 0 0.18rem;
          }
          .nav-split-link .nav-split-anchor {
            padding: 0.48rem 0.2rem 0.48rem 0.42rem;
          }
          .nav-split-link .nav-chevron-btn {
            padding: 0.48rem 0.35rem 0.48rem 0.12rem;
          }
          .logo-title,
          .logo-subtitle {
            font-size: 0.9rem;
          }
          .logo-tagline {
            font-size: 0.7rem;
          }
          .logo-image-wrapper {
            width: 48px;
            height: 48px;
          }
          .btn-nav-donate {
            padding: 0.5rem 1rem;
            font-size: 0.85rem;
          }
          .login-link {
            font-size: 0.85rem;
          }
        }

        /* Consistent base sizing, vertical alignment, hover & active states across all nav tabs */
        .nav-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          padding: 0.5rem 0.7rem;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 600;
          line-height: 1;
          color: #1E293B;
          text-decoration: none;
          position: relative;
          white-space: nowrap;
          transition: color var(--transition-fast), background-color var(--transition-fast);
        }
        .nav-link:hover {
          color: #B45309;
          background-color: rgba(245, 158, 11, 0.08);
        }
        .nav-link.active {
          color: #B45309;
          font-weight: 700;
          background-color: rgba(245, 158, 11, 0.12);
        }
        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: 2px;
          left: 0.6rem;
          right: 0.6rem;
          height: 2.5px;
          background: #B45309;
          border-radius: var(--radius-pill);
        }

        /* Split About tab: identical visual box, spacing, hover, and active treatment as Get Involved */
        .nav-split-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          border-radius: 10px;
          position: relative;
          transition: color var(--transition-fast), background-color var(--transition-fast);
        }
        .nav-split-link .nav-split-anchor {
          height: 100%;
          padding: 0.5rem 0.2rem 0.5rem 0.7rem;
          border-radius: 10px 0 0 10px;
          background: transparent;
        }
        .nav-split-link .nav-split-anchor:hover,
        .nav-split-link .nav-split-anchor.active {
          background: transparent;
        }
        .nav-split-link .nav-split-anchor.active::after {
          display: none;
        }
        .nav-split-link:hover,
        .nav-split-link.is-open {
          background-color: rgba(245, 158, 11, 0.08);
        }
        .nav-split-link:hover .nav-split-anchor,
        .nav-split-link:hover .nav-chevron-btn,
        .nav-split-link.is-open .nav-split-anchor,
        .nav-split-link.is-open .nav-chevron-btn {
          color: #B45309;
        }
        .nav-split-link.active {
          background-color: rgba(245, 158, 11, 0.12);
        }
        .nav-split-link.active .nav-split-anchor,
        .nav-split-link.active .nav-chevron-btn {
          color: #B45309;
          font-weight: 700;
        }
        .nav-split-link.active::after {
          content: '';
          position: absolute;
          bottom: 2px;
          left: 0.6rem;
          right: 0.6rem;
          height: 2.5px;
          background: #B45309;
          border-radius: var(--radius-pill);
        }
        .nav-chevron-btn {
          background: none;
          border: none;
          height: 100%;
          padding: 0.5rem 0.55rem 0.5rem 0.15rem;
          cursor: pointer;
          color: #1E293B;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 0 10px 10px 0;
          transition: color var(--transition-fast);
        }
        .nav-chevron-btn.is-open .nav-chevron-icon,
        .nav-btn-dropdown.is-open .nav-chevron-icon {
          transform: rotate(180deg);
        }
        .nav-chevron-icon {
          transition: transform var(--transition-fast);
          flex-shrink: 0;
        }
        .nav-btn-dropdown {
          background: none;
          border: none;
          cursor: pointer;
          font-family: inherit;
          gap: 0.32rem;
        }
        .nav-btn-dropdown.is-open {
          color: #B45309;
          background-color: rgba(245, 158, 11, 0.08);
        }
        .nav-dropdown-wrapper {
          position: relative;
          display: inline-flex;
          align-items: center;
        }
        .dropdown-menu {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          min-width: 248px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          box-shadow: 0 16px 36px rgba(15, 23, 42, 0.14);
          padding: 0.5rem;
          z-index: 1050;
          animation: fadeIn 0.18s ease-out;
        }
        /* Invisible hover bridge to eliminate physical hover gap between trigger and panel */
        .dropdown-menu::before {
          content: '';
          position: absolute;
          top: -16px;
          left: 0;
          right: 0;
          height: 16px;
          background: transparent;
        }
        .dropdown-item {
          display: flex;
          align-items: center;
          padding: 0.65rem 0.9rem;
          border-radius: 8px;
          font-size: 0.88rem;
          font-weight: 600;
          line-height: 1.3;
          color: #1E293B;
          text-decoration: none;
          white-space: nowrap;
          transition: background-color var(--transition-fast), color var(--transition-fast);
        }
        .dropdown-item:hover,
        .dropdown-item:focus-visible {
          background: #FFF7ED;
          color: #B45309;
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-shrink: 0;
        }
        .admin-pill-link {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: #0F172A;
          color: #F8FAFC;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 0.4rem 0.8rem;
          border-radius: var(--radius-pill);
          text-decoration: none;
          transition: all var(--transition-fast);
        }
        .admin-pill-link:hover {
          background: #1E293B;
          transform: translateY(-1px);
        }
        .user-profile-menu {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .user-greeting {
          font-size: 0.875rem;
          font-weight: 600;
          color: #1E293B;
          text-decoration: none;
        }
        .user-greeting:hover {
          color: #B45309;
        }
        .logout-icon-btn {
          background: none;
          border: none;
          padding: 0.35rem;
          cursor: pointer;
          color: #475569;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }
        .logout-icon-btn:hover {
          color: #B45309;
          background: rgba(180, 83, 9, 0.1);
        }
        .login-link {
          font-size: 0.92rem;
          font-weight: 600;
          color: #1E293B;
          text-decoration: none;
          padding: 0.45rem 0.65rem;
          border-radius: 8px;
          white-space: nowrap;
          transition: color var(--transition-fast), background-color var(--transition-fast);
        }
        .login-link:hover {
          color: #B45309;
          background-color: rgba(245, 158, 11, 0.08);
        }
        .btn-nav-donate {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #B45309;
          color: #FFFFFF;
          font-weight: 700;
          font-size: 0.9rem;
          padding: 0.58rem 1.35rem;
          border-radius: var(--radius-pill);
          box-shadow: 0 4px 12px rgba(180, 83, 9, 0.24);
          transition: all var(--transition-fast);
          text-decoration: none;
          white-space: nowrap;
        }
        .btn-nav-donate:hover {
          background: #92400E;
          color: #FFFFFF;
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(146, 64, 14, 0.32);
        }
        .mobile-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: #0F172A;
          cursor: pointer;
          padding: 0.35rem;
        }
        @media (min-width: 1024px) {
          .mobile-toggle-btn {
            display: none;
          }
        }
        .mobile-drawer {
          position: fixed;
          top: 78px;
          left: 0;
          right: 0;
          background: #FFFFFF;
          border-top: 1px solid var(--border-subtle);
          padding: 1.5rem;
          box-shadow: var(--shadow-xl);
          max-height: calc(100vh - 78px);
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          z-index: 1040;
        }
        .mobile-links {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .mobile-nav-link {
          font-size: 1.02rem;
          font-weight: 600;
          color: #0F172A;
          text-decoration: none;
          padding: 0.6rem 0.75rem;
          border-radius: 10px;
          border-bottom: 1px solid #F1F5F9;
          transition: background-color var(--transition-fast), color var(--transition-fast);
        }
        .mobile-nav-link.active,
        .mobile-nav-link:hover {
          background: #FFF7ED;
          color: #B45309;
          font-weight: 700;
        }
        .mobile-auth-section {
          margin-top: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .mobile-btn {
          width: 100%;
          justify-content: center;
          padding: 0.85rem;
        }
        @media (max-width: 640px) {
          .nav-inner {
            height: 74px;
            padding: 0 1rem;
          }
          .mobile-drawer {
            top: 74px;
            max-height: calc(100vh - 74px);
          }
          .brand-logo {
            gap: 0.6rem;
          }
          .logo-image-wrapper {
            width: 46px;
            height: 46px;
          }
          .logo-title,
          .logo-subtitle {
            font-size: 0.88rem;
          }
          .logo-tagline {
            font-size: 0.68rem;
          }
          .nav-actions {
            gap: 0.55rem;
          }
          .login-link {
            display: none;
          }
          .btn-nav-donate {
            display: none;
          }
          .mobile-btn-donate {
            display: flex !important;
          }
          .mobile-toggle-btn {
            display: flex;
            padding: 0.4rem;
            color: #0F172A;
          }
        }
      `}</style>
    </header>
  );
}
