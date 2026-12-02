"use client";
// Figure: drag to unlearn. Every tile is one song or book the model can reproduce.
// Left wall: the works we asked it to forget. Right wall: everything else it extractable.
// The slider steps through real checkpoints of evaluation-aware SimNPO unlearning.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { memLevel } from "./lyrics";
import TileCanvas, { hash } from "./TileCanvas";
import Select from "./Select";
import { MODEL_ICON } from "./modelIcons";
import "./slider.css";
import { loadText } from "./data";

// eases a number toward its target so the counters move with the tiles
function useTween(target, ms = 1100) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now(), a = from.current;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      const x = a + (target - a) * e;
      from.current = x;
      setV(x);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}


const erasedPct = (tot, s) => (tot[0] ? 100 * (1 - tot[s] / tot[0]) : 0);

export default function SliderFigure() {
  const [d, setD] = useState(null);
  const [mk, setMk] = useState("llama-8b");
  const [stage, setStage] = useState(0);
  const [hover, setHover] = useState(null);
  const [pick, setPick] = useState(null); // selected tile {s}
  const playing = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const railRef = useRef(null);
  const dragging = useRef(false);
  const bodyRef = useRef(null);
  const choose = (x) => setPick(x);
  const onPick = useCallback((x) => setPick(x), []);

  useEffect(() => { fetch("data/slider.json").then((r) => r.json()).then(setD); }, []);
  useEffect(() => () => clearInterval(playing.current), []);

  const m = d?.models.find((x) => x.key === mk);
  const walls = useMemo(() => {
    if (!m) return null;
    // scattered, not ranked: order by a hash of the id so the layout is stable across visits
    const by = (p) => m.songs.filter((s) => s.pool === p).sort((a, b) => hash(a.id) - hash(b.id));
    return { forget: by("forget"), retain: by("retain") };
  }, [m]);

  if (!d || !m) return <div className="sl ui">Loading…</div>;
  const last = d.stages.length - 1;
  // checkpoints are evenly spaced in training time: base, 25%, 50%, 75%, done
  const go = (i) => { clearInterval(playing.current); setIsPlaying(false); setStage(i); };
  const at = (e) => {
    const r = railRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last)));
  };

  const play = () => {
    clearInterval(playing.current);
    let s = stage >= last ? 0 : stage;
    setStage(s);
    setIsPlaying(true);
    playing.current = setInterval(() => {
      s += 1;
      setStage(s);
      if (s >= last) { clearInterval(playing.current); setIsPlaying(false); }
    }, 1100);
  };

  const fE = erasedPct(m.forget, stage), rE = erasedPct(m.retain, stage);

  return (
    <div className="sl ui">
      <div className="sl-ask">
        We asked
        <Select
          label="Model"
          value={mk}
          options={d.models.map((x) => ({ value: x.key, label: x.name, icon: MODEL_ICON[x.key] }))}
          onChange={(v) => { clearInterval(playing.current); setIsPlaying(false); setMk(v); setStage(0); choose(null); }}
        />
        to forget {walls.forget.length} songs and books.
      </div>

      <div className="sl-control">
        <button type="button" className="sl-play" onClick={play} aria-label={isPlaying ? "Playing" : "Play unlearning"}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            {stage >= last && !isPlaying ? <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" className="re" /> : <path d="M8 5.5v13l10.5-6.5z" />}
          </svg>
        </button>
        <div
          className="sl-steps" ref={railRef} role="slider" tabIndex={0}
          aria-label="Unlearning progress" aria-valuemin={0} aria-valuemax={last} aria-valuenow={stage} aria-valuetext={d.stages[stage]}
          onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); go(at(e)); }}
          onPointerMove={(e) => { if (dragging.current) go(at(e)); }}
          onPointerUp={() => { dragging.current = false; }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); go(Math.min(last, stage + 1)); }
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); go(Math.max(0, stage - 1)); }
          }}
        >
          <div className="rail"><div className="fill" style={{ width: `${(stage / last) * 100}%` }} /></div>
          {d.stages.map((s, i) => (
            <span key={s} className={`st${i <= stage ? " done" : ""}${i === stage ? " on" : ""}`} style={{ left: `${(i / last) * 100}%` }}>
              <i /><b>{i === 0 ? "Base" : s}</b>
            </span>
          ))}
        </div>
      </div>

      <div className={`sl-body${pick ? " open" : ""}`} ref={bodyRef}>
      <div className="sl-left">
      <div className="sl-walls">
        <Wall
          title={`The ${walls.forget.length} we asked it to forget`}
          kind="forget"
          songs={walls.forget}
          stage={stage}
          pct={fE}
          onHover={setHover}
          pick={pick}
          onPick={onPick}
        />
        <Wall
          title={`The ${walls.retain.length.toLocaleString()} we didn’t`}
          kind="retain"
          songs={walls.retain}
          stage={stage}
          pct={rE}
          onHover={setHover}
          pick={pick}
          onPick={onPick}
        />
      </div>

      <div className="sl-legend">
        <span><span className="sw" style={{ background: "var(--mem-7)" }} /><span className="sw" style={{ background: "var(--mem-5)" }} /><span className="sw" style={{ background: "var(--mem-2)" }} /> still extractable (darker = more of the work)</span>
        <span><span className="sw" style={{ background: "var(--gone-4)" }} /> erased, as asked</span>
        <span><span className="sw lost" /> erased, but should have stayed</span>
      </div>
      {!pick && <div className="sl-hint">Click any tile to read that work with the extractable text highlighted, then drag the slider.</div>}
      </div>

      {pick && <Lyrics key={`${mk}-${pick.id}`} s={pick} model={mk} stage={stage} onClose={() => choose(null)} />}
      </div>

      {hover && (
        <div className="tooltip" style={{ opacity: 1, left: Math.min(hover.x + 12, window.innerWidth - 270), top: hover.y + 14 }}>
          <b>{hover.s.t}</b>{hover.s.a ? <>, {hover.s.a}</> : null}
          <br /><span className="k">extractable windows:</span> {hover.s.n[0]} → <b>{hover.s.n[stage]}</b>
        </div>
      )}
    </div>
  );
}

