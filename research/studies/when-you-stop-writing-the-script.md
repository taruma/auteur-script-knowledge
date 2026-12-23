# You, Everywhere: What Happens When You Let the Model Plan the Shots

*An observational study on delegating shot planning, explicit intermediate prompts, and preserving intent at every handoff.*

> *Working `.md` draft (`Rev 0.6`, pre-run). Will be converted back to `.qmd` once ready to publish.*

| Field | Value |
|---|---|
| **Author** | Taruma Sakti *(co-written with Gemini Helium)* |
| **Date** | Dec 2026 (Pre-run draft) |
| **Spec relation** | Beyond Auteur Script `v0.4.0` (non-normative) |
| **Status** | Rev 0.6 · Abstract, Ch 1 & Ch 2 drafted; Ch 3–6 outlined |
| **Sampling policy** | `10s` clips · `n = 1` single-pass · 20 structured runs (6 triads + 2 capstone) |
| **Generation platform** | eachlabs.ai *(free credits courtesy of eachlabs.ai)* |
| **Video generator** | HappyWan *(model / mode / resolution `TBD`)* |
| **Compiler model** | Text-only LLM *(exact name / version `TBD`; single prompt, no separate system instruction)* |
| **Reference input** | Clean studio portrait *(held constant within comparison pairs; exact assignment `TBD`)* |
| **Evaluation method** | AI-assisted observation (Gemini Helium) + human review |

**Disclosure & funding:** All video generations in this study are run through **eachlabs.ai** using free credits provided courtesy of eachlabs.ai, on **HappyWan** (`n = 1` per run, without rerolls or cherry-picking). I am not paid to conduct or publish this study. Every observation, opinion, and conclusion here is strictly my own and does not reflect the views of eachlabs.ai or any other company. This draft was co-written with **Gemini Helium**, which also assists with structured evaluation alongside my own human review. This is a non-normative observational study and does not alter the **Auteur Script `v0.4.0`** specification.

---

## Abstract

Auteur Script (`v0.4.0`) assumes a human director writes, reads, and revises every scene decision in plain text as the persistent source of truth. This observational study examines what happens when that responsibility is deliberately delegated: given a single reference portrait and a short creative brief (or none at all), how far can generative models plan a coherent, visually varied `10`-second discontinuous montage on a single pass (`n = 1`)?

Rather than treating the task as a software demo or a multi-seed benchmark, the study organizes **20 logged single-pass runs** on **HappyWan** into a **five-level prompt abstraction ladder (`L0`–`L4`)**, grouped into six focused three-run triads and two capstone checks. Early triads hold a single world constant to isolate structure, indirection, aspect geometry, monochrome bias, and `10`-second pacing; later triads introduce a locked text-only compiler, test audio separation, stretch across genres, probe blank-brief prior gravity, and check literalism and seed variance against pre-registered hypotheses (`H1`–`H6`). Every run preserves a complete, inspectable triplet: the input brief and settings, the verbatim intermediate prompt passed to the video generator, and the unedited first-pass clip.

**[PENDING — Results:]** *After generating and inspecting all 20 logged runs, insert 2–3 concise sentences summarizing which hypotheses held, where drift or repetition emerged across the three handoffs, and what the blank-brief pair revealed.*

The underlying thesis reframes the purpose of structured prompting: **Auteur Script is not about syntax — it is about understanding the intent carried by every handoff.** Because all runs use `n = 1` without repeated seeds or automated scoring, findings describe observable first-pass architectural behavior rather than statistical reliability rates.

**Keywords:** Auteur Script · shot planning · prompt compilation · handoffs · intent · discontinuous montage · single-pass (`n = 1`) · qualitative traceability

---

## Narrative Outline

