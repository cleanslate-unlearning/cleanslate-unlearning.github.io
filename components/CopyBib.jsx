"use client";
// The BibTeX block with a copy button in its top-right corner.
import { useState } from "react";

export default function CopyBib({ text }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement("textarea");
      t.value = text;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <div className="bib-wrap">
      <pre className="bibtex">{text}</pre>
      <button type="button" className="bib-copy" onClick={copy} aria-label={done ? "Copied" : "Copy BibTeX"} title={done ? "Copied" : "Copy"}>
        {done ? (
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></svg>
        )}
      </button>
    </div>
  );
}
