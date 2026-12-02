"use client";
// Figure: where one song's text lives in the training data, as a cluster map. Every dot is one of
// the 147 mid-training documents that share at least five consecutive words with Never Gonna Give
// You Up, grouped by source. Filled dots copy a whole line or more; hollow ones share only a short,
// common phrase. Pages we photographed are pinned beside their cloud, tied to their dot.
// Desktop: one framed map, laid out on a 680 x 600 canvas so nothing overlaps.
// Phones: one small cloud per source in a two-column grid, pages in a gallery underneath.
import { useEffect, useMemo, useRef, useState } from "react";
import "./outward.css";

const DW = 680, DH = 600;
// cloud centres and page slots, in canvas pixels
const CENTRES = {
  Code: [180, 120],
  Reddit: [330, 100],
  "Entertainment & games": [560, 200],
  "Literature & fiction": [478, 430],
  "Other web": [180, 470],
  "Synthetic Q&A": [340, 480],
  "Instruction data": [80, 300],
};
const LABEL = { Reddit: "above", "Entertainment & games": "left" }; // default: below the cloud
const SLOTS = {
  "github.com": [62, 52],
  "reddit.com": [474, 55],
  "upjoke.com": [620, 52],
  "cbr.com": [620, 345],
  "animenewsnetwork.com": [620, 462],
  "bluebirdbanter.com": [62, 425],
};
const HUB = [340, 300];

const href = (p) => (p.arch ? `https://web.archive.org/web/${p.arch.replaceAll("-", "")}/${p.url}` : p.url);
const order = (a, b) => (b.real ? 1 : 0) - (a.real ? 1 : 0) || (b.shot ? 1 : 0) - (a.shot ? 1 : 0) || b.w - a.w;

