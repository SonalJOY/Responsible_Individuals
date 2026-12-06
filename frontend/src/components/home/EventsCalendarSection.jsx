import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CalendarPlus,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Download,
  ExternalLink,
  CalendarOff,
} from 'lucide-react';
import { upcomingEvents, getEventsForMonth, groupEventsByMonth } from '../../data/eventsData';
import {
  MONTH_NAMES,
  getDayOfWeek,
  formatFullDate,
  downloadEventICS,
  buildGoogleCalendarUrl,
} from '../../utils/calendarExport';

const SHORT_MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export default function EventsCalendarSection() {
  const today = useMemo(() => new Date(), []);
  const [selectedYear, setSelectedYear] = useState(() => today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(() => today.getMonth());
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(() => today.getFullYear());
  const [openCalendarMenuId, setOpenCalendarMenuId] = useState(null);

  const pickerRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMonthPickerOpen(false);
        setOpenCalendarMenuId(null);
      }
    };
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setMonthPickerOpen(false);
      }
      if (!e.target.closest?.('.add-to-cal-wrapper')) {
        setOpenCalendarMenuId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handlePrevMonth = () => {
    setOpenCalendarMenuId(null);
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setOpenCalendarMenuId(null);
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleToggleMonthPicker = () => {
    setPickerYear(selectedYear);
    setMonthPickerOpen((prev) => !prev);
  };

  const handleJumpToMonth = (year, monthIdx) => {
    setSelectedYear(year);
    setSelectedMonth(monthIdx);
    setMonthPickerOpen(false);
    setOpenCalendarMenuId(null);
  };

  const monthEvents = useMemo(
    () => getEventsForMonth(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const clusteredMonths = useMemo(
    () => groupEventsByMonth(upcomingEvents),
    []
  );

  const monthEventCountMap = useMemo(() => {
    const counts = new Map();
    for (const group of clusteredMonths) {
      counts.set(`${group.year}-${group.month}`, group.events.length);
    }
    return counts;
  }, [clusteredMonths]);

  return (
    <section
      ref={sectionRef}
      id="events-calendar"
      className="events-month-section"
      aria-labelledby="events-month-heading"
    >
      <div className="container">
        {/* Section Intro */}
        <div className="events-section-header">
          <div className="events-eyebrow">
            <CalendarIcon size={14} aria-hidden="true" />
            <span>Community Drives &amp; Orientations</span>
          </div>

          <h2 id="events-month-heading" className="events-section-title">
            Upcoming Drives &amp; Monthly Events
          </h2>

          <p className="events-section-subtitle">
            Browse our grassroots drives, orientations, and workshops organized by month. Add any event directly to your personal calendar or register online.
          </p>
        </div>

        {/* Month-Based Calendar Shell */}
        <div className="month-calendar-card">
          {/* Month Navigation Header */}
          <div className="month-nav-bar">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="month-nav-btn"
              aria-label="Go to previous month"
            >
              <ChevronLeft size={18} aria-hidden="true" />
              <span>Previous</span>
            </button>

            {/* Clickable Month & Year Title -> Opens Month Picker */}
            <div className="month-picker-anchor" ref={pickerRef}>
              <button
                type="button"
                className={`month-title-trigger ${monthPickerOpen ? 'is-open' : ''}`}
                onClick={handleToggleMonthPicker}
                aria-expanded={monthPickerOpen}
                aria-haspopup="dialog"
                aria-controls="month-picker-dialog"
                aria-label={`Selected month: ${MONTH_NAMES[selectedMonth]} ${selectedYear}. Click to open month picker`}
              >
                <CalendarIcon size={18} className="month-title-icon" aria-hidden="true" />
                <span className="month-title-label">
                  {MONTH_NAMES[selectedMonth]} {selectedYear}
                </span>
                <ChevronDown size={18} className="month-title-chevron" aria-hidden="true" />
              </button>

              {monthPickerOpen && (
                <div
                  id="month-picker-dialog"
                  className="month-picker-popover"
                  role="dialog"
                  aria-label="Select month and year"
                >
                  <div className="picker-year-row">
                    <button
                      type="button"
                      className="picker-year-btn"
                      onClick={() => setPickerYear((y) => y - 1)}
                      aria-label="Previous year"
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                    </button>
                    <span className="picker-year-label">{pickerYear}</span>
                    <button
                      type="button"
                      className="picker-year-btn"
                      onClick={() => setPickerYear((y) => y + 1)}
                      aria-label="Next year"
                    >
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="picker-months-grid" role="grid" aria-label={`Months in ${pickerYear}`}>
                    {SHORT_MONTH_NAMES.map((shortName, idx) => {
                      const count = monthEventCountMap.get(`${pickerYear}-${idx}`) || 0;
                      const isCurrentSelection = pickerYear === selectedYear && idx === selectedMonth;
                      return (
                        <button
                          key={shortName}
                          type="button"
                          className={`picker-month-cell ${isCurrentSelection ? 'is-selected' : ''} ${count > 0 ? 'has-events' : ''}`}
                          onClick={() => handleJumpToMonth(pickerYear, idx)}
                          aria-pressed={isCurrentSelection}
                          aria-label={`${MONTH_NAMES[idx]} ${pickerYear}${count > 0 ? `, ${count} event${count > 1 ? 's' : ''}` : ''}`}
                        >
                          <span>{shortName}</span>
                          {count > 0 && (
                            <span className="picker-event-count" aria-hidden="true">
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="picker-footer-row">
                    <button
                      type="button"
                      className="picker-today-btn"
                      onClick={() => handleJumpToMonth(today.getFullYear(), today.getMonth())}
                    >
                      Jump to Current Month ({SHORT_MONTH_NAMES[today.getMonth()]} {today.getFullYear()})
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="month-nav-btn"
              aria-label="Go to next month"
            >
              <span>Next</span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          {/* Active Month Cluster Summary Strip */}
          <div className="month-cluster-bar" aria-live="polite">
            <div className="month-cluster-heading">
              <span className="cluster-month-name">{MONTH_NAMES[selectedMonth]} {selectedYear}</span>
              <span className="cluster-count-pill">
                {monthEvents.length} {monthEvents.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>
            {clusteredMonths.length > 0 && (
              <div className="scheduled-months-strip" aria-label="Months with scheduled events">
                <span className="strip-label">Scheduled months:</span>
                {clusteredMonths.map((grp) => {
                  const isActive = grp.year === selectedYear && grp.month === selectedMonth;
                  return (
                    <button
                      key={`${grp.year}-${grp.month}`}
                      type="button"
                      className={`scheduled-month-chip ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleJumpToMonth(grp.year, grp.month)}
                    >
                      {SHORT_MONTH_NAMES[grp.month]} {grp.year} ({grp.events.length})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Events Clustered Under Selected Month OR Friendly Empty State */}
          {monthEvents.length === 0 ? (
            <div className="month-empty-state" role="status">
              <div className="empty-state-icon" aria-hidden="true">
                <CalendarOff size={28} />
              </div>
              <h3 className="empty-state-title">No events scheduled this month</h3>
              <p className="empty-state-desc">
                There are currently no public volunteer drives scheduled for {MONTH_NAMES[selectedMonth]} {selectedYear}. Use the month picker above to browse other months or join our volunteer network to get notified of new drives.
              </p>
              <div className="empty-state-actions">
                <Link to="/volunteer" className="empty-volunteer-btn">
                  <span>Become a Volunteer</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="month-events-list">
              {monthEvents.map((event) => {
                const dayName = getDayOfWeek(event.year, event.month, event.day);
                const fullDate = event.displayDate || formatFullDate(event.year, event.month, event.day);
                const googleCalUrl = buildGoogleCalendarUrl(event);
                const isCalMenuOpen = openCalendarMenuId === event.id;
                const fullPlace = event.address
                  ? `${event.venue}, ${event.address}`
                  : `${event.venue}, ${event.city}`;

                return (
                  <article key={event.id} className="month-event-card">
                    {/* Left Visual Date Badge & Thumbnail */}
                    <div className="month-event-media-col">
                      <img
                        src={event.image}
                        alt={event.imageAlt}
                        className="month-event-img"
                        loading="lazy"
                      />
                      <div className="month-event-date-chip" aria-hidden="true">
                        <span className="chip-month">{SHORT_MONTH_NAMES[event.month]}</span>
                        <span className="chip-day-num">{String(event.day).padStart(2, '0')}</span>
                        <span className="chip-weekday">{dayName.slice(0, 3)}</span>
                      </div>
                    </div>

                    {/* Right Structured Event Details */}
                    <div className="month-event-body">
                      <div className="month-event-badges">
                        <span className="event-category-pill">{event.category}</span>
                        {event.focusArea && (
                          <span className="event-focus-pill">{event.focusArea}</span>
                        )}
                      </div>

                      <h3 className="month-event-title">{event.title}</h3>
                      <p className="month-event-description">{event.description}</p>

                      {/* Structured Event Metadata Grid: Date, Day, Time, Place, POC */}
                      <dl className="event-details-grid">
                        <div className="event-detail-item">
                          <dt className="detail-label">
                            <CalendarIcon size={14} aria-hidden="true" />
                            <span>Date &amp; Day</span>
                          </dt>
                          <dd className="detail-value">
                            <strong>{fullDate}</strong> ({dayName})
                          </dd>
                        </div>

                        <div className="event-detail-item">
                          <dt className="detail-label">
                            <Clock size={14} aria-hidden="true" />
                            <span>Time</span>
                          </dt>
                          <dd className="detail-value">{event.time}</dd>
                        </div>

                        <div className="event-detail-item event-detail-wide">
                          <dt className="detail-label">
                            <MapPin size={14} aria-hidden="true" />
                            <span>Place</span>
                          </dt>
                          <dd className="detail-value">{fullPlace}</dd>
                        </div>

                        {event.poc && (
                          <div className="event-detail-item event-detail-wide">
                            <dt className="detail-label">
                              <User size={14} aria-hidden="true" />
                              <span>Point of Contact (POC)</span>
                            </dt>
                            <dd className="detail-value poc-details-inline">
                              <span className="poc-name">{event.poc.name}</span>
                              {event.poc.phone && (
                                <a href={`tel:${event.poc.phone.replace(/\s+/g, '')}`} className="poc-link">
                                  <Phone size={13} aria-hidden="true" />
                                  <span>{event.poc.phone}</span>
                                </a>
                              )}
                              {event.poc.email && (
                                <a href={`mailto:${event.poc.email}`} className="poc-link">
                                  <Mail size={13} aria-hidden="true" />
                                  <span>{event.poc.email}</span>
                                </a>
                              )}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {/* Action Row: Register + Add to Calendar (.ics & Google Calendar) */}
                      <div className="month-event-actions">
                        <Link to={event.link || '/events'} className="btn-event-register">
                          <span>Register</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>

                        <div className="add-to-cal-wrapper">
                          <button
                            type="button"
                            className={`btn-add-calendar ${isCalMenuOpen ? 'is-open' : ''}`}
                            onClick={() =>
                              setOpenCalendarMenuId((prev) => (prev === event.id ? null : event.id))
                            }
                            aria-expanded={isCalMenuOpen}
                            aria-haspopup="menu"
                            aria-label={`Add ${event.title} to calendar`}
                          >
                            <CalendarPlus size={15} aria-hidden="true" />
                            <span>Add to Calendar</span>
                            <ChevronDown size={14} className="cal-chevron" aria-hidden="true" />
                          </button>

                          {isCalMenuOpen && (
                            <div className="add-to-cal-menu" role="menu" aria-label="Calendar export options">
                              <button
                                type="button"
                                role="menuitem"
                                className="cal-menu-item"
                                onClick={() => {
                                  downloadEventICS(event);
                                  setOpenCalendarMenuId(null);
                                }}
                              >
                                <Download size={14} aria-hidden="true" />
                                <span>Download .ics File</span>
                              </button>
                              <a
                                href={googleCalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                role="menuitem"
                                className="cal-menu-item"
                                onClick={() => setOpenCalendarMenuId(null)}
                              >
                                <ExternalLink size={14} aria-hidden="true" />
                                <span>Add to Google Calendar</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .events-month-section {
          background-color: transparent;
          padding: 5.25rem 0;
          position: relative;
        }

        .events-section-header {
          text-align: center;
          max-width: 760px;
          margin: 0 auto 3rem auto;
        }

        .events-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: #FFF7ED;
          border: 1px solid rgba(180, 83, 9, 0.25);
          color: #92400E;
          padding: 0.36rem 1.1rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.8rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 1rem;
        }

        .events-section-title {
          font-family: var(--font-heading);
          font-size: clamp(2.1rem, 3.8vw, 3.1rem);
          font-weight: 800;
          color: #0F172A;
          letter-spacing: -0.025em;
          line-height: 1.15;
          margin-bottom: 0.9rem;
        }

        .events-section-subtitle {
          font-size: 1.05rem;
          color: #475569;
          line-height: 1.65;
          margin: 0 auto;
        }

        /* Calendar Container Card */
        .month-calendar-card {
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid #E2E8F0;
          border-radius: 24px;
          padding: 1.5rem;
          box-shadow: 0 12px 34px rgba(15, 23, 42, 0.06);
        }

        @media (min-width: 768px) {
          .month-calendar-card {
            padding: 2.25rem 2.5rem;
          }
        }

        /* Month Navigation Header Bar */
        .month-nav-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid #E2E8F0;
          flex-wrap: wrap;
        }

        .month-nav-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          color: #0F172A;
          padding: 0.55rem 1rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
        }

        .month-nav-btn:hover {
          background: #FFF7ED;
          border-color: #B45309;
          color: #B45309;
        }

        /* Clickable Month Title & Picker Popover */
        .month-picker-anchor {
          position: relative;
        }

        .month-title-trigger {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          background: #F8FAFC;
          border: 1.5px solid #CBD5E1;
          color: #0F172A;
          padding: 0.6rem 1.25rem;
          border-radius: 14px;
          font-family: var(--font-heading);
          font-size: clamp(1.1rem, 2.2vw, 1.45rem);
          font-weight: 800;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .month-title-trigger:hover,
        .month-title-trigger.is-open {
          background: #FFF7ED;
          border-color: #B45309;
          color: #92400E;
        }

        .month-title-icon {
          color: #B45309;
          flex-shrink: 0;
        }

        .month-title-chevron {
          transition: transform 0.2s ease;
          flex-shrink: 0;
        }

        .month-title-trigger.is-open .month-title-chevron {
          transform: rotate(180deg);
        }

        .month-picker-popover {
          position: absolute;
          top: calc(100% + 10px);
          left: 50%;
          transform: translateX(-50%);
          width: 310px;
          max-width: calc(100vw - 32px);
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          border-radius: 16px;
          box-shadow: 0 20px 44px rgba(15, 23, 42, 0.18);
          padding: 1rem;
          z-index: 60;
        }

        .picker-year-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.85rem;
          padding-bottom: 0.65rem;
          border-bottom: 1px solid #E2E8F0;
        }

        .picker-year-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid #CBD5E1;
          background: #FFFFFF;
          color: #0F172A;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .picker-year-btn:hover {
          background: #FFF7ED;
          border-color: #B45309;
          color: #B45309;
        }

        .picker-year-label {
          font-family: var(--font-heading);
          font-size: 1.05rem;
          font-weight: 800;
          color: #0F172A;
        }

        .picker-months-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.45rem;
        }

        .picker-month-cell {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.3rem;
          padding: 0.55rem 0.4rem;
          border-radius: 10px;
          border: 1px solid #E2E8F0;
          background: #FFFFFF;
          color: #334155;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .picker-month-cell:hover {
          background: #FFF7ED;
          border-color: #B45309;
          color: #92400E;
        }

        .picker-month-cell.has-events {
          border-color: rgba(29, 78, 216, 0.35);
          background: #EFF6FF;
          color: #1D4ED8;
          font-weight: 700;
        }

        .picker-month-cell.is-selected {
          background: #B45309;
          border-color: #B45309;
          color: #FFFFFF;
          font-weight: 800;
        }

        .picker-event-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 9999px;
          background: rgba(15, 23, 42, 0.12);
          font-size: 0.7rem;
          font-weight: 800;
        }

        .picker-month-cell.is-selected .picker-event-count {
          background: rgba(255, 255, 255, 0.25);
          color: #FFFFFF;
        }

        .picker-footer-row {
          margin-top: 0.85rem;
          padding-top: 0.65rem;
          border-top: 1px solid #E2E8F0;
          text-align: center;
        }

        .picker-today-btn {
          width: 100%;
          padding: 0.45rem 0.75rem;
          border-radius: 8px;
          border: 1px solid rgba(180, 83, 9, 0.3);
          background: #FFF7ED;
          color: #92400E;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }

        .picker-today-btn:hover {
          background: #B45309;
          color: #FFFFFF;
        }

        /* Cluster Strip */
        .month-cluster-bar {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          padding: 1.15rem 0 1.4rem 0;
        }

        @media (min-width: 768px) {
          .month-cluster-bar {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
        }

        .month-cluster-heading {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }

        .cluster-month-name {
          font-family: var(--font-heading);
          font-size: 1.1rem;
          font-weight: 800;
          color: #0F172A;
        }

        .cluster-count-pill {
          background: #F1F5F9;
          color: #334155;
          font-size: 0.76rem;
          font-weight: 700;
          padding: 0.22rem 0.7rem;
          border-radius: var(--radius-pill, 9999px);
        }

        .scheduled-months-strip {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.45rem;
        }

        .strip-label {
          font-size: 0.78rem;
          font-weight: 700;
          color: #475569;
          margin-right: 0.2rem;
        }

        .scheduled-month-chip {
          border: 1px solid #CBD5E1;
          background: #FFFFFF;
          color: #1E293B;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 0.3rem 0.72rem;
          border-radius: var(--radius-pill, 9999px);
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .scheduled-month-chip:hover {
          border-color: #B45309;
          color: #B45309;
          background: #FFF7ED;
        }

        .scheduled-month-chip.is-active {
          background: #0F172A;
          border-color: #0F172A;
          color: #FFFFFF;
        }

        /* Empty State */
        .month-empty-state {
          background: #F8FAFC;
          border: 1px dashed #CBD5E1;
          border-radius: 18px;
          padding: 3rem 1.5rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.85rem;
        }

        .empty-state-icon {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #FFF7ED;
          color: #B45309;
          border: 1px solid rgba(180, 83, 9, 0.24);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .empty-state-title {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          font-weight: 800;
          color: #0F172A;
          margin: 0;
        }

        .empty-state-desc {
          font-size: 0.95rem;
          line-height: 1.6;
          color: #475569;
          max-width: 560px;
          margin: 0;
        }

        .empty-state-actions {
          margin-top: 0.5rem;
        }

        .empty-volunteer-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: #B45309;
          color: #FFFFFF;
          padding: 0.72rem 1.5rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        .empty-volunteer-btn:hover {
          background: #92400E;
          color: #FFFFFF;
          transform: translateY(-1px);
        }

        /* Event Cards List */
        .month-events-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .month-event-card {
          display: grid;
          grid-template-columns: 1fr;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 18px;
          overflow: visible;
          box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .month-event-card:hover {
          border-color: rgba(180, 83, 9, 0.4);
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
        }

        @media (min-width: 900px) {
          .month-event-card {
            grid-template-columns: 300px 1fr;
          }
        }

        .month-event-media-col {
          position: relative;
          min-height: 210px;
          background: #0F172A;
          overflow: hidden;
          border-radius: 17px 17px 0 0;
        }

        @media (min-width: 900px) {
          .month-event-media-col {
            min-height: 100%;
            border-radius: 17px 0 0 17px;
          }
        }

        .month-event-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .month-event-date-chip {
          position: absolute;
          top: 14px;
          left: 14px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 12px;
          padding: 0.45rem 0.7rem;
          min-width: 60px;
          text-align: center;
          display: flex;
          flex-direction: column;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
        }

        .chip-month {
          font-size: 0.68rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #B45309;
        }

        .chip-day-num {
          font-family: var(--font-heading);
          font-size: 1.45rem;
          font-weight: 800;
          line-height: 1.1;
          color: #0F172A;
        }

        .chip-weekday {
          font-size: 0.68rem;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
        }

        .month-event-body {
          padding: 1.4rem 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
        }

        @media (min-width: 768px) {
          .month-event-body {
            padding: 1.65rem 2rem;
          }
        }

        .month-event-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }

        .event-category-pill {
          background: #B45309;
          color: #FFFFFF;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          padding: 0.25rem 0.7rem;
          border-radius: var(--radius-pill, 9999px);
        }

        .event-focus-pill {
          background: #EFF6FF;
          color: #1D4ED8;
          border: 1px solid rgba(29, 78, 216, 0.22);
          font-size: 0.72rem;
          font-weight: 700;
          padding: 0.25rem 0.7rem;
          border-radius: var(--radius-pill, 9999px);
        }

        .month-event-title {
          font-family: var(--font-heading);
          font-size: clamp(1.2rem, 2vw, 1.45rem);
          font-weight: 800;
          color: #0F172A;
          line-height: 1.25;
          margin: 0;
        }

        .month-event-description {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #475569;
          margin: 0;
        }

        /* Metadata Grid */
        .event-details-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 0.75rem 1.25rem;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 1rem 1.15rem;
          margin: 0;
        }

        @media (min-width: 640px) {
          .event-details-grid {
            grid-template-columns: 1fr 1fr;
          }
          .event-detail-wide {
            grid-column: 1 / -1;
          }
        }

        .event-detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .detail-label {
          display: inline-flex;
          align-items: center;
          gap: 0.38rem;
          font-size: 0.74rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #475569;
        }

        .detail-label svg {
          color: #B45309;
        }

        .detail-value {
          font-size: 0.9rem;
          color: #0F172A;
          font-weight: 500;
          margin: 0;
          line-height: 1.45;
        }

        .poc-details-inline {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem 1rem;
        }

        .poc-name {
          font-weight: 700;
          color: #0F172A;
        }

        .poc-link {
          display: inline-flex;
          align-items: center;
          gap: 0.32rem;
          color: #1D4ED8;
          font-weight: 600;
          font-size: 0.86rem;
          text-decoration: none;
        }

        .poc-link:hover {
          text-decoration: underline;
          color: #1E40AF;
        }

        /* Action Row */
        .month-event-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.75rem;
          padding-top: 0.25rem;
        }

        .btn-event-register {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #B45309;
          color: #FFFFFF;
          padding: 0.68rem 1.45rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(180, 83, 9, 0.25);
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        .btn-event-register:hover {
          background: #92400E;
          color: #FFFFFF;
          transform: translateY(-1px);
        }

        .add-to-cal-wrapper {
          position: relative;
        }

        .btn-add-calendar {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #FFFFFF;
          color: #0F172A;
          border: 1.5px solid #CBD5E1;
          padding: 0.65rem 1.2rem;
          border-radius: var(--radius-pill, 9999px);
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
        }

        .btn-add-calendar:hover,
        .btn-add-calendar.is-open {
          border-color: #1D4ED8;
          background: #EFF6FF;
          color: #1D4ED8;
        }

        .cal-chevron {
          transition: transform 0.2s ease;
        }

        .btn-add-calendar.is-open .cal-chevron {
          transform: rotate(180deg);
        }

        .add-to-cal-menu {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          min-width: 225px;
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          border-radius: 12px;
          box-shadow: 0 16px 32px rgba(15, 23, 42, 0.16);
          padding: 0.4rem;
          z-index: 50;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .cal-menu-item {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          width: 100%;
          padding: 0.6rem 0.85rem;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #0F172A;
          font-size: 0.85rem;
          font-weight: 600;
          text-align: left;
          text-decoration: none;
          cursor: pointer;
          transition: background-color 0.15s ease, color 0.15s ease;
        }

        .cal-menu-item:hover {
          background: #EFF6FF;
          color: #1D4ED8;
        }

        @media (max-width: 639px) {
          .events-month-section {
            padding: 3.75rem 0;
          }
          .month-nav-bar {
            justify-content: center;
          }
          .month-event-actions {
            flex-direction: column;
            align-items: stretch;
          }
          .btn-event-register,
          .btn-add-calendar {
            width: 100%;
            justify-content: center;
          }
          .add-to-cal-menu {
            left: 0;
            right: 0;
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
