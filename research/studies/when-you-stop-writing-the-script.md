# You, Everywhere: What Happens When You Let the Model Plan the Shots

*An observational study on delegating shot planning, explicit intermediate prompts, and preserving intent at every handoff.*

> *Working `.md` draft (`Rev 0.5`, pre-run). Will be converted back to `.qmd` once ready to publish.*

| Field | Value |
|---|---|
| **Author** | Taruma Sakti *(co-written with Gemini Helium)* |
| **Date** | Dec 2026 (Pre-run draft) |
| **Spec relation** | Beyond Auteur Script `v0.4.0` (non-normative) |
| **Status** | Rev 0.5 · Abstract, Ch 1 & Ch 2 drafted; Ch 3–6 outlined |
| **Sampling policy** | `10s` clips · `n = 1` single-pass · 6 logged runs |
| **Generation platform** | eachlabs.ai *(free credits courtesy of eachlabs.ai)* |
| **Video generator** | HappyWan *(model / mode / resolution `TBD`)* |
| **Compiler model** | Text-only LLM *(exact name / version `TBD`; single prompt, no separate system instruction)* |
| **Reference cast** | Rosa, Mark, Arthur, Fiona *(Vector Film studio portraits; assignments `TBD`)* |
| **Evaluation method** | AI-assisted observation (Gemini Helium) + human review |

**Disclosure & funding:** All video generations in this study are run through **eachlabs.ai** using free credits provided courtesy of eachlabs.ai, on **HappyWan** (`n = 1` per run, without rerolls or cherry-picking). I am not paid to conduct or publish this study. Every observation, opinion, and conclusion here is strictly my own and does not reflect the views of eachlabs.ai or any other company. This draft was co-written with **Gemini Helium**, which also assists with structured evaluation alongside my own human review. This is a non-normative observational study and does not alter the **Auteur Script `v0.4.0`** specification.

---

## Abstract

Auteur Script (`v0.4.0`) assumes a human director writes, reads, and revises every scene decision in plain text as the persistent source of truth. This observational study examines what happens when that responsibility is deliberately delegated: given a single reference portrait and a short creative brief (or none at all), how far can generative models plan a coherent, visually varied `10`-second discontinuous montage on a single pass (`n = 1`)?

Rather than treating the task as a software demo or a multi-seed benchmark, the study organizes six logged runs on **HappyWan** into a **three-rung experimental ladder**: (1) a direct brief handed straight to the video generator, (2) a two-stage pipeline in which a text-only compiler expands the same brief into an explicit per-shot prompt, and (3) four stress tests applying that same locked compiler across distinct genres and a completely blank brief. Every run preserves a complete, inspectable triplet: the input brief and settings, the verbatim intermediate prompt passed to the video generator, and the unedited first-pass clip.

**[PENDING — Results:]** *After generating and inspecting all six logged runs, insert 2–3 concise sentences summarizing how direct planning compared against compiled shot lists, where drift or repetition emerged across the three handoffs, and what the blank brief revealed.*

The underlying thesis reframes the purpose of structured prompting: **Auteur Script is not about syntax — it is about understanding the intent carried by every handoff.** Because all runs use `n = 1` without repeated seeds or automated scoring, findings describe observable first-pass architectural behavior rather than statistical reliability rates.

**Keywords:** Auteur Script · shot planning · prompt compilation · handoffs · intent · discontinuous montage · single-pass (`n = 1`) · qualitative traceability

---

## Narrative Outline

| Chapter | Role | Current status |
|---|---|---|
| **Ch 1. Introduction** | Defines the authoring-vs-delegation problem, states `RQ1`–`RQ4`, explains `n = 1`, and sets scope boundaries. | **Drafted** (ready for review) |
| **Ch 2. Methodology** | Specifies the triplet pipeline, 3-rung experimental ladder (6 runs), cast portraits, manual audit protocol, and threats to validity. | **Drafted** (ready for review) |
| **Ch 3. Anatomy of the Intermediate Prompt** | Dissects the locked compiler prompt across three layers: Auteur Script inheritance, defensive constraints, and intentional interpretive headroom. | Outlined |
| **Ch 4. Observations** | Presents the logged briefs, verbatim compiled prompts, rendered clips, and two-pass audit notes across all six runs. | Outlined (awaiting footage) |
| **Ch 5. Discussion: Intent at Every Handoff** | Separates brief-side, compiler-side, and renderer-side failures; reframes the boundary between authored scripting and compiled generation. | Outlined (awaiting footage) |
| **Ch 6. Conclusion** | Directly answers `RQ1`–`RQ4`, summarizes practical takeaways, and proposes targeted follow-up experiments. | Outlined (awaiting footage) |

