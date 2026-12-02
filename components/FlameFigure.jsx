"use client";
// Figure 1: where extraction lives. One song, six models. Each strip is a model, each mark a
// token (in that model's own tokenizer), positioned by where it sits in the text, so the strips
// share one axis: the same verse sits in the same column for every model.
import { useEffect, useMemo, useRef, useState } from "react";
import TokenLyrics from "./TokenLyrics";
import { STEPS, fmtP, memLevel } from "./lyrics";
import "./flame.css";
import { loadText } from "./data";

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// index of the token whose span covers character c (spans are sorted and contiguous)
function tokenAtChar(spans, c) {
  let lo = 0, hi = spans.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (spans[mid][1] <= c) lo = mid + 1; else hi = mid;
  }
  return lo;
}

// share of the text's characters covered by tokens the model can reproduce
function coverage(t, n) {
  if (!t?.vals.pre || !n) return 0;
  let c = 0;
  t.spans.forEach(([a, b], i) => { if (memLevel(t.vals.pre[i])) c += b - a; });
  return c / n;
}

// maker logos, shown next to each model name
const ICON = { "llama-8b": "meta", "olmo-7b": "ai2", "olmo-32b": "ai2", "qwen3-8b": "qwen", "nemotron-9b": "nvidia", "gemma-12b": "gemma" };

const pct = (v) => (v > 0 && v < 0.01 ? "<1" : Math.round(v * 100));

export default function FlameFigure() {
  const [index, setIndex] = useState(null);
  const [workId, setWorkId] = useState(null);
  const [tok, setTok] = useState(null);
  const [model, setModel] = useState(null);
  const [hover, setHover] = useState(null); // {i, model, x, y}
  const [cursor, setCursor] = useState(null); // character position under the pointer, shared by all strips
  const textRef = useRef(null);
  const fromStrip = useRef(false);

  // when the pointer is on a strip, scroll the lyrics box (only that box) to the marked token
  useEffect(() => {
    const box = textRef.current;
    if (!box || !fromStrip.current) return;
    const el = box.querySelector(".t.cur");
    if (!el) return;
    const top = el.offsetTop; // .flame-text is position: relative, so this is relative to the box
    if (top < box.scrollTop + 30 || top > box.scrollTop + box.clientHeight - 40) box.scrollTop = top - box.clientHeight / 2;
  }, [cursor]);

  useEffect(() => {
    fetch("data/flame_index.json").then((r) => r.json()).then((ix) => {
      setIndex(ix);
      setWorkId(ix.featured[0]);
    });
  }, []);

  useEffect(() => {
    if (!workId || !index) return;
    loadText(`data/tokens/${workId}.json`).then((d) => {
      setTok(d);
      if (textRef.current) textRef.current.scrollTop = 0;
      const w = index.works.find((x) => x.id === workId);
      let best = index.models[0].key, bestN = -1;
      for (const m of index.models) {
        const k = w.models[m.key]?.pre ?? 0;
        if (k > bestN) { bestN = k; best = m.key; }
      }
      setModel((cur) => cur ?? best);
    });
  }, [workId, index]);

  const ranked = useMemo(() => {
    if (!index || !tok) return [];
    const n = tok.text.length;
    return index.models
      .map((m) => ({ m, cov: coverage(tok.models[m.key], n) }))
      .sort((a, b) => b.cov - a.cov);
  }, [index, tok]);

  // keep the previous song on screen until the next one has loaded, so switching does not flash or shift
  if (!index || !tok || !model) return <div className="flame ui loading">Loading…</div>;
  const work = index.works.find((x) => x.id === tok.id);
  const featured = index.featured.map((id) => index.works.find((w) => w.id === id)).filter(Boolean);
  const hv = hover && tok.models[hover.model];
  const sel = tok.models[model];
  const curTok = cursor != null && sel ? tokenAtChar(sel.spans, cursor) : null;
  const top = ranked[0], low = ranked[ranked.length - 1];
  const noun = work.kind === "book" ? "book" : "song";

  return (
    <div className="flame ui">
      <nav className="tabs" aria-label="Pick a song">
        {featured.map((w) => (
          <button key={w.id} aria-pressed={w.id === workId} onClick={() => setWorkId(w.id)}>{w.title}</button>
        ))}
      </nav>

      <div className="flame-head">
        <div className="txt">
          <div className="t">{work.title}</div>
          <div className="by">{[work.creators, work.year].filter(Boolean).join(" · ")}</div>
          {top && low && (
            <p className="flame-say">
              {top.m.name} can reproduce <b>{pct(top.cov)}%</b> of this {noun}; {low.m.name}, <b>{pct(low.cov)}%</b>.
            </p>
          )}
        </div>
        <img className="cover" src={`covers/${work.id}.jpg`} alt="" width="88" height="88" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
      </div>

      <div className="flame-text" ref={textRef} onMouseLeave={() => { setHover(null); setCursor(null); }}>
        <div className="who">
          <b>{ICON[model] && <img className="ico" src={`icons/${ICON[model]}.svg`} alt="" />}{index.models.find((m) => m.key === model).name}</b>’s tokens, boxed one by one · click a model below to switch
        </div>
        <TokenLyrics
          tok={tok}
          model={model}
          stage="pre"
          boxed
          cur={curTok}
          onHover={(h) => { fromStrip.current = false; setHover({ ...h, model }); setCursor(sel.spans[h.i][0]); }}
        />
      </div>

      <div className="flame-rows" onMouseLeave={() => setCursor(null)}>
        {ranked.map(({ m, cov }) => (
          <Row
            key={m.key}
            m={m}
            tok={tok}
            cov={cov}
            cursor={cursor}
            selected={m.key === model}
            onSelect={() => setModel(m.key)}
            onHover={(c, e) => {
              fromStrip.current = true;
              setCursor(c);
              const t = tok.models[m.key];
              setHover(c == null || !t ? null : { i: tokenAtChar(t.spans, c), model: m.key, x: e.clientX, y: e.clientY });
            }}
          />
        ))}
      </div>

      <div className="flame-legend">
        <span className="lg"><span className="sw" style={{ background: "var(--blank)" }} /> not extractable</span>
        <span className="lg">
          10⁻³ {STEPS.map((s, i) => <span key={s} className="sw" style={{ background: `var(--mem-${i + 2})` }} />)} ≈1
          <span className="k">extraction probability p<sub>z</sub></span>
        </span>
      </div>

      {hv && (
        <div className="tooltip" style={{ opacity: 1, left: Math.min(hover.x + 12, window.innerWidth - 270), top: hover.y + 14 }}>
          <b>{index.models.find((x) => x.key === hover.model).name}</b> · token “{tok.text.slice(...hv.spans[hover.i]).trim()}”
          <br /><span className="k">p<sub>z</sub></span> {fmtP(hv.vals.pre?.[hover.i] ?? null)}
        </div>
      )}
    </div>
  );
}