| Chapter | Role | Current status |
|---|---|---|
| **Ch 1. Introduction** | Defines the authoring-vs-delegation problem, states `RQ1`–`RQ4`, explains `n = 1`, and sets scope boundaries. | **Drafted** (ready for review) |
| **Ch 2. Methodology** | Establishes the `L0`–`L4` prompt ladder, triplet logging, 20-run triad design, inspection protocol, limits, and pre-run hypotheses (`H1`–`H6`). | **Drafted** (ready for review) |
| **Ch 3. Anatomy of the Intermediate Prompt** | Dissects the locked compiler prompt across three layers: Auteur Script inheritance, defensive constraints, and intentional interpretive headroom. | Outlined |
| **Ch 4. Observations** | Presents the logged briefs, verbatim compiled prompts, rendered clips, and two-pass audit notes across all 20 runs (`R1`–`R20`). | Outlined (awaiting footage) |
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

With the questions, sampling policy, and review roles defined, the next chapter translates them into a structured, 20-run observational procedure.

---

## Chapter 2. Methodology

Changing several prompt rules at once can yield better-looking clips while hiding which change actually solved the problem. This chapter avoids that trap by separating **prompt architecture** from **genre, audio, and randomness**. It defines a five-level prompt abstraction ladder as foundational theory, sets up a logged triplet pipeline, allocates 20 single-pass runs into six three-run triads plus two capstone checks, outlines the two-pass inspection workflow and its limits, and closes with six falsifiable hypotheses (`H1`–`H6`) to test before any clip is generated.

### 2.1 Foundational theory: the prompt abstraction ladder (`L0`–`L4`)

Delegating a discontinuous `10`-second montage is not a binary choice between *"human writes everything"* and *"model invents everything."* In practice, control shifts gradually across **five distinct levels of abstraction**, depending on **who plans the individual shots** and **whether the renderer must resolve indirect references**:

| Level | Label | Structural shape | Who plans each shot? | Theoretical tradeoff |
|---|---|---|---|---|
| **`L0`** | **Brief-Only** | Plain natural-language request (no blocks, no shot slots) | Video generator | Lowest authoring effort; highest reliance on default planning priors. |
| **`L1`** | **Pillar Brief** | `[INTENT]` + `[CHARACTERS]` + parameterized `[AESTHETIC]` + single high-level `[EXECUTION]` paragraph | Video generator | Clearer global mood and style boundaries; cuts remain unallocated. |
| **`L2`** | **Abstract Shot-Template** | Adds `[EMOTION]` chain + generic shot-role bullets + separate location/wardrobe pool | Split *(template outlines roles; renderer fills concrete details)* | Signals shot variety, but introduces **indirection** (matching bullets against pools). |
| **`L3`** | **Explicit Shot Contract** | Zero indirection — every unnumbered bullet binds landmark, camera-visible outfit, framing, posture, expression, camera move, style, and sound | Human author | Removes cross-referencing burden from the renderer; highest manual authoring cost. |
| **`L4`** | **Compiled Blueprint** | Short brief → **text-only compiler** → **`L3`-shaped output** → video generator | Text-only compiler *(executes shot design)*; video generator *(executes pixels)* | Separates planning from rendering while keeping user effort low; adds compiler bias and wording risk. |

The ladder rests on a simple theoretical expectation: **visual synthesis and editorial shot planning are separate competencies.** When one model is asked to handle both simultaneously inside an indirect or under-specified prompt (`L0`–`L2`), planning variety, outfit replacement, and landmark recall are expected to degrade before pixel quality does. Moving to `L3` removes that planning burden manually; moving to `L4` delegates it to a language model upstream. Testing the transitions step by step reveals *where* each gain actually comes from.

### 2.2 System architecture and triplet logging

To inspect each handoff separately rather than guessing backward from finished pixels, every run archives a complete, unedited **three-part triplet**:

1. **Input record:** Reference portrait identifier, verbatim brief (or prompt), control settings (`Shot Count`, `Hold Beats`, `Voiceover`), aspect ratio setting, generation date, and recorded model identifiers.
2. **Verbatim prompt handed to renderer (`<run-id>_prompt.txt`):** The exact plain-text instruction sent to the video generator — unedited, with no secret retries or cherry-picking. For `L0`–`L3` runs, this is the authored text itself; for `L4` runs, this is the exact raw output emitted by the text-only compiler.
3. **First-pass render (`<run-id>.mp4`):** The unedited `10`-second, `n = 1` video output with original audio preserved.