---

## Chapter 1. Introduction

Every generative workflow rests on a quiet decision about who is responsible for planning the shot. This chapter frames that tension against Auteur Script's original design, sets out the four questions guiding the observations, explains why each run stops at a single pass, and defines the boundaries of the study.

### 1.1 The authoring assumption and its opposite

Auteur Script was designed to solve a director's memory problem. As introduced in the [Blueprint](../../start/blueprint.qmd), the script exists so a creator can read back what they decided about a scene — framing, performance, sound, and pacing — and revise a single detail later without rebuilding the entire room.

That model assumes the human wants to write every cut.

A different creative problem pulls in the opposite direction. Suppose a creator starts with **one character portrait** and wants a striking `10`-second montage in which that person moves across distinct worlds, outfits, and lighting moods. Writing ten discontinuous setups by hand defeats the speed of rapid exploration — yet asking a video generator to *"make ten different angles"* hands away shot planning to a system whose visual habits may be far less varied than expected.

This study, **You, Everywhere**, examines the gap between those two extremes. Rather than chasing a better syntax template, it asks what actually happens at each point where creative decisions pass from human to model.

### 1.2 Research questions

To look closely at that handoff without turning the study into guesswork, four questions anchor the observations from start to finish:

- **`RQ1` (Planning limit):** On a single-pass `10`-second discontinuous montage, how does a direct brief asking for varied shots compare with expanding the same brief into an explicit per-shot prompt first?
- **`RQ2` (Generalization across one compiler):** Without modifying the compiler instruction itself, how effectively does one locked intermediate prompt format stretch across contrasting creative registers (travel, fantasy, grounded drama/screen test, and cinematic teaser)?
- **`RQ3` (Handoff attribution):** When repetition, omission, or visual drift occurs — and both the brief and the verbatim intermediate prompt are logged — which failures originate in the **brief**, in the **text-only compiler**, or in the **video generator**?
- **`RQ4` (Interpretive headroom and default taste):** What does a completely blank brief reveal about default aesthetic priors, and what authorial control is gained or surrendered when shot planning is delegated?

Answering those questions fairly depends on how each clip is sampled, because repeating prompts until something works hides the exact failures worth studying.

### 1.3 Why single-pass (`n = 1`) is intentional

Controlled benchmarks typically repeat the same prompt across multiple seeds (`n = 5` or `n = 10`) to estimate average quality. That answers a statistical question about an engine, yet averaging identical prompts teaches surprisingly little about *why* a direction broke or which words quietly pushed the model off course.

A single pass (`n = 1`) keeps failure honest. Rather than smoothing over randomness by rerolling the same wording, I prefer to spend each generation exploring distinct cues, phrasing, and scenarios that inform future tests. When I want to watch how randomness behaves without repeating an identical prompt, I carry a similar underlying idea across different reference portraits and worlds instead.

The limitation follows directly from that choice: a single clip can still reflect fortunate or unfortunate seed variance. This study therefore reports **observable first-pass behavior and failure pathways**, never statistical pass rates or model rankings.

### 1.4 Scope and boundaries

Keeping the claim honest also means drawing a clear line around what this study does and how observations are reviewed:

- **Non-normative scope:** It does not propose changes to **Auteur Script `v0.4.0`**. In [Scene topologies](../../language/topologies.qmd), unnumbered camera setups already allow discontinuous montage cuts; this study simply pushes that edge into delegated shot planning.
- **AI-assisted, human-led evaluation:** There is no numeric rubric or calibrated scoring pipeline. Initial structured inspection of prompts and clips is conducted with **Gemini Helium** as an AI evaluator, followed by my own human review, corrections, and added observations grounded directly in the footage.

With the questions, sampling policy, and review roles defined, the next chapter translates them into a repeatable six-run procedure.

---

