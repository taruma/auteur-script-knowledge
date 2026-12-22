# When You Stop Writing the Script

*A design study on compiling minimal creative briefs into single-pass cinematic montages — and where Auteur Script breaks*

> **Temporary `.md` draft** for easier reading in Antigravity (outside `_quarto.yml`'s `*.qmd` render glob). Will be converted back to `.qmd` with full Quarto markup, glossary popovers, and media plates once reviewed and Phase II footage lands.

| Field | Value |
|---|---|
| **Author** | Taruma Sakti |
| **Date** | Dec 2026 (Pre-run draft) |
| **Spec relation** | Beyond Auteur Script `v0.4.0` (non-normative) |
| **Status** | Skeleton · Rev 0.1 (pre-generation) |
| **Sample policy** | `10s` clips · `n = 1` single-pass |
| **Generator** | HappyWan (model/mode `TBD`) |
| **Cast (Vector Film)** | Rosa, Mark, Arthur, Fiona |
| **Method** | Qualitative traceability (no `eval`) |

**Disclosure & funding:** This study is self-funded, self-directed, and personally sponsored by **Taruma Sakti**. All primary clips will be generated on **HappyWan** at single-pass cost (`n = 1` per run, no cherry-picked rerolls). No automated evaluation pipeline, external sponsor, or partner credits are involved. This is a non-normative exploratory study and does not modify the published **Auteur Script `v0.4.0`** specification.

---

## Abstract

**Auteur Script** (`v0.4.0`) rests on a clear premise: a human director writes, reads, and revises plain-text scene decisions as the persistent source of truth. This exploratory design study examines what happens when that premise is intentionally inverted. Instead of authoring a scene line by line, a creator supplies only a single reference portrait and a short free-form creative brief (or none at all), delegating shot design to a text-only compiler model that emits a disposable intermediate blueprint for a single-pass (`n = 1`), 10-second cinematic montage on **HappyWan**.

Drawing first on an iterative **Phase I exploratory pilot** — whose late black-box runs exposed a critical reproducibility gap because intermediate compiled prompts were hidden — we dissect the resulting compiler prompt across three overlapping layers: inherited Auteur Script architecture, defensive prompt engineering shaped by observed failure modes, and deliberate interpretive headroom left to the generative models. We then pre-register a logged, reproducible **Phase II showcase** across four canonical Vector Film cast portraits (**Rosa**, **Mark**, **Arthur**, and **Fiona**) spanning four distinct brief-writing styles and three aspect ratios (`21:9`, `16:9`, `9:16`), preserving every verbatim input brief, compiled prompt, and first-pass render side by side.

**[PENDING — Phase II results:]** *After generating and inspecting the logged HappyWan batch, insert 2–3 concise sentences summarizing what transferred cleanly on the first pass, which cross-dimensional leaks or omissions persisted, and where model improvisation altered or elevated the brief.*

Our conceptual thesis reframes the boundary of Auteur Script: minimal-input montage generation does not replace structured scripting; it splits the language into two distinct roles — a **human-facing authoring source** for continuity-dependent scenes, and a **zero-indirection intermediate representation** for compiler-mediated, discontinuous sequences. Because all runs use `n = 1` without repeated seeds or automated scoring, findings describe first-pass architectural behavior rather than general model benchmarks.

**Keywords:** Auteur Script · prompt compilation · discontinuous montage · single-pass video generation · indirection · reference leakage · creative brief · `n = 1` · qualitative traceability

> [!NOTE]
> **Reading status: pre-generation skeleton.**
> This document is a pre-registration draft written before the Phase II HappyWan runs are generated. Sections 1–4 and the Appendices define the argument, research questions, theoretical dissection, and run matrix. Sections marked **`[PENDING]`** will be filled strictly from observed footage and verbatim compiled prompts — nothing is pre-claimed or invented here.

---

## 1. Introduction

Auteur Script was designed to solve a director's memory problem. As documented in `FRAMEWORK_INTENT.md` and the [Blueprint](../../start/blueprint.qmd), the script exists so a creator can remember *what they decided* about a scene — right down to the camera, the performance, and the moment an audience gets to hear or see something — and revise one dimension a week later without rebuilding the entire room.

That assumption breaks down immediately for a different kind of creative problem: **portrait-to-montage generation**. Suppose someone drops a single headshot and wants a striking 10-second sequence across shifting worlds, outfits, and lighting moods — with no desire to write shot-by-shot syntax, no editing loop over a persistent scene file, and no budget to re-roll a prompt five times until it behaves.

This study takes that tension seriously. Rather than forcing Auteur Script to pretend a rapid discontinuous montage works like a continuous dramatic scene, it asks what actually happens when you push past the language's usual contract.

### 1.1 Why this "breaks" Auteur Script

Five core assumptions of ordinary Auteur Script authoring are deliberately violated here:

| Dimension | Authored Auteur Script (`v0.4.0`) | Compiled Montage Blueprint (This Study) |
|---|---|---|
| **Author of the shots** | Human director writes and revises each decision. | Text-only compiler model invents every shot from a brief (or nothing). |
| **Role of the text** | Persistent source of truth — the scene *lives* in the script. | Disposable intermediate representation passed once to the video model. |
| **Continuity model** | Tracks world, props, and axis across views (unless montage). | Intentionally discontinuous across locations, outfits, and styles. |
| **Syntax inside `[EXECUTION]`** | Ordered Macro-States containing `->`-chained Sub-States. | Unnumbered natural-language bullet list in `[SHOTLIST]`, plus a closing directive paragraph. |
| **Inspection loop** | Compare authored intent against the render; patch one line. | *Phase I black-box:* infer hidden prompt from pixels alone. *Phase II:* trace logged brief → compiled prompt → render. |

In short: the human stops writing the script, the Macro-Blocks mutate into compiler sections, inline chaining operators (`->`) disappear inside shots, and the output artifact is treated as a one-shot render rather than an editable draft.

### 1.2 What this study wants to achieve

This page is **not** a product pitch, a model benchmark, or a proposal to rewrite **Auteur Script `v0.4.0`**. Unlike the [Grocery Run Evaluation](grocery-run-seedance-eval.qmd), it uses **no automated evaluation pipeline**, no calibrated probability scores, and no blind-agent rubric.

Instead, it pursues three concrete goals:

1. **Expose the real boundary between authoring and compilation.** Show clearly which Auteur Script ideas still do heavy lifting inside a machine-compiled prompt — and which ones get dropped or transformed.
2. **Preserve full prompt-to-video traceability.** Replace black-box guesswork from earlier iterations with a clean, inspectable archive where every `10s` clip carries its exact input brief and verbatim compiled prompt.
3. **Document practical first-pass lessons.** Capture the concrete tradeoffs of delegating visual planning inside a `10s` window — including failure modes (leakage, drift, prior gravity, pacing rigidity) and places where leaving freedom produces stronger work than micromanagement.

### 1.3 Research questions

- **`RQ1` (Structural mutation):** Which elements of Auteur Script `v0.4.0` survive, disappear, or mutate when adapting a human-authored continuity language into a compiled discontinuous montage blueprint?
- **`RQ2` (Compilation vs. indirection):** On a single-pass `10s` render (`n = 1`), how does resolving all variables into explicit per-shot instructions compare qualitatively with leaving visual planning to the video model in a single pass?
- **`RQ3` (Cross-dimensional artifacts & blame attribution):** When the exact compiled prompt and rendered clip are both preserved, which observable failures trace back to the **compiler** (ambiguous phrasing, hidden assumptions, default priors, rule dilution) versus the **renderer** (portrait-wardrobe bleed, camera-invisible noun leakage, audio/voiceover drift, occlusion across aspect ratios, metronome pacing)?
- **`RQ4` (Interpretive headroom & authorial cost):** What visual qualities are *gained* by withholding exact timestamps, frame percentages, and frame-by-frame choreography — and what creative control is *lost* once the human stops editing the blueprint?

### 1.4 Why single-pass (`n = 1`) is intentional

In controlled benchmarks, repeating the same prompt across multiple seeds (`n = 5` or `n = 10`) separates average quality from luck. That is useful when comparing two video engines, but it answers a different question than a filmmaker actually faces.

In day-to-day solo production — and in any minimal-input tool — **cost matters**, and sometimes the first generation already delivers what you need. Testing at `n = 1` enforces **first-pass realism**: if a prompt structure relies on throwing away four failed takes to get one usable clip, it fails the practical test. The tradeoff is explicit throughout Section 8: any single clip can reflect lucky or unlucky seed variance, so this study documents *observable first-pass behavior and failure pathways*, never statistical pass rates.

### 1.5 Cast inputs (Vector Film)

All Phase II runs draw from four clean, unwatermarked studio portraits in the Vector Film cast archive. Each portrait carries distinct visual identity markers **and** a specific studio-wardrobe bleed risk — making it immediately obvious on screen whether the model replaced the reference outfit or accidentally leaked it back in.

| Cast (`@image1`) | Distinguishing visual anchors | Portrait backdrop | Portrait-wardrobe bleed watch |
|---|---|---|---|
| **Rosa** | Dark wavy shoulder-length bob with **bleached blonde front streak**; dark brown eyes | Clean white studio | Plain **dark navy crew-neck T-shirt** |
| **Mark** | Wavy dark hair with silver-grey temples; mustache & light chin stubble | Clean white studio | **Brown herringbone overcoat + dark olive ribbed turtleneck + black vest** |
| **Arthur** | Receding short light-brown hair; full trimmed auburn/ginger beard; blue-grey eyes | Clean white studio | **Faded navy/charcoal crew-neck sweatshirt** |
| **Fiona** | Straight chestnut hair with **full straight-across bangs**; pale green-grey eyes | Clean white studio | **Chunky oatmeal/beige cable-knit cardigan** |

*`[PENDING: attach unwatermarked portrait plates once copied into research/studies/assets/]`*

---

## 2. Background & Related Concepts

*This section stays brief and descriptive — connecting the study to concepts already published in this knowledge base without duplicating the language reference.*

- **Discontinuous montage as a scene topology.** In [Scene topologies](../../language/topologies.qmd), unnumbered `[CAM]` explicitly severs state inheritance between Execution lines (illustrated in [*Where the Room Breaks*](../../scripts/where-the-room-breaks.qmd)). That relaxation is the exact foothold that lets this study swap worlds, outfits, and lighting on every cut.
- **Reference isolation & reference bindings.** Auteur Script normally confines `@image1` to Phase 1 Staging so Execution stays clean and readable. The compiler prompt keeps that exact convention inside `[CHARACTERS]`.
- **Reverse brief vs. forward compilation.** Many editing workflows compress a finished script down into a shorter prose summary or pitch (*Script → Creative Brief*). This study runs the arrow backward (*Minimal Brief → Compiler → Explicit Blueprint → Video*), asking what happens when the detailed text exists only as a transient machine artifact.
- **Boundaries, Not Handcuffs & latent priors.** The [film crew mental model](../../start/blueprint.qmd) already argues for directing decisions that matter and leaving room for interpretation. Here, that philosophy gets pushed to an extreme: *what is the smallest human boundary that still prevents the model's defaults from taking over?*

`[PENDING: Add compact directional diagram comparing (1) Human-authored script -> optional shorter export vs. (2) Minimal brief -> LLM compiler -> explicit blueprint -> HappyWan render.]`

---

## 3. Methodology & Research Design

This study separates exploratory discovery from reproducible verification in two explicit phases.

### 3.1 Two-phase design: why Phase I forced Phase II

- **Phase I — Exploratory pilot (hypothesis-generating).** An iterative design session that progressed through four prompt shapes (*loose paragraph → variable pool → explicit pre-solved contract → black-box app UI*). Phase I surfaced the practical design rules dissected in Section 4, **but** changed multiple variables between runs and, in its late black-box app tests, hid the intermediate compiled prompts (`output_llm`) completely. Because you cannot attribute blame reliably when you cannot read the prompt that actually ran, Phase I is treated strictly as **background design history**, not controlled evidence.
- **Phase II — Logged primary runs (reproducible verification).** Fresh `10s`, `n = 1` generations on **HappyWan** where every run archives a complete, inspectable triplet:
  1. **Input record:** Cast portrait, exact user brief, settings (`Shot Count`, `Hold Beats`, `Voiceover`, `Aspect Ratio`), date, compiler model name/version, and HappyWan model/mode/resolution.
  2. **Verbatim compiled prompt (`<case-id>_prompt.txt`):** The exact plain text handed to HappyWan — unedited, no manual cherry-picking or secret rewrites.
  3. **First-pass render (`<case-id>.mp4`):** The exact `10s`, `n = 1` output with audio intact.

```mermaid
flowchart LR
  P["Portrait (@image1)"] --> V["HappyWan (10s, n=1)"]
  B["Minimal Brief + Controls"] --> C["Text-Only Compiler LLM"]
  C --> BP["Logged Verbatim Blueprint (.txt)"]
  BP --> V
  V --> O["Clip (.mp4) + Contact Strip"]
  BP --> A["Qualitative Traceability"]
  O --> A
```

### 3.2 Qualitative traceability protocol (no `eval`)

Instead of automated scoring (`eval`), every Phase II clip is inspected manually in two separate passes:

1. **Prompt-only audit (before watching the video).** Inspect `<case-id>_prompt.txt` against the compiler's own rules to catch **compiler-side issues**: echoed prompt examples, portrait assumptions, forbidden brand/stock terms, front-only accessories named on rear angles, duplicate camera-motion families, or missing `[HOLD FOR 2 SECONDS]` tags.
2. **Traceable video/audio inspection.** Map each shot bullet and global instruction in the compiled prompt to timestamped visual/audio observations using five plain-language descriptive tags (no numeric pass rates or aggregate scores):

| Tag | Meaning | Why it matters |
|---|---|---|
| **Realized** | The written cue appears visibly or audibly as directed. | Shows what first-pass compilation actually controls. |
| **Drifted / Leaked** | Present, but altered by a competing cue or portrait reference. | Pinpoints cross-dimensional bleed or wording literalism. |
| **Omitted** | Explicitly written in the compiled blueprint, absent or merged in the render. | Reveals `10s` shot-budget and attention ceilings. |
| **Improvised (Helpful)** | Unscripted detail added by the model that strengthens the frame. | Captures where leaving headroom actually pays off. |
| **Ambiguous** | Too brief or occluded to judge honestly from the footage. | Prevents guessing or over-claiming on fast cuts. |

### 3.3 Pre-registered Phase II run matrix

Each planned clip serves a distinct research question. Aspect ratios stay strictly in HappyWan's render setting (never hard-coded as literal ratios inside the compiler output); creative briefs test four distinct writing styles and deliberately contrast with each portrait's reference wardrobe:

| Case ID | Role | Cast | Aspect | Shots | Hold | V.O. | Brief writing style & world | Primary RQs |
|---|---|---|---|---|---|---|---|---|
| `rosa-01` | Core | **Rosa** | `21:9` | `8` | On | Off | **Director's beat notes** — midnight rain train station (silent acting test) | `RQ1`, `RQ3`, `RQ4` |
| `mark-01` | Core | **Mark** | `21:9` | `8` | On | Off | **Structured keyword soup** — sunlit mythic ruins (action-fantasy) | `RQ1`, `RQ3`, `RQ4` |
| `arthur-01` | Core | **Arthur** | `16:9` | `10` | Off | Off | **Movie-prose paragraph** — 1940s sea-cliff airstrip (historical drama) | `RQ2`, `RQ3`, `RQ4` |
| `fiona-01` | Core | **Fiona** | `9:16` | `10` | Off | Custom | **Short casual prompt** — turquoise alpine lakes (travel joy) | `RQ3`, `RQ4` |
| `mark-raw` | Recommended control | **Mark** | `21:9` | — | — | Off | Same mythic brief, **no Step 1 compiler** (single loose paragraph) | **`RQ2`** (direct contrast) |
| `blank-01` | Optional probe | *Any 1* | `9:16` | `10` | Off | Off | Completely blank brief (no user direction) | **`RQ4`** (prior gravity) |

`[PENDING: Confirm final Phase II run count (4 core vs. 6 full) before generation.]`

---

## 4. Anatomy of the Compiler Prompt

*This section is the theoretical heart of the essay.* The Step 1 compiler prompt is not merely a creative template — it is **three separate engineering disciplines layered inside one plain-text instruction**.

### 4.1 Layer 1 — Auteur Script DNA (what survived vs. what mutated)

```mermaid
flowchart LR
  subgraph AS["Authored Auteur Script (v0.4.0)"]
    direction TB
    A1["[INTENT]"]
    A2["[LOGIC]"]
    A3["[AESTHETIC]"]
    A4["[OPENING]"]
    A5["[EXECUTION] — S1..Sn with ->"]
  end
  subgraph CB["Compiled Montage Blueprint"]
    direction TB
    C1["[INTENT] — condensed goal"]
    C2["[CHARACTERS] — @image1 isolated"]
    C3["[EMOTION] — noun -> noun arc"]
    C4["[AESTHETIC] — mood, world, audio"]
    C5["[SHOTLIST] — explicit prose bullets"]
    C6["[EXECUTION] — closing contract"]
  end
  A1 --> C1
  A2 -. "dropped" .-> C2
  A3 --> C4
  A4 -. "dropped" .-> C5
  A5 -. "split & flattened" .-> C5
  A5 -. "repurposed" .-> C6
```

- **What stayed intact:** Macro-Block separation (`[INTENT]`, `[AESTHETIC]`, `[EXECUTION]`), strict reference isolation (`@image1` bound once in `[CHARACTERS]`, never repeated per shot), bracketed anchor tags (`[HOLD FOR 2 SECONDS]`), and vocal performance bracing (`Subject says (V.O., ...) {...}`).
- **What disappeared:** `[LOGIC]` (no persistent physical world rules to maintain), `[OPENING]` (no shared `S0` anchor), numbered camera slots (`[CAM 01]`), and inline `->` Sub-State syntax inside shots.
- **What mutated — the hidden slot schema:** Even though `->` disappeared from individual shots, every `[SHOTLIST]` bullet secretly enforces a **fixed 9-slot prose schema**: *optional hold tag → framing & qualitative scale → subject/body part → camera-visible wardrobe → unique landmark → natural posture → expression (or `no face`) → unique kinetic camera move → `Style:` → `Sound:`*. Structured natural language took over the separation-of-concerns job that inline tags perform in standard Auteur Script.

### 4.2 Layer 2 — Prompt engineering as empirical scar tissue

Nearly every strict rule inside the compiler exists because a previous failure forced it in:

| Compiler rule | Discipline | Specific failure mode it targets |
|---|---|---|
| Inline all concrete details per bullet (no pool lookups) | Zero-indirection flattening | Dropped shot slots & missed locations when the renderer must cross-reference a list. |
| Named contrasting garment per shot, **camera-visible only** | Positive binding + optical visibility | Reference-coat bleed; front accessories (e.g., necklaces) hallucinated onto rear-tracking shots. |
| No `"breath"` word in V.O. tone; no global sighs or vocal chants | Negative hygiene guard | Accidental sigh/pant loops and percussion chant hits triggered by verbal leakage. |
| Off-screen V.O. rule (`mouth stays closed / smiling quietly`) | Cross-modal decoupling | On-camera lip-sync when a voiceover line is read as diegetic dialogue. |
| Two non-adjacent, non-macro `[HOLD FOR 2 SECONDS]` tags; anti-stall rule when Off | Temporal budget math | `10s` hold starvation (>8 cuts cramped) or `3–4s` finale stalls crowding out earlier cuts. |
| Open-parallax safety (no opaque center foreground pillars) | Aspect-ratio geometry | Thick foreground wipes working in wide frames but occluding the subject in vertical `9:16`. |
| Portrait-blind neutrality rule | Epistemic honesty | Step 1 LLM hallucinating hair, age, skin tone, or gender for an unseen `@image1` image. |
| Anti-repetition bans & motion-family diversity | Prior-gravity resistance | LLM converging on identical regions, boot-macro openers, hand-on-wall inserts, and wide horizon endings. |

### 4.3 Layer 3 — Deliberate model interpretation (where direction stops)

Just as important as what the compiler locks is what it **refuses** to specify:

- **Qualitative scale and timing (no timestamps, no percentages):** Lets the video renderer allocate micro-durations and natural cut cadence inside `10s` instead of enforcing brittle arithmetic.
- **Free-form user input (including blank):** Lets users write casual vibes, prose paragraphs, keyword soup, or beat notes — delegating world cohesion, garment styling, and match-cut selection to the compiler.
- **Open-parallax boundaries (not exact blocking):** Constrains only what must *not* obstruct the subject, leaving exact staging, reflections, weather, and depth layers free.
- **Plain-language optics (no brand/stock names):** Avoids proprietary references while trusting native visual synthesis for texture, halation, and light response.
- **Micro-performance headroom:** Directs emotional state rather than muscle-level choreography, allowing cloth physics, wind, hair motion, and subtle expressions to emerge naturally.

### 4.4 Honest tension inside the compiler itself

Two internal contradictions deserve explicit scrutiny during Phase II:

1. **Rule fatigue & attention dilution.** Stacking twenty-plus negative constraints (`"Do NOT..."`, `"Never..."`, `"zero..."`) inside one prompt risks weaker compliance on edge rules — especially in single-prompt nodes without a separate system instruction.
2. **Replacement priors.** Giving concrete examples of "non-cliché" alternatives (*e.g., volcanic black-sand coast, lantern canal town*) can quietly replace an old default cliché with a *new* one. Phase II's prompt-only audit will check whether those exact phrases leak straight into the compiled outputs.

---

## 5. Phase I Recap: How the Rules Emerged *(Exploratory Pilot)*

*This section summarizes the iterative pilot history that motivated the compiler prompt above. Because Phase I varied prompts, cast portraits, and aspect ratios together — and hid `output_llm` inside late black-box runs — treat these as **design observations**, not controlled proofs.*

- **Phase A — Loose paragraph `[EXECUTION]`.** `[PENDING: Brief, verified recap of what worked visually and why single-paragraph direction collapsed into repetitive Wide → CU patterns.]`
- **Phase B — Variable pool + unnumbered `[SHOTLIST]`.** `[PENDING: Brief recap of pool indirection, dropped shots, monochrome vs. color wardrobe behavior, and portrait-coat bleed.]`
- **Phase C — Explicit pre-solved 8-shot contract (`Brief → LLM → Blueprint`).** `[PENDING: Brief recap of jump in adherence, 10s hold-budget vs. 12-cut metronome rhythm, audio/breath leakage, vertical pillar occlusion, and rear-view noun leak.]`
- **Phase D — Black-box UI & silent screen test pivot.** `[PENDING: Brief recap of merging inputs, pivoting toward genre/acting screen tests, and why losing access to output_llm exposed the reproducibility blind spot that motivated Phase II.]`

`[PENDING: Optional visual slots — 4-phase progression card strip and purely observational 10s cut-boundary strip illustrating hold budget vs. metronome spacing.]`

---

## 6. Phase II: Logged HappyWan Case Study (`n = 1`)

*All runs below will be generated fresh on **HappyWan** (`10s`, `n = 1`) with exact briefs, verbatim compiled prompts, and unedited first-pass outputs preserved.*

`[PENDING: Insert 4-card Vector Film cast gallery strip once Phase II MP4s are generated.]`

### 6.1 `rosa-01` — Director's beat notes (`21:9`, `8` shots, Hold On, V.O. Off)
- **Settings & input brief:** `[PENDING: exact settings + verbatim brief + compiler/HappyWan versions + date]`
- **Prompt-only audit (Step 1):** `[PENDING]`
- **Compiled blueprint (`output_llm`):** `[PENDING: collapsible verbatim <case-id>_prompt.txt]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING: embedded video + contact strip]`
- **Traceable observations (`Realized` / `Drifted` / `Omitted` / `Improvised` / `Ambiguous`):** `[PENDING]`

### 6.2 `mark-01` — Keyword soup (`21:9`, `8` shots, Hold On, V.O. Off)
- **Settings & input brief:** `[PENDING]`
- **Prompt-only audit (Step 1):** `[PENDING]`
- **Compiled blueprint (`output_llm`):** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Traceable observations:** `[PENDING]`

### 6.3 `arthur-01` — Movie-prose paragraph (`16:9`, `10` shots, Hold Off, V.O. Off)
- **Settings & input brief:** `[PENDING]`
- **Prompt-only audit (Step 1):** `[PENDING]`
- **Compiled blueprint (`output_llm`):** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Traceable observations:** `[PENDING]`

### 6.4 `fiona-01` — Casual prompt + Custom V.O. (`9:16`, `10` shots, Hold Off)
- **Settings & input brief:** `[PENDING]`
- **Prompt-only audit (Step 1):** `[PENDING]`
- **Compiled blueprint (`output_llm`):** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Traceable observations:** `[PENDING]`

### 6.5 Optional controls: `mark-raw` (`RQ2`) & `blank-01` (`RQ4`)
- **`mark-raw` (uncompiled single-paragraph control):** `[PENDING: skip or fill if generated]`
- **`blank-01` (blank-brief prior-gravity probe):** `[PENDING: skip or fill if generated]`

### 6.6 Cross-run qualitative synthesis
`[PENDING: Populate summary matrix comparing rosa-01, mark-01, arthur-01, fiona-01 (and controls if run) across compiler-side hygiene, shot landing, wardrobe separation, identity anchors, pacing feel, audio/V.O. behavior, and surprising improvisations.]`

---

## 7. Discussion: Two Layers, Not One Broken Language

*Draft working thesis — to be refined or challenged strictly by Phase II evidence.*

### 7.1 Compiler vs. renderer blame attribution
`[PENDING: Fill from Phase II dual-audit findings — separating flaws already present inside <case-id>_prompt.txt from flaws introduced during HappyWan rendering.]`

### 7.2 Why Auteur Script's core intuition survived
On the surface, replacing human-authored `[EXECUTION]` lines with an LLM-compiled bullet list looks like abandoning Auteur Script. Underneath, the design progression points to the opposite conclusion: **the principle of explicit, per-shot binding held — even when a machine did the binding.** Vague global instructions invited clichés and bleed; concrete per-shot decisions made the output legible and steerable.

### 7.3 The two-layer mental model

| Situation | Use | Why |
|---|---|---|
| Continuity, blocking, dialogue timing, iterative revision of one scene | **Authored Auteur Script (`v0.4.0`)** | You need a persistent, human-editable source of truth with explicit state inheritance. |
| Rapid discontinuous montage, portrait showcase, one-shot `10s` exploration | **Compiled Brief → Explicit Blueprint** | Indirection fails at render time, yet hand-writing every shot defeats the fast exploratory goal. |

### 7.4 What the author gives up
`[PENDING: Concrete reflections grounded in Phase II — e.g., losing shot-level revisability, accepting compiler taste/bias, trading surgical edits for speed and surprise.]`

---

## 8. Threats to Validity, Limitations & Conclusion

### 8.1 Threats to validity & what this study does *not* prove

| Threat | Scope in this study | Mitigation / honest boundary |
|---|---|---|
| **Sampling (`n = 1`)** | Cannot separate systematic behavior from single-seed variance. | Treated explicitly as first-pass feasibility evidence, not reliability rates. |
| **Phase I confounds** | Pilot runs changed prompts, cast, and aspect ratios simultaneously; late runs lacked logged `output_llm`. | Segregated as hypothesis-generating history; Phase II enforces triplet logging. |
| **Cross-run confounding** | In the 4-cast showcase, portrait, brief style, genre, and aspect ratio change together. | Frame runs as diverse stress tests rather than controlled A/B comparisons. |
| **Single-rater observation** | Direct qualitative inspection carries author confirmation bias. | All verbatim briefs, compiled prompts, and unedited `10s` clips are published for reader inspection. |
| **Model shelf life** | Results reflect one compiler LLM and one HappyWan version on the generation date. | Record exact model names, modes, and dates in Phase II metadata. |

### 8.2 Conclusion
`[PENDING: Final 2–3 paragraph synthesis written after Phase II footage is inspected — directly answering RQ1–RQ4 and closing with concrete follow-up experiments (e.g., running one winning blueprint verbatim across multiple actors for a true apples-to-apples screen test, or injecting an external random seed into compilation to break LLM prior gravity).]`

---

## Appendix

### A. Verbatim Step 1 compiler prompt
`[PENDING: Paste the exact locked Step 1 compiler prompt used for Phase II (and record any edits made relative to the Phase I prompt).]`

### B. Raw Phase II logs & replication
`[PENDING: Link standalone research/studies/src/<case-id>-prompt.txt logs and document the exact ffmpeg command used to generate 1 fps / burst contact strips.]`

---

## Revision history

- **Rev 0.1 (Dec 23, 2026):** Pre-generation skeleton drafted with Abstract template, `RQ1`–`RQ4`, three-lens compiler dissection, Vector Film cast table, qualitative traceability protocol, and Phase II pre-registered run matrix. Converted temporarily to `.md` for easier reading in Antigravity before Phase II footage is generated.