```mermaid
flowchart LR
  P["Reference Portrait (@image1)"] --> V["Video Generator (10s, n=1)"]
  B["Brief / Authored Prompt + Controls"] --> SW{"L4 compiled?"}
  SW -- "No (L0-L3)" --> BP["Verbatim Prompt (.txt)"]
  SW -- "Yes (L4)" --> C["Text-Only Compiler (single prompt)"]
  C --> BP
  BP --> V
  V --> O["First-Pass Render (.mp4) + Strip"]
  BP --> A["Pass 1: Prompt-Only Audit"]
  O --> A2["Pass 2: Clip Inspection"]
  A --> A2
```

In all `L4` runs, the text-only compiler operates inside a **single plain-text prompt with no separate system instruction**. Structural formatting, behavioral guardrails, and user variables therefore compete inside one context window. Literal aspect-ratio numbers stay out of prompt text across every run and live strictly in the video generator's render settings.

### 2.3 The 20-run triad design (`6 × 3 + 2`)

Rather than scattering runs across unrelated ideas, the study divides **20 single-pass (`n = 1`), `10`-second runs** into **six diagnostic triads (18 runs)** plus **two capstone checks (2 runs)**. Every triad is designed to answer **one bounded question** before moving on.

Crucially, **Triads A, B, and C (`R1`–`R9`) hold a single shared Travel world constant** so prompt structure, visual robustness, and `10`-second pacing physics are isolated before compilation, audio, or genre shifts are ever introduced. *(No run prompts are drafted yet; the table below specifies the experimental contract and expected insight for each slot.)*

#### Triad A — Floor vs. structure (`R1`–`R3`)
*Question: How much visual variety comes purely from adding prompt structure before eliminating indirection?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R1`** | `L0` | Unstructured baseline | Plain brief asking for 10 varied shots across the shared Travel world. | Establishes the renderer's raw default planning floor. |
| **`R2`** | `L1` | Global pillars | Same Travel world wrapped in `[INTENT]`/`[CHARACTERS]`/`[AESTHETIC]` + paragraph `[EXECUTION]`. | Tests whether global style and arc rules break repetitive framing. |
| **`R3`** | `L2` | Abstract shot slots + pool | Same Travel world with `[EMOTION]`, unnumbered generic shot roles, and a separate landmark pool. | Isolates the exact cost of **pool indirection** (dropped cues, leaked outfits). |

#### Triad B — Explicit binding and visual robustness (`R4`–`R6`)
*Question: Does zero-indirection `L3` hold up under monochrome styling and vertical geometry?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R4`** | `L3` | Explicit contract (control) | Same Travel world, `8` shots, `Hold On` (`2× 2s`), named camera-visible outfits baked per bullet, wide frame. | Anchors the clean zero-indirection ceiling used as baseline for later triads. |
| **`R5`** | `L3` | Monochrome bias | Same `R4` shot architecture rendered in strict black-and-white palette. | Tests whether explicit naming defeats monochrome drift toward dark, uniform clothing. |
| **`R6`** | `L3` | Aspect geometry (`9:16`) | Exact `R4` prompt text rendered vertically — **zero wording edits**. | Pure aspect-ratio isolation: catches crop, scale, or foreground-occlusion failures. |