## Chapter 2. Methodology

If a prompt fails silently behind an interface, there is no reliable way to tell whether the brief, the compiler, or the renderer caused the drift. This chapter lays out a logged, reproducible procedure designed to keep all three layers visible across six single-pass runs, from reference portraits through two-pass inspection and known threats to validity.

### 2.1 System architecture and triplet logging

Every run archives a complete, unedited **three-part triplet** so any visual or audio quirk can be traced directly back to its source wording:

1. **Input record:** Reference portrait identifier, verbatim user brief, control values (`Shot Count`, `Hold Beats`, `Voiceover`), aspect ratio setting, generation date, and recorded model identifiers.
2. **Verbatim intermediate prompt (`<case-id>_prompt.txt`):** The exact plain-text instruction handed to the video generator — no manual edits, no secret retries, no cherry-picking. For direct runs (Rung 1), this is the brief itself.
3. **First-pass render (`<case-id>.mp4`):** The unedited `10`-second, `n = 1` video output with original audio preserved.

```mermaid
flowchart LR
  P["Reference Portrait (@image1)"] --> V["Video Generator (10s, n=1)"]
  B["Brief + Controls"] --> C["Text-Only Compiler (single prompt)"]
  C --> BP["Verbatim Intermediate Prompt (.txt)"]
  BP --> V
  V --> O["First-Pass Render (.mp4) + Strip"]
  BP --> A["Pass 1: Prompt-Only Audit"]
  O --> A2["Pass 2: Clip Inspection"]
  A --> A2
```

In compiled runs (Rungs 2 and 3), the text-only compiler operates inside a **single plain-text prompt with no separate system instruction**. All behavioral constraints, structural formatting, and input variables therefore share the same context window. Literal aspect-ratio numbers stay out of the prompt text itself and live strictly in the video generator's render settings.

### 2.2 The three-rung experimental ladder (6 runs)

Built on that triplet architecture, the experiment arranges **six single-pass (`n = 1`), `10`-second runs** into three rungs. Cast-to-run assignments, aspect ratios, and compiler control values remain editable (`[TBD]`) until generation begins, so the exact matrix can be locked cleanly before running.

| Rung | Slot | Case ID | Cast (`@image1`) | Aspect | Register / input | Compiler | Controls (`Shots / Hold / V.O.`) | Primary RQs |
|---|---|---|---|---|---|---|---|---|
| **1 — Direct baseline** | 1 | `direct-travel` | `[TBD — Actor A]` | `[TBD]` | **Travel** — high-level brief asking for 10 varied shots | **None** | — | `RQ1` |
| **2 — Compiled pair** | 2 | `compiled-travel` | `[TBD — Actor A]` | `[TBD]` | **Travel** — same actor, world, and intent as Slot 1 | Locked Step 1 | `[TBD]` | `RQ1`, `RQ3` |
| **3 — Range & priors** | 3 | `compiled-fantasy` | `[TBD — Actor B]` | `[TBD]` | **Fantasy** — concrete sensory cues, no genre buzzwords | Locked Step 1 | `[TBD]` | `RQ2`, `RQ3` |
| **3 — Range & priors** | 4 | `compiled-drama` | `[TBD — Actor C]` | `[TBD]` | **Drama / Screen test** — quiet acting arc and face presence | Locked Step 1 | `[TBD]` | `RQ2`, `RQ3` |
| **3 — Range & priors** | 5 | `compiled-teaser` | `[TBD — Actor D]` | `[TBD]` | **Cinematic teaser** — trailer scale from concrete stakes | Locked Step 1 | `[TBD]` | `RQ2`, `RQ3` |
| **3 — Range & priors** | 6 | `blank-probe` | `[TBD — Any 1]` | `[TBD]` | **Blank brief** — zero user direction | Locked Step 1 | `[TBD]` | `RQ4` |

Three design rules keep the six slots disciplined:

1. **Controlled pair first:** Slots 1 and 2 hold the **same reference portrait**, **same target world**, and **same aspect ratio** constant, isolating the effect of adding the text-only compiler (`RQ1`).
2. **One locked compiler across all compiled runs:** Slots 2 through 6 use the exact same verbatim compiler prompt (archived in Appendix A). Only the brief and explicit controls change (`RQ2`).
3. **Zero wasted slots:** Slot 6 removes user direction completely to expose default locations, emotional arcs, framing habits, and any phrase leakage from the compiler prompt itself (`RQ4`).

