"use client";
// A small pill at the top of the page pointing to our NeurIPS poster. It renders only on the
// client, disappears once the session is over, and stays closed once dismissed.
import { useEffect, useState } from "react";
import "./posterpill.css";

const URL = "https://neurips.cc/virtual/2026/loc/sydney/poster/154627";
const ENDS = Date.parse("2026-12-09T13:00:00+11:00"); // Sydney poster session 3 ends 1 PM AEDT
const KEY = "cs-poster-pill-closed";

export default function PosterPill() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let closed = false;
    try { closed = localStorage.getItem(KEY) === "1"; } catch {}
    setShow(!closed && Date.now() < ENDS);
  }, []);
  if (!show) return null;
  const close = () => {
    setShow(false);
    try { localStorage.setItem(KEY, "1"); } catch {}
  };
  return (
    <div className="pp" role="note">
      <a className="pp-link" href={URL} target="_blank" rel="noopener noreferrer">
        <span className="pp-dot" aria-hidden="true" />
        <span className="pp-long">Come see our poster at <b>NeurIPS 2026</b>: Wed Dec 9, 10 AM to 1 PM AEDT, Hall 1–4, <b>#S306</b></span>
        <span className="pp-short"><b>NeurIPS</b> poster <b>#S306</b>, Wed Dec 9, 10 AM</span>
        <svg className="pp-arrow" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 3l5 5-5 5" /></svg>
      </a>
      <button type="button" className="pp-x" onClick={close} aria-label="Dismiss">
        <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
      </button>
    </div>
  );
}
