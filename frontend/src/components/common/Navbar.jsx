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

  const isActive = (path) => location.pathname === path;

  return (
    <header className={`navbar-container navbar-entrance ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner nav-inner-fluid">
        {/* Brand Logo with Transparent Background Official Emblem */}
        <Link to="/" className="brand-logo" onClick={closeMenus}>
          <div className="logo-image-wrapper">
            <img 
              src={riLogo} 
              alt="Responsible Individuals Logo" 
              className="navbar-ri-logo" 
            />
          </div>
          <div className="logo-text">
            <span className="logo-title">RESPONSIBLE</span>
            <span className="logo-subtitle">INDIVIDUALS</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="desktop-nav">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Home
          </Link>

          {/* About Dropdown with Separate Text Link & Chevron Toggle */}
          <div 
            className="nav-dropdown-wrapper" 
            onMouseEnter={() => handleDropdownEnter('about')} 
            onMouseLeave={handleDropdownLeave}
            onBlur={handleDropdownBlur}
          >
            <div className={`nav-split-link ${location.pathname.startsWith('/about') ? 'active' : ''}`}>
              <Link 
                to="/about" 
                className={`nav-link ${isActive('/about') ? 'active' : ''}`}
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

          <Link to="/projects" className={`nav-link ${isActive('/projects') ? 'active' : ''}`}>
            Our Work
          </Link>

          <Link to="/impact" className={`nav-link ${isActive('/impact') ? 'active' : ''}`}>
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
              className={`nav-link nav-btn-dropdown ${['/volunteer', '/volunteer-portal', '/donate', '/partners', '/events'].includes(location.pathname) ? 'active' : ''}`}
              onClick={() => toggleDropdown('involved')}
              aria-haspopup="true"
              aria-expanded={dropdownOpen === 'involved'}
            >
              Get Involved <ChevronDown size={14} />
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

          <Link to="/stories" className={`nav-link ${isActive('/stories') ? 'active' : ''}`}>
            Stories
          </Link>

          <Link to="/gallery" className={`nav-link ${isActive('/gallery') ? 'active' : ''}`}>
            Gallery
          </Link>

          <Link to="/contact" className={`nav-link ${isActive('/contact') ? 'active' : ''}`}>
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
            <Link to="/" className="mobile-nav-link" onClick={closeMenus}>Home</Link>
            <Link to="/about" className="mobile-nav-link" onClick={closeMenus}>About Us & Approach</Link>
            <Link to="/projects" className="mobile-nav-link" onClick={closeMenus}>Our Work & Projects</Link>
            <Link to="/impact" className="mobile-nav-link" onClick={closeMenus}>Impact Dashboard</Link>
            <Link to="/volunteer" className="mobile-nav-link" onClick={closeMenus}>Volunteer Opportunities</Link>
            <Link to="/volunteer-portal" className="mobile-nav-link" onClick={closeMenus}>Volunteer Portal</Link>
            <Link to="/events" className="mobile-nav-link" onClick={closeMenus}>Events & Drives</Link>
            <Link to="/stories" className="mobile-nav-link" onClick={closeMenus}>Stories of Change</Link>
            <Link to="/gallery" className="mobile-nav-link" onClick={closeMenus}>Photo Gallery</Link>
            <Link to="/partners" className="mobile-nav-link" onClick={closeMenus}>CSR & Partnerships</Link>
            <Link to="/careers" className="mobile-nav-link" onClick={closeMenus}>Careers</Link>
            <Link to="/contact" className="mobile-nav-link" onClick={closeMenus}>Contact Us</Link>
            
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
          background: rgba(253, 251, 247, 0.94);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--border-subtle);
          transition: background 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        /* Subtle Entrance Animation on Load */
        .navbar-entrance {
          animation: navSlideDown 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes navSlideDown {
          0% {
            opacity: 0;
            transform: translateY(-12px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .navbar-container.scrolled {
          background: rgba(253, 251, 247, 0.98);
          box-shadow: 0 8px 24px rgba(8, 41, 31, 0.06);
          border-bottom-color: rgba(232, 226, 214, 0.9);
        }
        .nav-inner {
          width: 100%;
          max-width: 100%;
          padding: 0 clamp(1.5rem, 3.5vw, 4rem);
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 78px;
          box-sizing: border-box;
        }
        .brand-logo {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          text-decoration: none;
          flex-shrink: 0;
        }
        .logo-image-wrapper {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          filter: drop-shadow(0 2px 8px rgba(245, 158, 11, 0.18));
        }
        .navbar-ri-logo {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform var(--transition-fast);
        }
        .brand-logo:hover .navbar-ri-logo {
          transform: scale(1.06);
        }
        .logo-text {
          display: flex;
          flex-direction: column;
        }
        .logo-title {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.2rem;
          color: var(--charcoal-900);
          letter-spacing: 0.04em;
          line-height: 1.1;
        }
        .logo-subtitle {
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--primary-saffron, #F59E0B);
          letter-spacing: 0.12em;
        }
        .desktop-nav {
          display: none;
          align-items: center;
          justify-content: center;
          flex: 1;
          gap: clamp(0.75rem, 1.8vw, 2.25rem);
          margin: 0 clamp(1rem, 2vw, 3rem);
        }
        @media (min-width: 1024px) {
          .desktop-nav {
            display: flex;
          }
        }
        @media (min-width: 1024px) and (max-width: 1279px) {
          .nav-inner {
            padding: 0 1.25rem;
          }
          .desktop-nav {
            gap: 0.65rem;
            margin: 0 0.65rem;
          }
          .nav-link {
            font-size: 0.82rem;
            padding: 0.4rem 0.15rem;
          }
          .logo-title {
            font-size: 1.1rem;
          }
          .logo-subtitle {
            font-size: 0.7rem;
          }
          .logo-image-wrapper {
            width: 44px;
            height: 44px;
          }
          .btn-nav-donate {
            padding: 0.5rem 1rem;
            font-size: 0.85rem;
          }
          .login-link {
            font-size: 0.85rem;
          }
        }
        .nav-link {
          font-size: 0.92rem;
          font-weight: 600;
          color: var(--charcoal-800);
          text-decoration: none;
          position: relative;
          padding: 0.5rem 0.2rem;
          transition: color var(--transition-fast);
        }
        .nav-link:hover, .nav-link.active {
          color: var(--primary-saffron, #F59E0B);
        }
        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--primary-saffron, #F59E0B);
          border-radius: var(--radius-pill);
        }
        .nav-split-link {
          display: inline-flex;
          align-items: center;
          position: relative;
        }
        .nav-split-link.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--primary-saffron, #F59E0B);
          border-radius: var(--radius-pill);
        }
        .nav-split-link .nav-link.active::after {
          display: none;
        }
        .nav-chevron-btn {
          background: none;
          border: none;
          padding: 0.5rem 0.25rem;
          cursor: pointer;
          color: var(--charcoal-800);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: color var(--transition-fast);
        }
        .nav-chevron-btn:hover,
        .nav-split-link.active .nav-chevron-btn,
        .nav-chevron-btn.is-open {
          color: var(--primary-saffron, #F59E0B);
        }
        .nav-chevron-btn.is-open .nav-chevron-icon {
          transform: rotate(180deg);
        }
        .nav-chevron-icon {
          transition: transform var(--transition-fast);
        }
        .nav-btn-dropdown {
          background: none;
          border: none;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        .nav-dropdown-wrapper {
          position: relative;
          display: inline-flex;
          align-items: center;
        }
        .dropdown-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          width: 245px;
          background: #FFFFFF;
          border: 1px solid var(--border-subtle);
          border-radius: 16px;
          box-shadow: 0 16px 36px rgba(15, 23, 42, 0.12);
          padding: 0.5rem 0;
          z-index: 1050;
          animation: fadeIn 0.2s ease-out;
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
          display: block;
          padding: 0.65rem 1.25rem;
          font-size: 0.88rem;
          font-weight: 500;
          color: var(--charcoal-800);
          text-decoration: none;
          transition: background var(--transition-fast);
        }
        .dropdown-item:hover {
          background: var(--surface-saffron, #FFF7ED);
          color: var(--primary-saffron, #F59E0B);
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1.15rem;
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
          padding: 0.35rem 0.75rem;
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
          color: var(--charcoal-800);
          text-decoration: none;
        }
        .user-greeting:hover {
          color: var(--primary-saffron, #F59E0B);
        }
        .logout-icon-btn {
          background: none;
          border: none;
          padding: 0.35rem;
          cursor: pointer;
          color: var(--charcoal-600);
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }
        .logout-icon-btn:hover {
          color: #DC2626;
          background: rgba(220, 38, 38, 0.08);
        }
        .login-link {
          font-size: 0.92rem;
          font-weight: 600;
          color: var(--charcoal-800);
          text-decoration: none;
          transition: color var(--transition-fast);
        }
        .login-link:hover {
          color: var(--primary-saffron, #F59E0B);
        }
        .btn-nav-donate {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: var(--primary-saffron, #F59E0B);
          color: #FFFFFF;
          font-weight: 700;
          font-size: 0.9rem;
          padding: 0.55rem 1.35rem;
          border-radius: var(--radius-pill);
          box-shadow: 0 4px 14px rgba(245, 158, 11, 0.28);
          transition: all var(--transition-fast);
          text-decoration: none;
        }
        .btn-nav-donate:hover {
          background: var(--primary-saffron-hover, #D97706);
          color: #FFFFFF;
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(217, 119, 6, 0.35);
        }
        .mobile-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: var(--charcoal-900);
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
        }
        .mobile-links {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .mobile-nav-link {
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--charcoal-900);
          text-decoration: none;
          padding: 0.4rem 0;
          border-bottom: 1px solid var(--surface-cream);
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
            height: 72px;
            padding: 0 1rem;
          }
          .brand-logo {
            gap: 0.65rem;
          }
          .logo-image-wrapper {
            width: 42px;
            height: 42px;
          }
          .logo-title {
            font-size: 1.05rem;
          }
          .logo-subtitle {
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
            color: var(--charcoal-900);
          }
        }
      `}</style>
    </header>
  );
}
