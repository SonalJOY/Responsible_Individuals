import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Sticky Navbar Architecture & Scrolling Contract Tests', () => {
  const navbarPath = path.join(rootDir, 'src', 'components', 'common', 'Navbar.jsx');
  const layoutPath = path.join(rootDir, 'src', 'layouts', 'PublicLayout.jsx');
  const indexCssPath = path.join(rootDir, 'src', 'index.css');

  test('1. Navbar uses position: sticky; top: 0 with safe z-index', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    assert.match(
      navbarContent,
      /position:\s*sticky/,
      'Navbar container must use position: sticky'
    );
    assert.match(
      navbarContent,
      /top:\s*0/,
      'Navbar container must have top: 0'
    );
    assert.match(
      navbarContent,
      /z-index:\s*1000/,
      'Navbar container must have z-index >= 1000 to remain above all page sections'
    );
  });

  test('2. Layout jump prevention: Nav inner maintains stable height during scroll', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    // Verify .nav-inner height is stable and does not shrink on scroll
    assert.match(
      navbarContent,
      /\.nav-inner\s*\{[^}]*height:\s*78px/,
      'Nav inner must specify a stable height (78px)'
    );
    assert.doesNotMatch(
      navbarContent,
      /\.navbar-container\.scrolled\s+\.nav-inner\s*\{[^}]*height:\s*66px/,
      'Nav inner must NOT shrink to 66px when scrolled to prevent Cumulative Layout Shift (CLS)'
    );
  });

  test('3. Scrolled state introduces subtle elevation shadow and border', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    assert.match(
      navbarContent,
      /\.navbar-container\.scrolled\s*\{[^}]*box-shadow:/,
      'Scrolled state must introduce elevated box-shadow'
    );
    assert.match(
      navbarContent,
      /\.navbar-container\.scrolled\s*\{[^}]*border-bottom-color:/,
      'Scrolled state must enhance border-bottom-color'
    );
  });

  test('4. All public navigation links and brand elements are intact', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    // Brand
    assert.match(navbarContent, /RESPONSIBLE/, 'Must render RESPONSIBLE brand text');
    assert.match(navbarContent, /INDIVIDUALS/, 'Must render INDIVIDUALS brand text');
    assert.match(navbarContent, /riLogo/, 'Must render official logo');

    // Main navigation routes
    assert.match(navbarContent, /to="\/"[^>]*>\s*Home/, 'Must render Home link');
    assert.match(navbarContent, /to="\/about"/, 'Must render About link');
    assert.match(navbarContent, /to="\/projects"[^>]*>\s*Our Work/, 'Must render Our Work link');
    assert.match(navbarContent, /to="\/impact"[^>]*>\s*Impact/, 'Must render Impact link');
    assert.match(navbarContent, /Get Involved/, 'Must render Get Involved dropdown trigger');
    assert.match(navbarContent, /to="\/stories"[^>]*>\s*Stories/, 'Must render Stories link');
    assert.match(navbarContent, /to="\/gallery"[^>]*>\s*Gallery/, 'Must render Gallery link');
    assert.match(navbarContent, /to="\/contact"[^>]*>\s*Contact/, 'Must render Contact link');

    // CTAs
    assert.match(navbarContent, /to="\/login"[^>]*>Sign In<\/Link>/, 'Must render Sign In link');
    assert.match(navbarContent, /to="\/donate"[^>]*>[\s\S]*?Donate/, 'Must render Donate button');
  });

  test('5. Dropdown menus remain accessible and layered above page content', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    assert.match(
      navbarContent,
      /\.dropdown-menu\s*\{[^}]*z-index:\s*1050/,
      'Dropdown menus must have z-index >= 1050'
    );

    // About submenu items
    assert.match(navbarContent, /to="\/about#vision"/, 'About dropdown must include Vision');
    assert.match(navbarContent, /to="\/about#approach"/, 'About dropdown must include Approach');
    assert.match(navbarContent, /to="\/about#leadership"/, 'About dropdown must include Leadership');
    assert.match(navbarContent, /to="\/about#csr-partners"/, 'About dropdown must include CSR');

    // Get Involved submenu items
    assert.match(navbarContent, /to="\/volunteer"/, 'Get Involved dropdown must include Volunteer');
    assert.match(navbarContent, /to="\/volunteer-portal"/, 'Get Involved dropdown must include Volunteer Portal');
    assert.match(navbarContent, /to="\/donate"/, 'Get Involved dropdown must include Donate');
    assert.match(navbarContent, /to="\/partners"/, 'Get Involved dropdown must include Partners');
    assert.match(navbarContent, /to="\/events"/, 'Get Involved dropdown must include Events');
  });

  test('6. PublicLayout enforces Navbar across all public routes', () => {
    const layoutContent = fs.readFileSync(layoutPath, 'utf8');

    assert.match(
      layoutContent,
      /import\s+Navbar\s+from\s+['"]\.\.\/components\/common\/Navbar['"]/,
      'PublicLayout must import Navbar'
    );
    assert.match(
      layoutContent,
      /<Navbar\s*\/>/,
      'PublicLayout must render <Navbar /> at the top of the layout'
    );
  });

  test('7. Anchor link clearance and sticky compatibility in global styles', () => {
    const indexCssContent = fs.readFileSync(indexCssPath, 'utf8');

    assert.match(
      indexCssContent,
      /scroll-padding-top:\s*84px/,
      'Global html must define scroll-padding-top (84px) to prevent sticky navbar from obscuring in-page anchors'
    );
    assert.match(
      indexCssContent,
      /overflow-x:\s*clip/,
      'Global body must use overflow-x: clip instead of overflow-x: hidden to prevent breaking position: sticky'
    );
  });

  test('8. Dropdown hover bridge eliminates physical gap between trigger and panel', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    // Invisible hover bridge pseudo-element
    assert.match(
      navbarContent,
      /\.dropdown-menu::before\s*\{[^}]*content:\s*['"]['"]/,
      'Dropdown menu must feature a ::before pseudo-element'
    );
    assert.match(
      navbarContent,
      /\.dropdown-menu::before\s*\{[^}]*position:\s*absolute/,
      'Hover bridge must be positioned absolute'
    );
    assert.match(
      navbarContent,
      /\.dropdown-menu::before\s*\{[^}]*top:\s*-\d+px/,
      'Hover bridge must extend above the dropdown menu into the trigger space'
    );
  });

  test('9. Shared interaction container and timeout guard prevent premature closure', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    // Both trigger and dropdown inside .nav-dropdown-wrapper
    assert.match(
      navbarContent,
      /handleDropdownEnter/,
      'Must utilize handleDropdownEnter to manage active dropdown'
    );
    assert.match(
      navbarContent,
      /handleDropdownLeave/,
      'Must utilize handleDropdownLeave with timeout guard'
    );
    assert.match(
      navbarContent,
      /closeTimeoutRef/,
      'Must employ closeTimeoutRef to provide grace period against accidental gap crossing'
    );
    assert.match(
      navbarContent,
      /handleDropdownBlur/,
      'Must handle focus blur when keyboard users tab away'
    );
  });

  test('10. Keyboard and ARIA accessibility contracts', () => {
    const navbarContent = fs.readFileSync(navbarPath, 'utf8');

    // Escape key
    assert.match(
      navbarContent,
      /e\.key\s*===\s*['"]Escape['"]/,
      'Must dismiss open menus upon Escape key press'
    );

    // ARIA roles & popup declarations
    assert.match(navbarContent, /aria-haspopup="true"/, 'Dropdown triggers must declare aria-haspopup="true"');
    assert.match(navbarContent, /role="menu"/, 'Dropdown panels must declare role="menu"');
    assert.match(navbarContent, /role="menuitem"/, 'Dropdown links must declare role="menuitem"');
  });
});
