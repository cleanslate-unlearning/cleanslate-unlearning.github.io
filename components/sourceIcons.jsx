"use client";
// Source icons shared by the figures: line icons drawn in a 24 x 24 box (Reddit's mark from
// Simple Icons), each with a tile colour from the page palette.
// one small icon per source, drawn in a 24 x 24 box (line icons; Reddit's mark from Simple Icons)
export const ICONS = {
  Code: <><path d="M16 18l6-6-6-6" /><path d="M8 6l-6 6 6 6" /></>,
  Reddit: <path className="fill" d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.640-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z" />,
  "Entertainment": <><path d="M6 11h4M8 9v4" /><path d="M15 12h.01M18 10h.01" /><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4A2 2 0 0 1 9.8 16h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.3a4 4 0 0 0-4-3.7Z" /></>,
  "Literature & fiction": <><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2Z" /><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7Z" /></>,
  "Other web": <><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10Z" /></>,
  "Synthetic Q&A": <><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></>,
  "Instruction data": <><path d="M3 7l2 2 4-4M3 17l2 2 4-4" /><path d="M13 6h8M13 12h8M13 18h8" /></>,
};
// tile colours from the page palette (Reddit keeps its own orange)
export const TINT = {
  Code: ["var(--cor-1)", "var(--cor-6)"],
  "Synthetic Q&A": ["var(--cor-1)", "var(--cor-5)"],
  Reddit: ["#ffece4", "#ff4500"],
  Entertainment: ["var(--gone-1)", "var(--gone-6)"],
  "Literature & fiction": ["var(--gone-1)", "var(--gone-5)"],
  "Other web": ["var(--paper-2)", "var(--ink-2)"],
  "Instruction data": ["var(--paper-2)", "var(--ink-2)"],
};
// a standalone tile, for use in HTML
export function SourceTile({ g, size = 22 }) {
  const [bg, fg] = TINT[g] ?? ["var(--paper-2)", "var(--ink-2)"];
  return (
    <svg className="src-tile" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill={bg} />
      <svg x="5" y="5" width="14" height="14" viewBox="0 0 24 24" className="ow-ico" style={{ color: fg }}>{ICONS[g]}</svg>
    </svg>
  );
}
