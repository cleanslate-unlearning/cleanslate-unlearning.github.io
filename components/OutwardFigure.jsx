"use client";
// Figure: where one song's text lives in the training data. Every dot is one of the 147
// mid-training documents that share at least five consecutive words with Never Gonna Give You Up.
// x: the line of the song the shared words come from (lines in order of first appearance, so a
// repeated chorus counts once). y: the document's source. Filled dots copy a whole line or more;
// hollow ones share only a short, common phrase. Pages we photographed sit in a gallery below,
// each tied to its dot.
import { useEffect, useMemo, useRef, useState } from "react";
import "./outward.css";

// sections of the song, as ranges of line index (lines in order of first appearance)
const SECTIONS = [
  { name: "Verse 1", short: "Verse", a: 0, b: 3 },
  { name: "Pre-chorus", short: "Pre", a: 4, b: 5 },
  { name: "Chorus", short: "Chorus", a: 6, b: 11 },
  { name: "Verse 2", short: "Verse", a: 12, b: 15 },
  { name: "Pre-chorus", short: "Pre", a: 16, b: 17 },
];
const NLINES = 18;

// one small icon per source, drawn in a 24 x 24 box (line icons; Reddit's mark from Simple Icons)
const ICONS = {
  Code: <><path d="M16 18l6-6-6-6" /><path d="M8 6l-6 6 6 6" /></>,
  Reddit: <path className="fill" d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.640-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z" />,
  "Entertainment": <><path d="M6 11h4M8 9v4" /><path d="M15 12h.01M18 10h.01" /><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4A2 2 0 0 1 9.8 16h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.3a4 4 0 0 0-4-3.7Z" /></>,
  "Literature & fiction": <><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2Z" /><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7Z" /></>,
  "Other web": <><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10Z" /></>,
  "Synthetic Q&A": <><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></>,
  "Instruction data": <><path d="M3 7l2 2 4-4M3 17l2 2 4-4" /><path d="M13 6h8M13 12h8M13 18h8" /></>,
};
// tile colours from the page palette (Reddit keeps its own orange)
const TINT = {
  Code: ["var(--cor-1)", "var(--cor-6)"],
  "Synthetic Q&A": ["var(--cor-1)", "var(--cor-5)"],
  Reddit: ["#ffece4", "#ff4500"],
  Entertainment: ["var(--gone-1)", "var(--gone-6)"],
  "Literature & fiction": ["var(--gone-1)", "var(--gone-5)"],
  "Other web": ["var(--paper-2)", "var(--ink-2)"],
  "Instruction data": ["var(--paper-2)", "var(--ink-2)"],
};
// an icon on a small tinted tile; (x, y) is the tile's top-left corner
function Icon({ g, x, y, tile = 24 }) {
  const [bg, fg] = TINT[g] ?? ["var(--paper-2)", "var(--ink-2)"];
  const s = Math.round(tile * 0.6), o = (tile - s) / 2;
  return (
    <g aria-hidden="true">
      <rect x={x} y={y} width={tile} height={tile} rx={6} fill={bg} />
      <svg x={x + o} y={y + o} width={s} height={s} viewBox="0 0 24 24" className="ow-ico" style={{ color: fg }}>{ICONS[g]}</svg>
    </g>
  );
}

const href = (p) => (p.arch ? `https://web.archive.org/web/${p.arch.replaceAll("-", "")}/${p.url}` : p.url);