function rnd(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

// a sunflower spiral, in pixels: dense, round, whole-line copies in the middle
function spiral(list, step) {
  return [...list].sort(order).map((p, i) => {
    const r = step * Math.sqrt(i + 0.5);
    const t = i * 2.39996 + (rnd(String(p.ix)) - 0.5) * 0.3;
    return { p, dx: r * Math.cos(t), dy: r * Math.sin(t) };
  });
}

export default function OutwardFigure() {
  const [pts, setPts] = useState(null);
  const [tip, setTip] = useState(null); // {p, x, y} on hover, {p, sheet: true} on touch
  const [hl, setHl] = useState(null);
  const [touch, setTouch] = useState(false);
  const [W, setW] = useState(DW);
  const box = useRef(null);

  useEffect(() => { fetch("data/scatter.json").then((r) => r.json()).then(setPts); }, []);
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
  const k = W / DW; // canvas scale (desktop)
  const H = Math.round(DH * k);

  const groups = useMemo(() => {
    if (!pts) return [];
    const byG = {};
    for (const p of pts) (byG[p.g] ??= []).push(p);
    return Object.entries(byG)
      .map(([g, list]) => ({ g, list, n: list.length, whole: list.filter((p) => p.real).length }))
      .sort((a, b) => b.n - a.n);
  }, [pts]);

  // desktop: every dot's position on the map, and each cloud's extent for its label
  const map = useMemo(() => {
    if (narrow || !groups.length) return null;
    const dots = [], ext = {};
    for (const { g, list } of groups) {
      const [cx, cy] = CENTRES[g];
      for (const d of spiral(list, 9)) {
        const x = cx * k + d.dx, y = cy * k + d.dy;
        dots.push({ p: d.p, x, y });
        const e = (ext[g] ??= { l: x, r: x, t: y, b: y });
        e.l = Math.min(e.l, x); e.r = Math.max(e.r, x); e.t = Math.min(e.t, y); e.b = Math.max(e.b, y);
      }
    }
    return { dots, ext };
  }, [groups, narrow, k]);

  if (!pts) return <div className="ow ui" ref={box}>Loading…</div>;
  const shots = pts.filter((p) => p.shot);

  const show = (p, e) => {
    setHl(p.ix);
    if (touch) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ p, x: r.left + r.width / 2, y: r.bottom });
  };
  // leaving a dot clears only the hover tooltip; on a phone the tap that opens the sheet is
  // followed by mouseleave/blur, which must not close it again
  const hide = () => { setTip((t) => (t?.sheet ? t : null)); setHl((h) => (tip?.sheet ? h : null)); };
  const dotProps = (p) => ({
    tabIndex: 0,
    role: "button",
    "aria-label": `${p.host ?? p.g}: “${p.line}”`,
    className: `ow-dot${p.real ? " real" : ""}${p.shot ? " shot" : ""}${p.url ? "" : " nolink"}${hl === p.ix ? " on" : ""}`,
    onMouseEnter: (e) => show(p, e),
    onMouseLeave: hide,
    onFocus: (e) => show(p, e),
    onBlur: hide,
    onClick: () => (touch ? setTip({ p, sheet: true }) : p.url && window.open(href(p), "_blank", "noopener")),
  });

  return (
    <div className="ow ui" ref={box}>
      {narrow ? (
        <>
          <div className="ow-head">
            <img src="covers/b9bb555ab4913dfeaafb409555e8f543f5180fc6.jpg" alt="" width="40" height="40" />
            <div>
              <div className="t">Never Gonna Give You Up</div>
              <div className="a">Rick Astley, 1987</div>
            </div>
          </div>
          <div className="ow-grid">
            {groups.map(({ g, list, n, whole }) => {
              const step = 8.5, dot = 11;
              const ds = spiral(list, step);
              const R = Math.max(...ds.map((d) => Math.hypot(d.dx, d.dy))) + dot / 2 + 2;
              const S = Math.ceil(2 * R);
              return (
                <div key={g} className="ow-cell">
                  <svg width={S} height={S} viewBox={`${-S / 2} ${-S / 2} ${S} ${S}`}>
                    {ds.map(({ p, dx, dy }) => <circle key={p.ix} cx={dx} cy={dy} r={dot / 2} {...dotProps(p)} />)}
                  </svg>
                  <div className="ow-label">
                    {g}
                    <span>{n} documents{whole ? `, ${whole} whole` : ""}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="ow-map" style={{ height: H }}>
          <svg width={W} height={H} className="ow-svg">
            <defs>
              <pattern id="ow-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="6" cy="6" r="0.9" fill="var(--blank-hover)" />
              </pattern>
            </defs>
            <rect x="0" y="0" width={W} height={H} fill="url(#ow-grid)" />
            <path d={`M0.75 0 V${H - 0.75} H${W}`} className="ow-ax" fill="none" />
            {shots.map((p) => {
              const d = map.dots.find((q) => q.p.ix === p.ix);
              const s = SLOTS[p.host];
              return d && s ? <line key={p.ix} x1={s[0] * k} y1={s[1] * k} x2={d.x} y2={d.y} className="ow-lead" /> : null;
            })}
            {map.dots.map(({ p, x, y }) => <circle key={p.ix} cx={x} cy={y} r={4.5} {...dotProps(p)} />)}
          </svg>

          {groups.map(({ g, n, whole }) => {
            const e = map.ext[g], [cx, cy] = CENTRES[g], side = LABEL[g] ?? "below";
            const style =
              side === "left" ? { left: e.l - 12, top: cy * k, transform: "translate(-100%, -50%)", textAlign: "right" }
              : side === "above" ? { left: cx * k, top: e.t - 10, transform: "translate(-50%, -100%)" }
              : { left: cx * k, top: e.b + 10, transform: "translateX(-50%)" };
            return (
              <div key={g} className="ow-label" style={style}>
                {g}
                <span>{n} documents{whole ? `, ${whole} whole` : ""}</span>
              </div>
            );
          })}

          <div className="ow-hub" style={{ left: HUB[0] * k, top: HUB[1] * k }}>
            <img src="covers/b9bb555ab4913dfeaafb409555e8f543f5180fc6.jpg" alt="" width="34" height="34" />
            <div>
              <div className="t">Never Gonna Give You Up</div>
              <div className="a">Rick Astley, 1987</div>
            </div>
          </div>

          {shots.map((p) => {
            const s = SLOTS[p.host];
            if (!s) return null;
            const rot = (rnd(String(p.ix) + "r") - 0.5) * 5;
            return (
              <a
                key={p.ix}
                className={`ow-thumb${hl === p.ix ? " on" : ""}`}
                href={href(p)}
                target="_blank"
                rel="noreferrer"
                style={{ left: s[0] * k, top: s[1] * k, "--r": `${rot}deg` }}
                onMouseEnter={() => setHl(p.ix)}
                onMouseLeave={() => setHl(null)}
              >
                <span className="bar"><i /><i /><i /><b>{p.host}</b></span>
                <img src={p.shot} alt={`${p.host}: “${p.line}”`} loading="lazy" />
              </a>
            );
          })}
        </div>
      )}

      <div className="ow-legend">
        <span><i className="sw real" /> copies a whole line or more</span>
        <span><i className="sw" /> shares only a short, common phrase</span>
        <span><i className="sw shot" /> {narrow ? "page shown below" : "page shown on the map"}</span>
      </div>

      {narrow && (
        <div className="ow-gallery">
          {shots.map((p) => (
            <a key={p.ix} className={`ow-card${hl === p.ix ? " on" : ""}`} href={href(p)} target="_blank" rel="noreferrer">
              <span className="bar"><i /><i /><i /><b>{p.host}</b></span>
              <img src={p.shot} alt={`${p.host}: “${p.line}”`} loading="lazy" />
              <span className="cap">
                <span className="g">{p.g}{p.arch ? ", archived" : ""}</span>
                <span className="q">“{p.line.split("\n")[0]}”</span>
              </span>
            </a>
          ))}
        </div>
      )}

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
