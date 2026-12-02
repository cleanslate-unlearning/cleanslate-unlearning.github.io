"use client";
// A boxed note above the title pointing to our NeurIPS poster, drawn like the page's token boxes.
// It is in the static HTML (no layout shift); the client hides it once dismissed or once the session is over.
import { useEffect, useState } from "react";
import "./posterpill.css";

const POSTER = "https://neurips.cc/virtual/2026/loc/sydney/poster/154627";
const ENDS = Date.parse("2026-12-09T13:00:00+11:00"); // Sydney poster session 3 ends 1 PM AEDT
const KEY = "cs-poster-pill-closed";

// the session in UTC: 10 AM to 1 PM AEDT on Dec 9 is 23:00 Dec 8 to 02:00 Dec 9
const EV = {
  title: "NeurIPS poster #S306: What to Forget in Unlearning?",
  start: "20261208T230000Z", end: "20261209T020000Z",
  where: "Hall 1-4, International Convention Centre Sydney",
  about: `Poster session 3, poster #S306. ${POSTER}`,
};
const GCAL = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(EV.title)}&dates=${EV.start}/${EV.end}&location=${encodeURIComponent(EV.where)}&details=${encodeURIComponent(EV.about)}`;
function ics() {
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CleanSlate//Poster//EN", "BEGIN:VEVENT",
    "UID:cleanslate-neurips2026-s306@cleanslate-unlearning.github.io", `DTSTAMP:${EV.start}`,
    `DTSTART:${EV.start}`, `DTEND:${EV.end}`, `SUMMARY:${EV.title}`,
    `LOCATION:${EV.where.replace(/,/g, "\\,")}`, `DESCRIPTION:${EV.about}`, `URL:${POSTER}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = window.URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  a.download = "cleanslate-neurips-poster.ics";
  a.click();
  setTimeout(() => window.URL.revokeObjectURL(a.href), 1000);
}

export default function PosterPill() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    let closed = false;
    try { closed = localStorage.getItem(KEY) === "1"; } catch {}
    if (closed || Date.now() >= ENDS) setShow(false);
  }, []);
  if (!show) return null;
  const close = () => {
    setShow(false);
    try { localStorage.setItem(KEY, "1"); } catch {}
  };
  return (
    <div className="pp" role="note">
      <img className="pp-logo" src="neurips.svg" alt="NeurIPS" width="52" height="52" />
      <div className="pp-txt">
        <span className="pp-hi">Hi! We’re presenting this at NeurIPS 2026 in Sydney.</span>
        <span className="pp-when">
          Come say hello at <a href={POSTER} target="_blank" rel="noopener noreferrer">poster #S306</a>, <span className="nw">Wed Dec 9,</span> <span className="nw">10 AM to 1 PM,</span> <span className="nw">Hall 1–4.</span>
        </span>
        <span className="pp-cal">
          <span className="pp-k">Add to calendar</span>
          <a className="pp-btn" href={GCAL} target="_blank" rel="noopener noreferrer"><GoogleIcon />Google</a>
          <button type="button" className="pp-btn" onClick={ics}><AppleIcon />Apple</button>
          <button type="button" className="pp-btn" onClick={ics}><OutlookIcon />Outlook</button>
        </span>
      </div>
      <button type="button" className="pp-x" onClick={close} aria-label="Dismiss">×</button>
    </div>
  );
}

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="14" height="14" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
    <path fill="currentColor" d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.21 3.09 3.79 3.04 1.52-.07 2.09-.99 3.94-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.16-1.69 1.64-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.16-3.68 1.09-4.61 1.09zm3.38-3.07c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.66.81-3.53 1.82-.78.9-1.45 2.34-1.27 3.71 1.34.1 2.71-.69 3.56-1.7z" />
  </svg>
);

// Microsoft Outlook icon (2025), public domain, via Wikimedia Commons
const OutlookIcon = () => <img src="outlook.svg" alt="" width="14" height="14" />;