#### Triad C — Ten-second pacing and time-budget physics (`R7`–`R9`)
*Question: Where does shot density shift from breathing rhythm into mechanical pacing or dropped cuts?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R7`** | `L3` | Spacious budget | `6` shots + `Hold On` (`2× 2s` = `4s` held; `~1.5s` avg per remaining cut). | Checks whether fewer cuts produce natural pacing and full landing. |
| **`R8`** | `L3` | Uniform budget (no holds) | `10` shots + `Hold Off` (`~1.0s` avg per cut across `10s`). | Tests whether removing holds triggers a rigid, uniform metronome rhythm. |
| **`R9`** | `L3` | Starved budget | `12` shots + `Hold On` (`2× 2s` = `4s` held; `~0.6s` avg per remaining cut). | Maps the practical cut-drop / merge ceiling inside `10` seconds. |

#### Triad D — Compiler parity and voiceover separation (`R10`–`R12`)
*Question: Can a single-prompt compiler match hand-written `L3`, and how cleanly does off-screen voiceover separate from video?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R10`** | `L4` | Compiler vs. human (`V.O. Off`) | Locked Step 1 compiler given the same Travel intent as `R4` (`8` shots, `Hold On`, `V.O. Off`). | Direct apples-to-apples check of compiled **`L4`** against hand-written **`L3` (`R4`)**. |
| **`R11`** | `L4` | `Auto V.O.` | Same setup as `R10` with `Voiceover = Auto` (off-screen guard active). | Checks whether compiler-invented narration leaks sighs or drifts in placement. |
| **`R12`** | `L4` | `Custom V.O.` | Same setup as `R10` with an exact user-written line (off-screen guard active). | Checks verbatim line fidelity and lip-sync suppression on camera. |