function Row({ m, tok, cov, cursor, selected, onSelect, onHover }) {
  const ref = useRef(null);
  const t = tok.models[m.key];
  const n = tok.text.length;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const w = cv.clientWidth, h = 22, dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(w * dpr);
      cv.height = h * dpr;
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = cssVar("--blank");
      ctx.fillRect(0, 0, w, h);
      if (!t?.vals.pre) return;
      const colors = {};
      t.spans.forEach(([a, b], i) => {
        const lv = memLevel(t.vals.pre[i]);
        if (!lv) return;
        ctx.fillStyle = colors[lv] ??= cssVar(`--mem-${lv}`);
        const x0 = (a / n) * w, x1 = Math.max((b / n) * w, x0 + 1);
        ctx.fillRect(x0, 0, x1 - x0, h);
      });
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [t, n]);

  return (
    <div className={`row${selected ? " sel" : ""}`}>
      <button className="name" title="Box this model's tokens in the lyrics" onClick={onSelect}>
        {ICON[m.key] && <img className="ico" src={`icons/${ICON[m.key]}.svg`} alt="" width="14" height="14" />}
        {m.name}
      </button>
      <div className="strip-wrap">
        <canvas
          ref={ref}
          className="strip"
          onMouseMove={(e) => onHover((e.nativeEvent.offsetX / e.currentTarget.clientWidth) * n, e)}
          onMouseLeave={() => onHover(null)}
          onClick={onSelect}
        />
        {cursor != null && <span className="cursor" style={{ left: `${(cursor / n) * 100}%` }} />}
      </div>
      <div className="count"><b>{pct(cov)}%</b> <span className="k">of the text</span></div>
    </div>
  );
}
