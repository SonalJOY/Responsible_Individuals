import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND_IDENTITY, HERO_TRUST_INDICATORS, TAX_80G_CONFIG } from '../src/data/organizationConfig.js';
import {
  getDayOfWeek,
  formatFullDate,
  generateEventICS,
  buildGoogleCalendarUrl,
} from '../src/utils/calendarExport.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Homepage Revamp, Restructuring & Month Calendar Contract Tests', () => {
  const homePageContent = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Home', 'HomePage.jsx'), 'utf8');
  const aboutPageContent = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'About', 'AboutPage.jsx'), 'utf8');
  const projectsPageContent = fs.readFileSync(path.join(rootDir, 'src', 'pages', 'Projects', 'ProjectsPage.jsx'), 'utf8');
  const heroContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'Hero.jsx'), 'utf8');
  const vmContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'VisionMissionSection.jsx'), 'utf8');
  const navbarContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'common', 'Navbar.jsx'), 'utf8');
  const footerContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'common', 'Footer.jsx'), 'utf8');
  const helpContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'HelpWidget.jsx'), 'utf8');
  const focusAreasContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'FocusAreasSection.jsx'), 'utf8');
  const ourStoryContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'OurStorySection.jsx'), 'utf8');
  const impactStatsContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'ImpactStats.jsx'), 'utf8');
  const eventsCalendarContent = fs.readFileSync(path.join(rootDir, 'src', 'components', 'home', 'EventsCalendarSection.jsx'), 'utf8');

  test('1. Brand identity includes Touching Lives! tagline consistently in Navbar & Footer', () => {
    assert.equal(BRAND_IDENTITY.tagline, 'Touching Lives!');
    assert.ok(navbarContent.includes('Touching Lives!'), 'Navbar must display Touching Lives! tagline');
    assert.ok(footerContent.includes('Touching Lives!'), 'Footer must display Touching Lives! tagline');
  });

  test('2. Navbar provides identical active-state highlighting for About and Get Involved', () => {
    assert.ok(navbarContent.includes('isAboutActive'), 'Navbar must compute dedicated About active state');
    assert.ok(navbarContent.includes('isInvolvedActive'), 'Navbar must compute dedicated Get Involved active state');
    assert.match(navbarContent, /\.nav-split-link\.active\s*\{/, 'About split link must have active background rule');
    assert.match(navbarContent, /\.nav-split-link\.active::after\s*\{/, 'About split link must have active indicator bar');
  });

  test('3. Hero displays updated heading, tagline, paragraphs, and removes unverified 2026 label', () => {
    assert.ok(
      heroContent.includes('text="We are Responsible Individuals who believe change begins with us."'),
      'Hero must include updated heading without em dash or forced line break'
    );
    assert.ok(!heroContent.includes('We are Responsible Individuals —'), 'Hero must not include em dash in headline');
    assert.ok(heroContent.includes('Empowering individuals, creating sustainable impacts.'), 'Hero must include supporting tagline');
    assert.ok(heroContent.includes('Responsible Individuals began with a simple belief'), 'Hero must include origin paragraph');
    assert.ok(heroContent.includes('Responsible Individuals connects communities, volunteers, donors, and corporate CSR partners'), 'Hero must retain organizational description');
    assert.equal(BRAND_IDENTITY.heroLabel, 'Building Responsible Communities');
    assert.ok(!heroContent.includes('2026'), 'Hero must not display unverified 2026 year');
  });

  test('4. Hero background renders three-video slow-motion cinematic collage (bg1, bg2, bg3)', () => {
    const publicVideosDir = path.join(rootDir, 'public', 'videos');
    assert.ok(fs.existsSync(path.join(publicVideosDir, 'bg1.mp4')), 'public/videos/bg1.mp4 must exist');
    assert.ok(fs.existsSync(path.join(publicVideosDir, 'bg2.mp4')), 'public/videos/bg2.mp4 must exist');
    assert.ok(fs.existsSync(path.join(publicVideosDir, 'bg3.mp4')), 'public/videos/bg3.mp4 must exist');

    assert.ok(heroContent.includes('/videos/bg1.mp4'), 'Hero must reference /videos/bg1.mp4');
    assert.ok(heroContent.includes('/videos/bg2.mp4'), 'Hero must reference /videos/bg2.mp4');
    assert.ok(heroContent.includes('/videos/bg3.mp4'), 'Hero must reference /videos/bg3.mp4');
    assert.ok(heroContent.includes('SLOW_MOTION_PLAYBACK_RATE = 0.5'), 'Hero must set 0.5x slow-motion playback rate');
    assert.ok(heroContent.includes('object-fit: cover'), 'Hero collage videos must use object-fit: cover');
    assert.ok(heroContent.includes('grid-template-columns: repeat(3, minmax(0, 1fr))'), 'Hero collage must arrange all 3 videos side by side horizontally');
    assert.ok(heroContent.includes('gap: 0'), 'Hero collage must have zero gaps between panels');
  });

  test('5. Homepage merges What We Do into Focus Areas with updated Education copy and removes Spark/Our Story/Core Framework/Active Projects', () => {
    assert.ok(!fs.existsSync(path.join(rootDir, 'src', 'components', 'home', 'WhatWeDoSection.jsx')), 'Unused WhatWeDoSection.jsx must be removed');
    assert.ok(!homePageContent.includes('WhatWeDoSection'), 'HomePage must not render WhatWeDoSection');
    assert.ok(!homePageContent.includes('OurStorySection'), 'HomePage must not render OurStorySection / Spark');
    assert.ok(!homePageContent.includes('OrbitCards'), 'HomePage must not render OrbitCards (moved to About)');
    assert.ok(!homePageContent.includes('ProjectShowcase'), 'HomePage must not render ProjectShowcase (moved to Our Work)');

    const heroIdx = homePageContent.indexOf('<Hero />');
    const vmIdx = homePageContent.indexOf('<VisionMissionSection />');
    const focusIdx = homePageContent.indexOf('<FocusAreasSection />');
    assert.ok(heroIdx < vmIdx && vmIdx < focusIdx, 'HomePage order must be Hero -> VisionMissionSection -> FocusAreasSection');

    assert.ok(
      focusAreasContent.includes(
        'Closing learning gaps through experiential education, modern classroom upgrades, and comprehensive digital literacy tailored to Government school and College students.'
      ),
      'Education & Youth Empowerment copy must match client-supplied text exactly'
    );
    assert.ok(vmContent.includes('to="/about"'), 'VisionMissionSection must provide About Us link');
  });

  test('6. Relocated sections live on AboutPage (deduplicated OurStory + Core Framework) and ProjectsPage (Active Projects)', () => {
    assert.ok(aboutPageContent.includes('<OurStorySection />'), 'AboutPage must mount deduplicated OurStorySection');
    assert.ok(aboutPageContent.includes('<OrbitCards />'), 'AboutPage must mount OrbitCards (Our Core Framework)');
    assert.ok(!ourStoryContent.includes('The Spark'), 'Deduplicated OurStorySection must not repeat The Spark');
    assert.ok(ourStoryContent.includes('The Movement'), 'OurStorySection must retain unique The Movement chapter');
    assert.ok(projectsPageContent.includes('<ProjectShowcase'), 'ProjectsPage (Our Work) must mount ProjectShowcase (Active Projects)');
  });

  test('7. ImpactStats removes "Together, We\'re Making a Difference" and keeps single Citizen Mobilization Network banner with Become a Volunteer CTA', () => {
    assert.ok(!impactStatsContent.includes("Together, We're Making a Difference"), 'Removed heading must not appear');
    assert.ok(!impactStatsContent.includes('Verifiable, transparent grassroots data'), 'Removed paragraph must not appear');
    assert.ok(impactStatsContent.includes('CITIZEN MOBILIZATION NETWORK'), 'Citizen Mobilization Network banner must be preserved');
    assert.ok(impactStatsContent.includes('Verified Grassroots Volunteers'), 'Verified Grassroots Volunteers heading must be preserved');
    assert.ok(impactStatsContent.includes('120,000+ verified service hours'), 'Service hours highlight must be preserved');
    assert.ok(impactStatsContent.includes('Become a Volunteer'), 'Become a Volunteer button must be present');
    assert.ok(impactStatsContent.includes('to="/volunteer"'), 'Become a Volunteer button must link to /volunteer');
  });

  test('8. Trust indicators & HelpWidget contracts remain intact', () => {
    const labels = HERO_TRUST_INDICATORS.map((item) => item.label);
    assert.ok(labels.includes('80G Tax Deductible Financials'));
    assert.ok(labels.includes('Transparent and Data-Driven Actions'));
    assert.ok(labels.includes('Audited'));
    assert.equal(TAX_80G_CONFIG.registrationDetails, null);
    assert.ok(homePageContent.includes('<HelpWidget />'));
    assert.ok(helpContent.includes('How can we help?'));
    assert.ok(!focusAreasContent.includes('#E11D48'), 'FocusAreasSection must remain color-blind safe');
  });

  test('9. Month-based Events Calendar renders month picker, empty state, POC, and calendar export utilities', () => {
    assert.ok(eventsCalendarContent.includes('No events scheduled this month'), 'Must display friendly empty state');
    assert.ok(eventsCalendarContent.includes('month-picker-dialog'), 'Must provide clickable month picker');
    assert.ok(eventsCalendarContent.includes('Point of Contact (POC)'), 'Event cards must display POC');
    assert.ok(eventsCalendarContent.includes('Add to Calendar'), 'Event cards must provide Add to Calendar option');
    assert.ok(eventsCalendarContent.includes('Download .ics File'), 'Must offer downloadable .ics file');
    assert.ok(eventsCalendarContent.includes('Add to Google Calendar'), 'Must offer Add to Google Calendar link');
    assert.ok(!eventsCalendarContent.includes('calendar-days-grid'), 'Day-based calendar grid must be replaced');

    const sampleEvent = {
      id: 'ev-test',
      slug: 'sample-drive',
      title: 'Lake Restoration Drive',
      year: 2026,
      month: 11, // December
      day: 12,
      time: '7:30 AM – 11:30 AM',
      startTime24: '07:30',
      endTime24: '11:30',
      venue: 'Kaikondrahalli Lake',
      city: 'Bengaluru',
      description: 'Community planting and lake cleanup.',
      poc: { name: 'Coordination Desk', phone: '+91 99000 16979', email: 'theresponsibleindividuals@gmail.com' },
    };

    assert.equal(getDayOfWeek(2026, 11, 12), 'Saturday');
    assert.equal(formatFullDate(2026, 11, 12), 'December 12, 2026');

    const ics = generateEventICS(sampleEvent);
    assert.ok(ics.includes('BEGIN:VCALENDAR') && ics.includes('END:VCALENDAR'));
    assert.ok(ics.includes('DTSTART;TZID=Asia/Kolkata:20261212T073000'));
    assert.ok(ics.includes('DTEND;TZID=Asia/Kolkata:20261212T113000'));
    assert.ok(ics.includes('SUMMARY:Lake Restoration Drive'));
    assert.ok(ics.includes('Point of Contact: Coordination Desk'));

    const gcal = buildGoogleCalendarUrl(sampleEvent);
    assert.ok(gcal.startsWith('https://calendar.google.com/calendar/render?'));
    const parsed = new URL(gcal);
    assert.equal(parsed.searchParams.get('action'), 'TEMPLATE');
    assert.equal(parsed.searchParams.get('text'), 'Lake Restoration Drive');
    assert.equal(parsed.searchParams.get('dates'), '20261212T073000/20261212T113000');
    assert.equal(parsed.searchParams.get('ctz'), 'Asia/Kolkata');
  });
});