#### Triad E — One locked compiler across creative registers (`R13`–`R15`)
*Question: Without editing the compiler instruction, how far does one prompt architecture stretch across distinct genres?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R13`** | `L4` | Original fantasy | Brief describing a cohesive, non-existing world with zero IP, author, or brand references. | Tests world-building consistency without relying on familiar real-world landmarks. |
| **`R14`** | `L4` | Drama / screen test | Brief emphasizing stillness, subtle close-up acting shifts, `Hold On`, and `V.O. Off`. | Tests whether a montage compiler can slow down to hold face and performance. |
| **`R15`** | `L4` | Cinematic teaser | Brief built from concrete objects, physics, and stakes — **zero genre buzzwords**. | Tests trailer-scale energy derived strictly from physical cues rather than labels. |

#### Triad F — Brief format and compiler prior gravity (`R16`–`R18`)
*Question: What does the compiler default to when given nothing — and how strongly does brief writing style shift the plan?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R16`** | `L4` | Blank brief (#1) | Completely empty creative brief (`V.O. Off`). | First raw snapshot of default world, palette, framing, and emotional arc. |
| **`R17`** | `L4` | Blank brief (#2) | Exact same empty brief run a second time. | Separates genuine randomness from **repeating prior gravity** across blank runs. |
| **`R18`** | `L4` | Keyword-soup brief | Same core world as `R13` or `R14`, rewritten as terse `field \| tokens` instead of prose. | Tests whether compressed structured tokens shift shot richness or fidelity versus prose. |

#### Capstone pair — Edge-case literalism and variance check (`R19`–`R20`)
*Question: Do targeted defensive rules hold under stress, and how stable is one compiled prompt on a fresh seed?*

| Run | Level | Variable isolated | What we do | Insight expected |
|---|---|---|---|---|
| **`R19`** | `L4` | Rear-view / accessory stress | Brief deliberately inviting rear-tracking shots, accessories, and active postures. | Stress-tests **camera-visible wardrobe phrasing** against hallucinated front-only details. |
| **`R20`** | `L4` | Seed variance check | Exact `R10` compiled prompt (`<R10>_prompt.txt`) re-run untouched on a new seed. | Gives one concrete visual check of how much variation stems from seed luck versus structure. |

Three operating rules bind the 20 runs together:

1. **One triad, one primary question:** Variables outside the triad's isolated column stay fixed wherever feasible.
2. **One locked compiler prompt (`R10`–`R19`):** The Step 1 compiler instruction is frozen before `R10` runs (archived in Appendix A once locked).
3. **Every slot stays traceable:** No failed run is silently replaced or skipped; unexpected failures are treated as primary findings.

With the run matrix defined, the next section sets a light, consistent policy for the reference portraits fed into those runs.

### 2.4 Reference input policy

Cast identity is intentionally **not** an experimental variable in this study. Runs may use any clean, unwatermarked studio portrait with a neutral backdrop and clearly identifiable everyday clothing — allowing both facial likeness and unintended **reference-wardrobe bleed** to be spotted immediately on screen.

Two constraints keep comparisons honest:

1. **Hold the portrait constant inside direct pairs:** `R1`–`R4`, `R5`–`R6`, `R10`, and `R20` must share the exact same reference portrait so differences reflect prompt design rather than facial features or source clothing.
2. **Variety elsewhere is welcome:** Later exploratory runs (`R11`–`R19`) may keep the same portrait or swap across clean studio portraits to watch how similar ideas behave across different faces without conflating cast with structure. Exact portrait IDs will be recorded per run inside Chapter 4.

Once each run produces its verbatim prompt and `10`-second clip, the same two-pass review workflow evaluates both text and footage.

### 2.5 Two-pass qualitative observation protocol

To separate upstream wording flaws from downstream rendering artifacts without numeric scoring, every run undergoes **two sequential inspections** — structured first with an AI evaluator, then reviewed, corrected, and expanded through my own human observation:

1. **Pass 1 — Prompt-only audit (before viewing video).** For `L4` runs (`R10`–`R19`), inspect `<run-id>_prompt.txt` directly against the input brief and compiler constraints *before* playing the clip. Log compiler-side defects first: echoed example phrases, guessed physical traits of an unseen portrait, front-only accessories named on rear-view shots, repeated camera-motion families, recurring emotional arcs, or missing hold markers.
2. **Pass 2 — Clip and audio inspection.** Watch each unedited `10`-second clip with audio intact (supplemented by sampled contact strips), tagging written cues with five descriptive labels:

| Tag | Definition | Analytical role |
|---|---|---|
| **Realized** | The directed element appears visibly or audibly as written. | Identifies what first-pass control reliably delivers. |
| **Drifted / Leaked** | Present, but altered by competing phrasing, default priors, or the reference outfit. | Pinpoints cross-dimensional bleed and noun literalism. |
| **Omitted** | Explicitly directed in the prompt, absent or merged in the render. | Reveals `10`-second shot-budget and attention ceilings. |
| **Improvised (Helpful)** | Unscripted detail added by a model that strengthens the shot or sequence. | Highlights where withheld detail creates genuine value. |
| **Ambiguous** | Too brief, fast, or occluded to judge honestly from the footage. | Prevents over-claiming on ultra-rapid cuts. |

*Sampling precision note:* Contact strips and automated frame sampling at roughly `1` frame per second (`~10` frames across `10s`) can miss ultra-brief `0.5–0.6s` flashes — especially in `R9`. Any cut that cannot be verified cleanly against playback is marked **`Ambiguous`** rather than guessed.

### 2.6 Methodological limits and threats to validity

Even a 20-run triad design carries clear boundaries that govern what the eventual findings can legitimately claim:

| Threat | Scope in this study | Boundary / mitigation |
|---|---|---|
| **Single-pass sampling (`n = 1`)** | Individual clips cannot establish statistical pass rates. | Findings describe first-pass failure pathways and qualitative shifts; `R20` adds one explicit seed-variance check. |
| **Sub-second cut sampling** | `~1 fps` strips can miss `0.5–0.6s` cuts in high-density runs (`R8`–`R9`). | Direct video playback supplements strips; uncertain rapid cuts are tagged `Ambiguous`. |
| **Cross-genre confounding (Triad E)** | `R13`–`R15` vary register, brief phrasing, and potentially aspect ratio together. | Read as qualitative generalization tests, not strict A/B comparisons. |
| **AI-assisted + single-human review** | Both an AI evaluator and one human author carry systematic blind spots and confirmation bias. | Verbatim briefs, intermediate prompts, and unedited clips stay inspectable for independent verification. |
| **Model shelf life** | Results capture one compiler model and one video generator version on one generation date. | Exact model identifiers, modes, and dates are logged in run metadata. |
| **Single-prompt compiler node** | Running with no separate system instruction increases competition between rules. | Treated explicitly as a design condition and inspected directly during Pass 1. |

Taken together, the ladder, triad matrix, logging protocol, and stated limits let the study commit to sharp expectations before generating a single frame.

### 2.7 Pre-run hypotheses (`H1`–`H6`)

Grounded in prior observation of single-pass montage behavior, six falsifiable hypotheses are registered ahead of generation. Each maps directly to specific runs and states what evidence would overturn it:

| ID | Hypothesis (educated prediction) | Primary test runs | Evidence that would **falsify** it |
|---|---|---|---|
| **`H1`** | **Structure helps, indirection still breaks.** Moving from `L0` → `L1` → `L2` improves framing intention modestly, **but** fails to stop dropped landmarks, repetitive framing, or reference-wardrobe bleed until pool indirection is removed (`L3`). | `R1`–`R4` | `R2` or `R3` achieves clean landmark landing, distinct outfits, and varied framing comparable to `R4` with zero leaks. |
| **`H2`** | **Explicit binding resists monochrome & aspect drift — except occlusion.** `L3` keeps high shot and wardrobe adherence in both B&W (`R5`) and vertical `9:16` (`R6`), **except** where wide foreground-crossing moves obstruct the narrow vertical frame. | `R4`–`R6` | `R5` collapses back to uniform dark reference clothes despite explicit naming, or `R6` drops multiple shots purely from vertical aspect. |
| **`H3`** | **Ten-second pacing obeys a hard hold-budget curve.** `6` shots + `Hold On` breathes cleanly (`R7`); `10` shots + `Hold Off` trends toward a uniform `~1.0s` metronome cadence (`R8`); `12` shots + `Hold On` drops or merges cuts due to `~0.6s` non-hold starvation (`R9`). | `R7`–`R9` | `R8` shows varied, non-uniform cut durations without holds, **or** `R9` lands all `12` distinct shots cleanly alongside both full `2s` holds. |
| **`H4`** | **Compiler parity carries wording and audio drift.** A single-prompt `L4` compiler approaches hand-written `L3` adherence (`R10` vs. `R4`), **yet** introduces subtle phrasing risks (e.g., unintended posture/tone words or stock jargon) and shows greater placement drift or lip-sync risk under `Auto`/`Custom` V.O. than `V.O. Off`. | `R10`–`R12` *(vs. `R4`)* | `R10` matches or exceeds `R4` cleanly with zero rule slips, and both `R11` and `R12` place off-screen V.O. accurately with zero sigh/lip-sync artifacts. |
| **`H5`** | **Prior gravity persists beneath one flexible compiler.** The locked compiler generalizes across Fantasy, Drama, and Teaser (`R13`–`R15`), **but** two identical blank runs (`R16` vs. `R17`) converge on overlapping regions, moods, or shot-order skeletons — and `R18` (keyword soup) produces noticeably crisper or flatter separation than prose. | `R13`–`R18` | `R16` and `R17` invent genuinely unrelated regions, palettes, emotional arcs, and shot-order openings with no overlapping motifs. |
| **`H6`** | **Visibility rules curb literalism; seeds shift micro-detail.** Camera-visible-only wardrobe phrasing avoids hallucinated front-only accessories on rear-tracking shots (`R19`), while re-running `<R10>_prompt.txt` on a new seed (`R20`) preserves macro structure and adherence while shifting local visual details and cut micro-timing. | `R19`, `R20` *(vs. `R10`)* | `R19` still paints front-only items onto rear-facing shots despite clean Pass 1 wording, or `R20` diverges structurally (dropping shots/holds or leaking reference wardrobe). |

---

## Chapter 3. Anatomy of the Intermediate Prompt

This chapter turns from experimental procedure to the text artifact itself, unpacking why the locked compiler prompt looks the way it does before examining rendered footage.

*Status: Outlined — to be drafted once Chapter 2 is finalized.*

- Dissect the locked compiler prompt (stored collapsed in Appendix A) as three distinct layers: **(1) inherited Auteur Script structure** (what survived, dropped, and mutated into an implicit per-shot slot schema), **(2) defensive constraints** (zero-indirection flattening, camera-visible wardrobe, audio/V.O. decoupling, pacing budgets, open-parallax safety, portrait-blind neutrality, and anti-repetition rules), and **(3) deliberate interpretive headroom** (qualitative timing/scale, plain-language optics, emotional intent over micro-blocking, free-form briefs).
- Surface two internal tensions to test directly in Chapter 4: **rule fatigue** inside a single-prompt node and **replacement priors** triggered by negative-example phrasing.

---

## Chapter 4. Observations

With the experimental design and compiler anatomy established, this chapter records the raw evidence from all 20 single-pass runs in triad order.

*Status: Outlined — awaiting `R1`–`R20` generation.*

- Present **Triads A–F (`R1`–`R18`)** and **Capstone checks (`R19`–`R20`)** in sequence, scoring each triad's stated question against `H1`–`H6` without numeric grades.
- For each run, archive the input record, Pass 1 prompt-only audit (where applicable), collapsed verbatim prompt, unedited `10`-second clip with contact strip, and Pass 2 observation tags from Section 2.5.
- Close with one compact cross-triad synthesis table summarizing confirmed, partial, and falsified hypotheses.

---

## Chapter 5. Discussion: Intent at Every Handoff

Stepping back from individual clips, this chapter interprets what broke where — and what that means for writing scenes versus delegating montages.

*Status: Outlined — awaiting Chapter 4 evidence.*

- Separate observed breakdowns across all **three handoff layers**: **brief-side narrowing** (how phrasing and repeated emotional arcs bias the result before compilation even starts), **compiler-side habits** (rule fatigue, prior gravity, leaked examples), and **renderer-side artifacts** (outfit bleed, literal interpretation, occlusion, pacing collapse).
- Map the practical boundary between **authored Auteur Script** (persistent human-editable source of truth for continuous scenes) and **compiled intermediate blueprints** (disposable one-shot representation for rapid discontinuous montages).
- Examine what the author trades away — revisability, predictable taste, and shot-level ownership — in exchange for speed and surprise.

---

## Chapter 6. Conclusion

This closing chapter brings the findings back to the four research questions and six pre-run hypotheses defined at the outset.

*Status: Outlined — awaiting Chapter 4–5 synthesis.*

- Answer `RQ1`–`RQ4` and report final verdicts on `H1`–`H6` concisely against the logged evidence.
- Offer grounded guidance for creators deciding where to place the boundary between human direction and model planning.
- Propose concrete follow-up studies (e.g., running one winning brief across multiple portraits as a controlled screen test, repeating one prompt across `n = 5` seeds to quantify variance, or injecting external randomization before compilation to break default priors).

---

## Appendix

### Appendix A. Locked compiler prompt (verbatim)

<details>
<summary>Expand locked single-prompt compiler instruction (used unchanged for R10–R19)</summary>

`[PENDING: Paste the exact verbatim compiler prompt locked for R10–R19 before generating Triad D–Capstone.]`

</details>

### Appendix B. Run prompts, raw logs, and contact-strip procedure

`[PENDING: Link standalone research/studies/src/<run-id>-prompt.txt files (R1–R20) and document the exact command used to extract observational frame strips from each 10s render.]`

---

## Revision history

- **Rev 0.6 (Dec 23, 2026):** Reworked Chapter 2 around the five-level prompt abstraction ladder (`L0`–`L4`), foundational planning-vs-rendering theory, a structured **20-run triad design** (`6 × 3 + 2`), cast-decoupled reference policy, `~1 fps` sampling-precision disclosure, and six pre-run falsifiable hypotheses (`H1`–`H6`). Synced Abstract, Narrative Outline, Chapter 1 transition, Chapter 4 outline, and Appendix placeholders.
- **Rev 0.5 (Dec 23, 2026):** Updated Disclosure and metadata for `eachlabs.ai` free credits, unpaid independent opinion, and **Gemini Helium** co-writing and AI-assisted evaluation (paired with human review). Added chapter opening buffer paragraphs, removed an unpublished internal file reference, reframed Section 1.3 around single-pass failure exposure, and stripped meta commentary.
- **Rev 0.4 (Dec 23, 2026):** Refactored into a standalone observational study with a 6-chapter academic narrative flow.