function rnd(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

export default function OutwardFigure() {
  const [pts, setPts] = useState(null);
  const [tip, setTip] = useState(null); // {p, x, y} on hover, {p, sheet: true} on touch
  const [hl, setHl] = useState(null); // ix of the document whose dot and page card are linked
  const [touch, setTouch] = useState(false);
  const [W, setW] = useState(680);
  const box = useRef(null);

  useEffect(() => { fetch("data/scatter.json?v=2") /* bump v when the data changes, so browsers never pair new code with a cached old file */.then((r) => r.json()).then(setPts); }, []);
  useEffect(() => { setTouch(window.matchMedia("(hover: none)").matches); }, []);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [pts]);

  const narrow = W < 560;
  const dot = narrow ? 8 : 9; // dot diameter
  const L = narrow ? 2 : 178; // left margin: labels sit here on desktop, on a header strip inside each band on phones
  const R = 4;
  const cw = (W - L - R) / NLINES; // width of one song line
  const xOf = (at) => L + (at + 0.5) * cw;

  // each source is a band; inside it, documents pack around their song line and any that
  // collide are pushed apart, so clusters stay round and dots never overlap
  const layout = useMemo(() => {
    if (!pts) return null;
    const byG = {};
    for (const p of pts) (byG[p.g] ??= []).push(p);
    const groups = Object.entries(byG).sort((a, b) => b[1].length - a[1].length);
    const step = dot * 0.68;
    const minD = dot + 1.2;
    const labelH = narrow ? 26 : 0;
    let y0 = 0;
    const bands = [], dots = [];
    for (const [g, list] of groups) {
      const cells = {};
      for (const p of list) (cells[p.at] ??= []).push(p);
      const biggest = Math.max(...Object.values(cells).map((c) => c.length));
      const h = labelH + Math.max(34, Math.ceil(2 * step * Math.sqrt(biggest) + dot + 12));
      const cy = y0 + labelH + (h - labelH) / 2;
      const mine = [];
      for (const [at, c] of Object.entries(cells)) {
        c.sort((a, b) => (b.real ? 1 : 0) - (a.real ? 1 : 0) || b.w - a.w).forEach((p, i) => {
          const r = step * Math.sqrt(i + (i ? 0.5 : 0));
          const t = i * 2.39996 + rnd(String(p.ix)) * 0.4;
          mine.push({ p, tx: xOf(+at), x: xOf(+at) + r * Math.cos(t), y: cy + r * Math.sin(t) });
        });
      }
      const top = y0 + labelH + dot / 2 + 3, bot = y0 + h - dot / 2 - 3;
      for (let it = 0; it < 80; it++) {
        for (let i = 0; i < mine.length; i++)
          for (let j = i + 1; j < mine.length; j++) {
            const a = mine[i], b = mine[j];
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
            if (d < minD) {
              const m = (minD - d) / 2, ux = dx / d, uy = dy / d;
              a.x -= ux * m; a.y -= uy * m; b.x += ux * m; b.y += uy * m;
            }
          }
        for (const q of mine) {
          q.x += (q.tx - q.x) * 0.02; // a gentle pull back to its song line
          q.y = Math.min(bot, Math.max(top, q.y));
          q.x = Math.min(W - R - dot / 2, Math.max(L + dot / 2, q.x));
        }
      }
      bands.push({ g, n: list.length, whole: list.filter((p) => p.real).length, y0, h });
      dots.push(...mine);
      y0 += h;
    }
    return { bands, dots, H: y0 };
  }, [pts, W, narrow, dot, L, cw]);

  const AX = 52; // room under the plot for the song axis
  const ready = pts && layout;
  const shots = ready ? layout.dots.filter((d) => d.p.shot).sort((a, b) => a.y - b.y || a.x - b.x).map((d) => d.p) : [];

  const show = (p, e) => {
    setHl(p.ix);
    if (touch) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ p, x: r.left + r.width / 2, y: r.bottom });
  };
  // leaving a dot clears only the hover tooltip; on a phone the tap that opens the sheet is
  // followed by mouseleave/blur, which must not close it again
  const hide = () => { setTip((t) => (t?.sheet ? t : null)); setHl((h) => (tip?.sheet ? h : null)); };

  return (
    <div className="ow ui">
      <div className="ow-head">
        <img src="covers/b9bb555ab4913dfeaafb409555e8f543f5180fc6.jpg" alt="" width="44" height="44" />
        <div>
          <div className="t">Never Gonna Give You Up</div>
          <div className="a">Rick Astley, 1987</div>
        </div>
      </div>

      <div className="ow-plot" ref={box}>
        {!ready ? (
          <div className="loading">Loading…</div>
        ) : (
          <svg width={W} height={layout.H + AX} role="img" aria-label="Documents sharing text with the song, by source and by the line of the song they share">
            <defs>
              <pattern id="ow-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="6" cy="6" r="0.9" fill="var(--blank-hover)" />
              </pattern>
            </defs>
            {SECTIONS.filter((s) => s.name === "Chorus").map((s) => (
              <rect key="ch" x={L + s.a * cw} y={0} width={(s.b - s.a + 1) * cw} height={layout.H} fill="var(--cor-1)" />
            ))}
            <rect x={L} y={0} width={W - L - R} height={layout.H} fill="url(#ow-grid)" />

            {layout.bands.map((b, i) => (
              <g key={b.g}>
                {i > 0 && <line x1={L} x2={W - R} y1={b.y0} y2={b.y0} stroke="var(--rule)" />}
                {narrow ? (
                  <>
                    {/* a plain header strip, so the label sits on clean paper rather than the dot grid */}
                    <rect x={L} y={b.y0 + (i > 0 ? 0.5 : 0)} width={W - L - R} height={24} fill="var(--paper)" />
                    <Icon g={b.g} x={L + 3} y={b.y0 + 2} tile={20} />
                    <text x={L + 29} y={b.y0 + 16} className="ow-band">
                      {b.g} <tspan className="n">{b.n}</tspan>
                    </text>
                  </>
                ) : (
                  <>
                    <Icon g={b.g} x={0} y={b.y0 + b.h / 2 - 15} tile={28} />
                    <text x={38} y={b.y0 + b.h / 2 - 2} className="ow-band">{b.g}</text>
                    <text x={38} y={b.y0 + b.h / 2 + 13} className="ow-band n">{b.n} documents</text>
                  </>
                )}
              </g>
            ))}
            {!narrow && <line x1={L} x2={L} y1={0} y2={layout.H} className="ow-ax" />}

            <line x1={L} x2={W - R} y1={layout.H} y2={layout.H} className="ow-ax" />
            {Array.from({ length: NLINES }, (_, i) => (
              <line key={i} x1={xOf(i)} x2={xOf(i)} y1={layout.H} y2={layout.H + 4} className="ow-ax thin" />
            ))}
            {SECTIONS.map((s, i) => {
              const x0 = L + s.a * cw + 2, x1 = L + (s.b + 1) * cw - 2;
              return (
                <g key={i}>
                  <path d={`M${x0} ${layout.H + 12} v4 H${x1} v-4`} className="ow-ax thin" fill="none" />
                  <text x={(x0 + x1) / 2} y={layout.H + 31} textAnchor="middle" className={`ow-sec${s.name === "Chorus" ? " ch" : ""}`}>
                    {narrow ? s.short : s.name}
                  </text>
                </g>
              );
            })}
            <text x={L + (W - L - R) / 2} y={layout.H + AX - 3} textAnchor="middle" className="ow-axt">line of the song the shared words come from</text>

            {layout.dots.map(({ p, x, y }) => (
              <circle
                key={p.ix}
                cx={x}
                cy={y}
                r={dot / 2}
                tabIndex={0}
                role="button"
                aria-label={`${p.host ?? p.g}: “${p.line}”`}
                className={`ow-dot${p.real ? " real" : ""}${p.shot ? " shot" : ""}${p.url ? "" : " nolink"}${hl === p.ix ? " on" : ""}`}
                onMouseEnter={(e) => show(p, e)}
                onMouseLeave={hide}
                onFocus={(e) => show(p, e)}
                onBlur={hide}
                onClick={() => (touch ? setTip({ p, sheet: true }) : p.url && window.open(href(p), "_blank", "noopener"))}
              />
            ))}
          </svg>
        )}
      </div>

      <div className="ow-legend">
        <span><i className="sw real" /> copies a whole line or more</span>
        <span><i className="sw" /> shares only a short, common phrase</span>
        <span><i className="sw shot" /> page shown below</span>
      </div>

      <div className="ow-gallery">
        {shots.map((p) => (
          <a
            key={p.ix}
            className={`ow-card${hl === p.ix ? " on" : ""}`}
            href={href(p)}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => setHl(p.ix)}
            onMouseLeave={() => setHl(null)}
          >
            <span className="bar"><i /><i /><i /><b>{p.host}</b></span>
            <img src={p.shot} alt={`${p.host}: “${p.line}”`} loading="lazy" />
            <span className="cap">
              <span className="g">{p.g}{p.arch ? ", archived" : ""}</span>
              <span className="q">“{p.line.split("\n")[0]}”</span>
            </span>
          </a>
        ))}
      </div>

      {tip && !tip.sheet && (
        <div className="ow-tip" style={{ left: Math.min(Math.max(tip.x, 130), window.innerWidth - 130), top: tip.y + 8 }}>
          <div className="h">{tip.p.host ?? tip.p.g}{tip.p.host && <span> in {tip.p.g}</span>}</div>
          <div className="q">“{tip.p.line}”</div>
          <div className="k">
            {tip.p.real ? "Copies a whole line." : "Shares only a short phrase."}
            {tip.p.url ? (tip.p.arch ? " Click to open the archived page." : " Click to open (the page may have changed since it was crawled).") : ""}
          </div>
        </div>
      )}

      {tip?.sheet && (
        <div className="ow-sheet" role="dialog" aria-label="Document details">
          <button className="x" onClick={() => { setTip(null); setHl(null); }} aria-label="Close">✕</button>
          <div className="h">{tip.p.host ?? tip.p.g}{tip.p.host && <span> in {tip.p.g}</span>}</div>
          {tip.p.shot && <img className="shot" src={tip.p.shot} alt={`${tip.p.host}: “${tip.p.line}”`} />}
          <div className="q">“{tip.p.line}”</div>
          <div className="k">{tip.p.real ? "Copies a whole line." : "Shares only a short phrase."}</div>
          {tip.p.url && (
            <a className="open" href={href(tip.p)} target="_blank" rel="noreferrer">
              {tip.p.arch ? "Open archived page ↗" : "Open source URL ↗ (may have changed)"}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