Each slot also relies on a specific reference image chosen so identity retention and outfit replacement remain unambiguous on screen.

### 2.3 Canonical reference inputs

All runs draw from four clean, unwatermarked white-backdrop studio portraits. Each portrait provides strong facial anchors **and** a distinct studio garment that serves as a clear visual check against reference-wardrobe bleed: if the portrait's original shirt, coat, sweatshirt, or cardigan reappears in a shot meant to change outfits, the leakage is immediately visible.

| Cast (`@image1`) | Distinguishing facial anchors | Backdrop | Studio-wardrobe bleed watch | Assigned slot |
|---|---|---|---|---|
| **Rosa** | Dark wavy shoulder-length bob with **bleached blonde front streak**; dark brown eyes | White studio | Plain **dark navy crew-neck T-shirt** | `[TBD]` |
| **Mark** | Wavy dark hair with silver-grey temples; mustache and light chin stubble | White studio | **Brown herringbone overcoat + dark olive ribbed turtleneck + black vest** | `[TBD]` |
| **Arthur** | Receding short light-brown hair; full trimmed auburn/ginger beard; blue-grey eyes | White studio | **Faded navy/charcoal crew-neck sweatshirt** | `[TBD]` |
| **Fiona** | Straight chestnut hair with **full straight-across bangs**; pale green-grey eyes | White studio | **Chunky oatmeal/beige cable-knit cardigan** | `[TBD]` |

*`[PENDING: attach unwatermarked portrait reference plates once published]`*

Once the triplets are generated from those portraits, each run passes through the same inspection sequence so errors are attributed consistently rather than after the fact.

### 2.4 Two-pass qualitative observation protocol

To separate compiler errors from rendering errors without numeric scoring, every compiled run undergoes **two sequential inspections** — drafted first with AI-assisted evaluation, then reviewed, corrected, and expanded with my own human observation:

1. **Pass 1 — Prompt-only audit (before viewing video).** Inspect `<case-id>_prompt.txt` directly against the compiler's own constraints and the input brief. Log compiler-side issues first: leaked example phrases, guessed physical traits of an unseen portrait, front-only accessories named on rear-view shots, repeated camera-motion families, recurring emotional arcs, or missing pacing markers.
2. **Pass 2 — Clip and audio inspection.** View each unedited `10`-second clip with audio intact, comparing written directives against timestamped visual and auditory behavior using five descriptive tags:

| Tag | Definition | Analytical role |
|---|---|---|
| **Realized** | The directed element appears visibly or audibly as written. | Identifies what first-pass delegation reliably controls. |
| **Drifted / Leaked** | Present, but altered by competing wording, default priors, or the reference outfit. | Pinpoints cross-dimensional bleed and literalism. |
| **Omitted** | Explicitly directed in the prompt, absent or collapsed in the render. | Reveals `10`-second pacing and attention limits. |
| **Improvised (Helpful)** | Unscripted detail added by a model that strengthens the shot or sequence. | Shows where withheld detail creates genuine value. |
| **Ambiguous** | Too brief or occluded to judge honestly from the footage. | Prevents over-claiming on rapid cuts. |

### 2.5 Methodological limits and threats to validity

Even with logged triplets and two-pass review, five constraints limit what these six runs can legitimately claim:

| Threat | Scope in this study | Boundary / mitigation |
|---|---|---|
| **Single-pass sampling (`n = 1`)** | Cannot distinguish systematic behavior from single-seed variance. | Findings are framed as first-pass feasibility observations, never statistical pass rates. |
| **Cross-run confounding (Rung 3)** | Slots 3–5 vary actor, genre, brief style, and potentially aspect ratio together. | Treated as qualitative range stress tests, not controlled A/B comparisons (only Slots 1 vs. 2 match actor and world). |
| **AI-assisted + single-human review** | Both the AI evaluator and a single human author carry systematic blind spots and confirmation bias. | All verbatim briefs, compiled prompts, and unedited clips stay inspectable for independent reading. |
| **Model shelf life** | Reflects one compiler model and one video generator version on one generation date. | Exact model identifiers, modes, and dates are logged in run metadata. |
| **Single-prompt compiler node** | Running with no separate system instruction increases competition between rules. | Documented explicitly as a design condition and inspected directly during Pass 1. |