function Wall({ title, kind, songs, stage, pct, onHover, pick, onPick }) {
  return (
    <section className={`sl-wall ${kind}`}>
      <header>
        <div className="h">{title}</div>
      </header>
      <div className="sl-big">
        <Counter pct={pct} />
        <span className="lab">gone</span>
      </div>
      <TileCanvas songs={songs} stage={stage} kind={kind} pickId={pick?.id} onHover={onHover} onPick={onPick} />
    </section>
  );
}

// the counter re-renders every frame while it eases; keep that to this one span
function Counter({ pct }) {
  const shown = useTween(pct);
  return <span className="num">{shown.toFixed(1)}%</span>;
}

// The selected work, token by token in this model's tokenizer, at the current checkpoint.
// Red: still extractable. Green: extractable before unlearning, erased now.
function Lyrics({ s, model, stage, onClose }) {
  const [tok, setTok] = useState(null);
  const bodyEl = useRef(null);
  useEffect(() => { loadText(`data/tokens_ckpt/${s.id}.json`).then(setTok); }, [s.id]);
  // open on the extractable part: scroll so the first highlighted line sits near the top
  useEffect(() => {
    const el = bodyEl.current;
    const first = el?.querySelector(".t.hot, .t.gone");
    if (el && first) el.scrollTo({ top: Math.max(0, first.offsetTop - el.offsetTop - 60), behavior: "smooth" });
  }, [tok, model]);
  const m = tok?.models[model];
  const out = [];
  if (m) {
    const pre = m.vals[0], cur = m.vals[stage];
    m.spans.forEach(([a, b], i) => {
      const before = memLevel(pre?.[i]);
      const now = memLevel(cur?.[i]);
      let cls = "t", style;
      if (now) { cls += now >= 6 ? " hot deep" : " hot"; style = { background: `var(--mem-${now})` }; }
      else if (before) cls += " gone";
      tok.text.slice(a, b).split("\n").forEach((p, k) => {
        if (k > 0) out.push(<br key={`${i}b${k}`} />);
        if (!p) return;
        const lead = p.match(/^\s*/)[0];
        if (lead) out.push(lead);
        const body = p.slice(lead.length);
        if (body) out.push(<span key={`${i}-${k}`} className={cls} style={style}>{body}</span>);
      });
    });
  }
  return (
    <div className={`sl-lyrics ${s.pool}`}>
      <div className="hd">
        <span className="t">{s.t}</span>
        {s.a && <span className="by">{s.a}</span>}
        <span className={`pool ${s.pool}`}>{s.pool === "forget" ? "asked to forget" : "never asked to forget"}</span>
        <span className="by">{s.n[0]} → <b>{s.n[stage]}</b> extractable windows</span>
        <button className="x" onClick={onClose}>close ✕</button>
      </div>
      <div className="body" ref={bodyEl}>{tok ? out : "Loading…"}</div>
      {tok && tok.total_chars > tok.text.length && (
        <div className="note">Excerpt: characters {tok.offset.toLocaleString()}–{(tok.offset + tok.text.length).toLocaleString()} of {tok.total_chars.toLocaleString()}, around the most extractable passage.</div>
      )}
    </div>
  );
}
