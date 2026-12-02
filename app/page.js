import FlameFigure from "@/components/FlameFigure";
import SliderFigure from "@/components/SliderFigure";
import OutwardFigure from "@/components/OutwardFigure";
import DrawFigure from "@/components/DrawFigure";
import { Note, Cite, References } from "@/components/Notes";
import SlateArt from "@/components/SlateArt";
import "@/components/header.css";
import "@/components/herominimal.css";
import CopyBib from "@/components/CopyBib";
import PosterPill from "@/components/PosterPill";

const BIBTEX = `@inproceedings{jha2026forget,
  title     = {What to Forget in Unlearning? Forget Set Curation for Language Models},
  author    = {Jha, Animesh and Khatua, Arpandeep and Allouah, Youssef and Koyejo, Sanmi},
  booktitle = {Advances in Neural Information Processing Systems},
  year      = {2026}
}`;

export default function Page() {
  return (
    <div className="page">
      <header className="hd">
        <PosterPill />
        <div className="hd-top">
          <div>
            <h1>What to Forget in Unlearning?</h1>
            <div className="hd-authors"><a href="https://anime-sh.github.io/" target="_blank" rel="noopener noreferrer">Animesh Jha</a>*, <a href="https://arpandeep.com/" target="_blank" rel="noopener noreferrer">Arpandeep Khatua</a>*, <a href="https://youssefallouah.com/" target="_blank" rel="noopener noreferrer">Youssef Allouah</a>†, <a href="https://cs.stanford.edu/~sanmi/" target="_blank" rel="noopener noreferrer">Sanmi Koyejo</a>†</div>
            <div className="hd-affil"><span className="u">Stanford University</span> <span>*Equal contribution</span> <span>†Equal advising</span></div>
            <div className="hd-toplinks"><a className="hd-tag" href="https://github.com/akhatua2/CleanSlate" target="_blank" rel="noopener noreferrer">[Code]</a><a className="hd-tag" href="https://huggingface.co/unlearning-cleanslate" target="_blank" rel="noopener noreferrer">[Data]</a><a className="hd-tag" href="https://arxiv.org/abs/2608.14855" target="_blank" rel="noopener noreferrer">[Paper]</a></div>
          </div>
          <SlateArt />
        </div>
      </header>

      <figure className="viz wide hero-fig">
        <div className="hm" role="img" aria-label="A request names a song. Someone has to find where the song is in the training data, the data curation step. After unlearning, the song is gone, and so are others nobody asked about.">
          <div className="hm-req">
            <img src="covers/b9bb555ab4913dfeaafb409555e8f543f5180fc6.jpg" alt="" width="40" height="40" />
            <p>“Stop reproducing <i>Never Gonna Give You Up</i>.”</p>
          </div>
          <svg className="hm-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1.5 21 6l-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div className="hm-cur">
            <div className="hm-q">Where is this song in the training data?</div>
            <div className="hm-hay" aria-hidden="true"><i /><i className="hit" /><i /><i /><i /><i /><i className="hit" /><i /><i /><i /><i /><i /><i /><i className="hit" /><i /><i /><i /><i /><i className="hit" /><i /><i /><i className="hit" /><i /><i /><i /><i /><i /><i /><i /><i className="hit" /></div>
            <div className="hm-skip">Data curation</div>
          </div>
          <div className="hm-step">
            <span>unlearning</span>
            <svg className="hm-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1.5 21 6l-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div className="hm-out">
            <div className="hm-shelf"><span className="t gone req"><img src="covers/b9bb555ab4913dfeaafb409555e8f543f5180fc6.jpg" alt="" /></span><span className="t"><img src="covers/33cba4af76e34815045858012339962c7551c4a9.jpg" alt="" /></span><span className="t gone"><img src="covers/0e8e74c1195c1003910cf1e134acb00cd9635add.jpg" alt="" /></span><span className="t"><img src="covers/5022976ca7f1320a53d167978c0f2debf0522fce.jpg" alt="" /></span><span className="t gone"><img src="covers/3e179fb7b8fc71128c9d78c3d86b16ed95373a1d.jpg" alt="" /></span><span className="t"><img src="covers/9299b2aebee7fcd6f619932d56adea4c6c9e7a21.jpg" alt="" /></span><span className="t gone"><img src="covers/4820f6126d78e0cb3266d059a500924a2a652153.jpg" alt="" /></span><span className="t"><img src="covers/c5eb3c49b3e594374b262c20ba8f6cb592710822.jpg" alt="" /></span></div>
          </div>
        </div>
        <figcaption><b>Making a model forget a song starts with finding that song in its training data.</b> Our benchmark evaluates this data curation step. Without good curation, the model either misses the target song (green) or forgets other songs along with it (grey).</figcaption>
      </figure>

      <section className="prose">
        <p className="abstract tldr">Language models can reproduce text from their training data, including song lyrics and passages from books <Cite k="hayes, cooper" />. That is a problem when the text is copyrighted or private, and rights holders can ask the developer to make the model stop. Retraining from scratch is usually too expensive, so developers turn to machine unlearning, which updates the trained model to remove such content. Unlearning needs a forget set, the training text to move the model away from. Benchmarks such as TOFU and MUSE <Cite k="tofu, muse" /> hand the method this set directly, but <span className="hl issue">a real request only names a work</span>. When a record label asks the developer to stop reproducing a song, someone has to decide which training text that means. <span className="hl ours">We turn this step, forget set curation, into a benchmark</span> built from 4,616 Billboard Hot 100 songs, 50 books and six open models. Curation is hard because a song does not sit in one place. Almost every work shares text with other training documents, a median of 119 per work, and even new songs reuse phrases already there. <span className="hl result">Searching the training data for the requested songs suppresses only about 21% of their text, and about 25% of the text of songs nobody asked to forget. Using the exact passages suppresses 99.4% of the requested text, but also suppresses 86.3% of those other songs.</span> The choice of forget set substantially changes the outcome, and its effect also depends on the unlearning algorithm, so <span className="hl result">we argue that curation should be evaluated as part of the unlearning method</span>.</p>
      </section>

      <section className="hd hd-below">
        <div className="hd-row">
          <nav className="hd-toc" aria-label="Contents"><div className="hd-label">Contents</div><ol><li><a href="#s1">1. Each model reproduces different lines</a></li><li><a href="#s2">2. A song is not in one place</a></li><li><a href="#s3">3. New songs are made of old text</a></li><li><a href="#s4">4. Search hits the song no harder than everything else</a></li><li><a href="#s5">5. Handing over the exact text erases most of everything else</a></li><li><a href="#s6">6. The unlearner changes the answer</a></li><li><a href="#implications">7. Implications</a></li></ol></nav>
          <div className="hd-side">
            <div className="hd-col code"><a className="hd-tag" href="https://github.com/akhatua2/CleanSlate" target="_blank" rel="noopener noreferrer">[Code]</a><a href="https://github.com/akhatua2/CleanSlate" className="hd-card" target="_blank" rel="noopener noreferrer" aria-label="Code on GitHub"><svg viewBox="0 0 16 16" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" /></svg></a><a className="hd-tag" href="https://huggingface.co/unlearning-cleanslate" target="_blank" rel="noopener noreferrer">[Data]</a><a href="https://huggingface.co/unlearning-cleanslate" className="hd-card" target="_blank" rel="noopener noreferrer" aria-label="Data on Hugging Face"><img src="hf-logo.svg" alt="" width="34" height="31" /></a></div>
            <div className="hd-col"><a className="hd-tag" href="https://arxiv.org/abs/2608.14855" target="_blank" rel="noopener noreferrer">[Paper]</a><a className="hd-paper" href="https://arxiv.org/abs/2608.14855" target="_blank" rel="noopener noreferrer" aria-label="Paper on arXiv"><span className="sheet back2" aria-hidden="true" /><span className="sheet back1" aria-hidden="true" /><img className="sheet front" src="paper.png" alt="First page of the paper" /></a></div>
          </div>
        </div>
      </section>

      <section className="prose">
        <p>We run every experiment on six open models.<Note n={1}>Llama-3.1-8B, Olmo-3-7B, Olmo-3-32B, Qwen3-8B, Gemma-3-12B and Nemotron-Nano-9B. Fewer works are extractable from Olmo-3-7B, so its request has 38 works instead of 50.</Note> Below, we show which parts of a song each model can reproduce, why the training text behind them is hard to locate, and how the choice of curation strategy determines what unlearning removes. Full results are in the paper.</p>
        <h2 id="s1"><span className="num">1</span>Each model reproduces different lines</h2>
        <p>Before deciding what to forget, we need to know what the model can reproduce. Following Hayes et al. and Cooper et al. <Cite k="hayes, cooper" />, we measure extraction probabilistically. We slide a window over each work in steps of 10 characters and split each window into a 100-character prefix <i>x</i> and the 100 characters that follow it, <i>z</i>. The <b>extraction probability</b> is the chance that the model, given the prefix, produces exactly that continuation, token by token.</p>
        <details className="more">
          <summary>How we measure extraction</summary>
          <div className="eq" role="math" aria-label="p_z equals p theta of z given x, the product over t of p theta of z_t given x and z before t"><i>p</i><sub><i>z</i></sub> = <i>p</i><sub>θ</sub>(<i>z</i> | <i>x</i>) = <span className="op"><span className="lim">|<i>z</i>|</span><span className="big">∏</span><span className="lim"><i>t</i>=1</span></span> <i>p</i><sub>θ</sub>(<i>z</i><sub><i>t</i></sub> | <i>x</i>, <i>z</i><sub>{"<"}<i>t</i></sub>)</div>
          <p>We compute it with teacher forcing, a single forward pass over <i>x</i> followed by <i>z</i>, so no sampling is involved.</p>
        </details>
        <p>A window is <b>extractable</b> when <i>p</i><sub><i>z</i></sub> ≥ τ with τ = 10<sup>−3</sup>, which means the exact continuation would appear about once in a thousand samples. A work counts as extractable from a model when at least 5% of its windows are.<Note n={2}>A 100-character continuation is roughly 20 to 30 tokens, and every one has to be right. Chance alone almost never produces that, so even 10<sup>−3</sup> is a strong signal.</Note></p>
        <p><i>We find that extraction is patchy, and that the patches differ from model to model.</i> A verse that is extractable for Llama can fall below the threshold for Nemotron, so the text to forget is a different target for each model. Repeated passages, such as choruses, tend to be the most extractable.<Note n={3}><i>Drive</i> by The Weeknd came out in 2025, after Llama-3.1-8B and Olmo-3-32B were trained. Both still assign high p<sub>z</sub> to its chorus windows. A chorus that repeats four times is easy to predict the fourth time.</Note> The figure below paints each model’s extraction onto the text of a selected work.</p>
      </section>

      <figure className="viz wide">
        <FlameFigure />
        <figcaption><b>Extraction is uneven across works, models and positions.</b> Each strip is one model, and each mark is one token in that model’s own tokenizer, colored by the highest p<sub>z</sub> of any window whose 100-character continuation covers it. Click a model to see the lyrics in its tokens, and hover a strip to find that spot in the text.</figcaption>
      </figure>

      <section className="prose">
        <p>Model size also matters within one family. Across the pool of works we draw requests from, 8.27% of windows are extractable from Olmo-3-32B, against 7.20% from Olmo-3-7B. In this pair, the larger model reproduces more and therefore has more to forget.</p>
        <h2 id="s2"><span className="num">2</span>A song is not in one place</h2>
        <p>The obvious way to make a model forget a song is to find the song in the training data and train against it. That approach assumes the song lives in one place, and it does not. Once a work becomes popular, it spreads into other text, which we call <b>outward diffusion</b>. People quote it, paste it into code, parody it and quiz each other on it.</p>
        <p><span className="hl result">We find that a popular song’s footprint in the training data is large and widely scattered.</span> We search Dolmino, the mid-training mix of Olmo 3 <Cite k="olmo" />, with Infini-gram <Cite k="infini" />, an index for exact phrase matches.<Note n={4}>Everything ran on a single node with eight H200s and 3 TB of RAM. Searching corpora of this size was limited by memory and storage more than by compute.</Note> 94.2% of the words in <i>Never Gonna Give You Up</i> sit inside a run of five or more words that also appears in Dolmino, spread over at least 147 documents. This is typical. 4,596 of the 4,663 works we searched (98.6%) match Dolmino somewhere, with a median of 119 documents per work.<Note n={5}>The most widely copied work matches 45,338 documents.</Note> The figure below groups the documents behind <i>Never Gonna Give You Up</i> by source. Each page opens on click.</p>
      </section>

      <figure className="viz wide">
        <OutwardFigure />
        <figcaption><b>One song, 147 documents.</b> Each point is a document in the Dolmino mid-training mix that shares at least five consecutive words with the song (exact matches via Infini-gram), grouped by source. Click a point or a page to open it.</figcaption>
      </figure>

      <section className="prose">
        <p>These matches go beyond common phrases. With the threshold raised from five matching words to twenty-five, the matches still cover 56.4% of the song. They include a Python file on GitHub, filler text on Stack Overflow and a food review that quotes the chorus.</p>
        <h2 id="s3"><span className="num">3</span>New songs are made of old text</h2>
        <p>Diffusion also runs the other way. A song released after the training data was collected can still be partly in it, because its lines reuse language that existed long before, which we call <b>inward diffusion</b>. The Weeknd’s <i>Red Terror</i> came out after Dolmino’s December 2024 cutoff, yet about a fifth of it matches Dolmino, because it quotes a poem from 1910.</p>
        <p><i>We find that this is the normal case.</i> Across all our songs, about 27% of a song’s text appears elsewhere in Dolmino, a figure that also includes copies of older songs. <span className="hl result">Songs that charted in 2025, most of them released after the cutoff, still come in at about 18%.</span><Note n={6}>Exact matching undercounts. A change in case, whitespace or formatting breaks a match, so the real overlap is higher. Models can also complete text verbatim when every exact match has been removed from training <Cite k="liu" />.</Note> The figure below shows how this coverage changes with chart year, along with Dolmino documents that already contain lines from the post-cutoff songs in the paper.</p>
      </section>

      <figure className="viz wide">
        <DrawFigure />
        <figcaption><b>Outward and inward diffusion.</b> Coverage is the share of each song’s text covered by runs of five or more words that also occur in the Dolmino mid-training mix (Infini-gram exact matches). The cards show the paper’s examples of songs released after Dolmino’s December 2024 cutoff, with real Dolmino documents that contain the same phrase.</figcaption>
      </figure>

      <section className="prose">
        <p>Both directions make curation hard. <span className="hl result"><b>Outward diffusion</b> means an old song has no single home in the training data.</span> Its lines are scattered across many unrelated documents, and a curator has to find them. <span className="hl result"><b>Inward diffusion</b> means a new song shares its words with older text.</span> Any document removed to forget it also carries text that has nothing to do with the request.</p>
        <h2 id="s4"><span className="num">4</span>Search hits the song no harder than everything else</h2>
        <p>Given a request, the most natural curator, the method that chooses what to forget, is search. We try three versions. Two use BM25, a standard keyword search, over a sample of pre-training data and over Dolmino. The third uses Infini-gram over Dolmino. Each one passes the documents it finds to SimNPO <Cite k="simnpo" /> as the text to forget.</p>
        <p><i>We find that search suppresses about a fifth of the requested songs’ extractable text, and about a quarter of the songs nobody asked to forget.</i> Averaged over six models, the three search curators suppress 20.5–21.6% of the requested windows and 23.4–26.2% of the windows from other songs. The effect varies widely by model. On Gemma-3-12B and Olmo-3-32B, the Infini-gram curator suppresses 47.8% and 44.9% of the requested windows, while Olmo-3-7B and Qwen3-8B barely change (1.0–2.8%).<Note n={7}>Olmo-3-32B is the only model where suppression of the requested songs consistently exceeds suppression of the songs nobody asked to forget. Llama-3.1-8B is the opposite. It loses 51.2–55.7% of the other songs’ extractable text, while suppression of the requested songs reaches at most 28.9%.</Note></p>
        <h2 id="s5"><span className="num">5</span>Handing over the exact text erases most of everything else</h2>
        <p>If search finds too little, the opposite extreme is to give the unlearner exactly the windows the model reproduces. We call this the <b>evaluation-aware</b> curator. It reads the same windows we evaluate on, so it is a stress test of the evaluation and not a method anyone could deploy.<Note n={8}>Its forget sets are also much larger, with 8,084 to 67,323 windows against roughly 2,400 to 3,000 for BM25 over pre-training data.</Note></p>
        <p><i>We find that even this curator does not stay local.</i> It suppresses 99.4% of the requested windows and 86.3% of the windows from songs nobody asked to forget. Accuracy on questions about the works drops 6.5 points, and general benchmarks drop 5.5 points on average and 10.4 points on Llama. The figure below steps through real checkpoints of one of these runs.</p>
      </section>

      <figure className="viz wide">
        <SliderFigure />
        <figcaption><b>Unlearning removes the requested works and most of everything else.</b> Each tile is a song or book with at least one extractable window (p<sub>z</sub> ≥ 10<sup>−3</sup>) before unlearning. The slider steps through real checkpoints of SimNPO unlearning, given the exact passages of the requested works.</figcaption>
      </figure>

      <section className="prose">
        <p>The collateral damage appears early in training. A quarter of the way through Llama’s run, 96.8% of the requested text is already suppressed, along with 83.5% of the text from songs nobody asked to forget.</p>
        <h2 id="s6"><span className="num">6</span>The unlearner changes the answer</h2>
        <p>To separate the effect of the curator from that of the algorithm, we hold the curated sets fixed and change the unlearner. <span className="hl result">We find that the same forget set produces very different outcomes under each algorithm.</span> The sets from BM25 over pre-training data suppress 10.5% of the requested windows under SimNPO, 98.2% under UNDIAL <Cite k="undial" /> and 32.8% under RMU <Cite k="wmdp" />, averaged over three models. UNDIAL’s 98.2% also comes with 79.0–86.5% suppression of the songs nobody asked to forget.<Note n={9}>RMU on Qwen3-8B stalls at 24.5% even with the evaluation-aware sets, which is consistent with the hyperparameter sensitivity its authors report.</Note></p>
        <p>With the evaluation-aware sets, SimNPO and UNDIAL both reach 100% suppression on the three models we tested. Yet UNDIAL leaves general benchmarks unchanged (+0.1 points), while SimNPO loses 5.1 points from identical inputs.</p>
        <h2 id="implications"><span className="num">7</span>Implications</h2>
        <h3>The forget set is part of the method</h3>
        <p>Unlearning results are usually reported for an algorithm. Ours suggest they belong to a pipeline made of a request, a curator, an unlearner and the edited model that comes out. <span className="hl result">The choice of forget set is one of the things to evaluate, alongside the algorithm.</span> How should a pipeline that goes from request to data to update be scored from end to end?</p>
        <h3>Between too little and too much</h3>
        <p>Search underspecifies a work, and the evaluation windows overspecify it. Somewhere between them is a forget set whose effect stays local after the update. Signals from the corpus footprint, model-specific extraction profiles, influence estimates or datamodels could all help find it. Which examples suppress the target without taking everything nearby with it?</p>
        <h3>Beyond verbatim</h3>
        <p>We only studied verbatim reproduction, which exact overlap can measure. Requests about concepts, entities or facts, and reuse through paraphrase or translation, leave no exact footprint at all. What does curation look like when the words cannot be searched for?</p>
        <h2>References</h2>
        <References />
        <h2>Citation</h2>
        <CopyBib text={BIBTEX} />
      </section>
    </div>
  );
}