---

## Chapter 3. Anatomy of the Intermediate Prompt

*Status: Outlined — to be drafted after Chapters 1–2 are approved.*

- Dissect the locked compiler prompt (stored collapsed in Appendix A) as three distinct layers: **(1) inherited Auteur Script structure** (what survived, dropped, and mutated into an implicit per-shot slot schema), **(2) defensive constraints** (zero-indirection flattening, camera-visible wardrobe, audio/V.O. decoupling, pacing budgets, open-parallax safety, portrait-blind neutrality, and anti-repetition rules), and **(3) deliberate interpretive headroom** (qualitative timing/scale, plain-language optics, emotional intent over micro-blocking, free-form briefs).
- Surface two internal tensions to test directly in Chapter 4: **rule fatigue** inside a single-prompt node and **replacement priors** triggered by negative-example phrasing.

---

## Chapter 4. Observations

*Status: Outlined — awaiting the 6 logged `10s`, `n = 1` runs.*

- Present **Rung 1 vs. Rung 2** side by side (`direct-travel` vs. `compiled-travel`), **Rung 3** range stress tests (`compiled-fantasy`, `compiled-drama`, `compiled-teaser`), and the **`blank-probe`** default-taste test.
- For each run, record the exact brief and settings, Pass 1 prompt-only findings, collapsed verbatim intermediate prompt, rendered clip with contact strip, and Pass 2 observation notes using the five descriptive tags from Section 2.4.
- Close with one compact cross-run qualitative synthesis table comparing shot variety, wardrobe separation, identity consistency, pacing feel, audio behavior, and notable improvisations.

---

## Chapter 5. Discussion: Intent at Every Handoff

*Status: Outlined — awaiting Chapter 4 evidence.*

- Separate observed breakdowns across all **three handoff layers**: **brief-side narrowing** (how phrasing and repeated emotional arcs bias the result before compilation even starts), **compiler-side habits** (rule fatigue, cliché defaults, leaked examples), and **renderer-side artifacts** (outfit bleed, literal interpretation, occlusion, pacing collapse).
- Map the practical boundary between **authored Auteur Script** (persistent human-editable source of truth for continuous scenes) and **compiled intermediate blueprints** (disposable one-shot representation for rapid discontinuous montages).
- Examine what the author trades away — revisability, predictable taste, and shot-level ownership — in exchange for speed and surprise.

---

## Chapter 6. Conclusion

*Status: Outlined — awaiting Chapter 4–5 synthesis.*

- Answer `RQ1`–`RQ4` concisely against the logged evidence.
- Offer grounded guidance for creators deciding where to place the boundary between human direction and model planning.
- Propose concrete follow-up studies (e.g., applying one locked brief across multiple actors as a controlled screen test, repeating a winning compiled prompt across multiple seeds to measure variance, or introducing external randomization before compilation to break default priors).

---

## Appendix

### Appendix A. Locked compiler prompt (verbatim)

<details>
<summary>Expand locked single-prompt compiler instruction (used unchanged for Slots 2–6)</summary>

`[PENDING: Paste the exact verbatim compiler prompt locked for Slots 2–6 before generating the experimental batch.]`

</details>

### Appendix B. Raw prompt logs and contact-strip procedure

`[PENDING: Link standalone research/studies/src/<case-id>-prompt.txt logs and document the exact command used to extract observational frame strips from each 10s render.]`

---

## Revision history

- **Rev 0.5 (Dec 23, 2026):** Updated Disclosure and metadata for `eachlabs.ai` free credits, unpaid independent opinion, and **Gemini Helium** co-writing and AI-assisted evaluation (paired with human review). Added opening buffer paragraphs and bridging transitions across Chapters 1 and 2, removed an unpublished internal file reference, reframed Section 1.3 around learning from single-pass failure exposure and cross-cast exploration, and stripped meta commentary across the document.
- **Rev 0.4 (Dec 23, 2026):** Refactored into a standalone, platform-agnostic observational study with a 6-chapter academic narrative flow.
