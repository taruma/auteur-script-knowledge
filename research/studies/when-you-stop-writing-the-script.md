# You, Everywhere: What Happens When You Let the Model Plan the Shots

*Behind the scenes of a tiny prompt-design app — and what it taught me about intent at every handoff.*

> **Temporary `.md` draft** (Rev 0.2 — pre-generation) for easier reading and editing in Antigravity. Listed temporarily in `_quarto.yml` so `quarto preview` can render it. Once reviewed and the fresh HappyWan clips land, I'll convert it back to `.qmd` with ` ```{mermaid} `, glossary popovers, portrait plates, and video embeds. *(Note: newly drafted first-person prose should be reviewed before publishing and logged in `AUTHOR_REVIEW.md`.)*

| Field | Value |
|---|---|
| **Author** | Taruma Sakti |
| **Date** | Dec 2026 (Pre-run draft) |
| **Spec relation** | Beyond Auteur Script `v0.4.0` (non-normative) |
| **Status** | Skeleton · Rev 0.2 (pre-generation, ready for voice & run review) |
| **Sample policy** | `10s` clips · `n = 1` single-pass (6 logged slots) |
| **Generator** | HappyWan *(model / mode / resolution `TBD`)* |
| **Compiler LLM** | Text-only LLM *(exact name / version `TBD`)* |
| **Cast (Vector Film)** | Rosa, Mark, Arthur, Fiona *(assignments `TBD`)* |
| **Method** | Qualitative traceability (no `eval`, no numeric scores) |

**Disclosure & funding:** I self-funded and directed this study myself. All primary clips will be generated on **HappyWan** at single-pass cost (`n = 1` per run, no cherry-picked rerolls). No automated evaluation pipeline, external sponsor, or partner credits are involved. This is an exploratory field essay — it doesn't change the published **Auteur Script `v0.4.0`** specification.

---

## Abstract

In *Format Doesn't Matter. Intention Does.* (Dec 2026), I ended with a warning about AI prompt enhancers: *"If the model writes half the shot for you, how much of it is still yours?"* This essay is me walking straight into that exact trap on purpose — behind the scenes of a small tool I started building called **You, Everywhere**.

The original goal was simple: feed in a single actor portrait, skip writing a script line by line, and get a `10`-second cinematic montage of that person traveling around the world without feeling flat or repetitive. (Honestly, calling it an "app" is generous. At its core, it's prompt engineering wearing a thin UI.)

When I tried the naive version — just asking the video model for *"a 10-shot list with different angles"* — the model didn't plan with nearly as much visual variety as an LLM. When I handed it an explicit, pre-solved shot list instead, the adherence jumped right away. That shifted the real problem one step upstream: **how do I get a short initial brief to produce the exact shot list and details that still match my intent?**

I trace that progression in three parts: the earlier black-box pilot (kept here strictly as text-only backstory because it hid the exact compiled prompts I needed to inspect), a three-layer breakdown of the **Step 1 compiler prompt** (*Auteur Script DNA*, *prompt-engineering scar tissue*, and *deliberate model interpretation*), and a pre-registered batch of **6 fresh `n = 1` HappyWan runs** using one locked compiler prompt stretched across a naive-vs-compiled Travel pair, Fantasy, Drama/Screen Test, Cinematic Teaser/Trailer, and a completely blank brief.

**[PENDING — Results:]** *After generating and watching the 6 logged HappyWan clips, add 2–3 plain sentences on what landed on the first pass, where intent drifted or leaked, and what surprised me.*

What I'm really trying to show here has nothing to do with brackets or arrows. **Auteur Script isn't about how you write the script — it's about understanding the intent behind every prompt you hand off to a model.**

**Keywords:** Auteur Script · You, Everywhere · prompt compilation · intent · single-pass (`n = 1`) · discontinuous montage · HappyWan · qualitative traceability

> [!NOTE]
> **Pre-generation draft.**
> No fresh Phase II footage is claimed here yet. Sections marked **`[PENDING]`** stay empty until the exact briefs, verbatim compiled prompts (`.txt`), and first-pass `10s` renders (`.mp4`) are saved and watched.

---

## 1. The Confession: I Built the Thing I Warned About

At the end of *Format Doesn't Matter. Intention Does.*, I wrote something I genuinely meant: formatting doesn't save a scene, intention does — and if an AI prompt enhancer writes half the shot for you, you quietly lose control of what you wanted to make.

Naturally, a week later, I wanted to break my own rule. 😅

I had a very specific, very practical itch. Usually when I generate video, I start from **a single character image** and write out a scene carefully. This time I didn't want a full dialogue scene. I wanted a **10-second montage** — one actor traveling across completely different places in the world, changing outfits and lighting on every cut, looking unique, cinematic, and alive instead of monotonous.

So I started putting together a tiny prototype called **You, Everywhere**.

Let me be honest right up front: it's not really an app. There's no complex video engine or timeline editor hiding under the hood. It's mostly **prompt design wearing a clean sidebar**.

And the more I tinkered with it, the clearer a bigger point became — one that actually circles right back to Auteur Script:

> **Auteur Script isn't about learning a syntax. It's about understanding the intent of every single prompt you hand off to the model.**

When you hand a prompt straight to a video generator, you're making a bet on what it can plan on its own. When you hand a brief to an LLM compiler first, you're making a *different* bet — one about which decisions you're willing to delegate, and which ones you refuse to give up.

### 1.1 What this essay wants to achieve

Unlike the [Grocery Run Evaluation](grocery-run-seedance-eval.qmd), there's **no automated `eval`**, no probability scoring, and no model leaderboard here. I'm writing this for three simple reasons:

1. **Test the limit of brief-only interpretation.** How far does a video model actually get when you just say *"create a 10-shot list with different angles"* — before an LLM steps in to plan for it?
2. **Open up the middle layer.** Dissect what the Step 1 compiler prompt actually *is*: part Auteur Script habits, part scar tissue from failed runs, and part deliberate room for the model to surprise you.
3. **Keep receipts.** Save every exact input brief, verbatim compiled prompt (`.txt`), and first-pass `10s` clip (`.mp4`) side by side so anyone reading can judge for themselves instead of taking my word for it.

### 1.2 Why `n = 1` (single-pass) is the whole point

Benchmarks love running the same prompt five or ten times to average out seed luck. I get why — that's useful if you're scoring two engines head to head.

That's just not how I actually work. Besides saving money, **sometimes the first pass already gives you what you want.** Reroll math doesn't make sense when you're trying to answer a solo-creator question: *does this prompt structure hold up on the first try?*

The honest tradeoff is simple: with `n = 1`, any single clip could be a lucky roll or an unlucky one. So I'm not claiming pass rates or statistical reliability here — only **what visibly happened on the first pass, and why.**

---

## 2. How I Got Here: The "You, Everywhere" Progression

*A quick, honest recap of the earlier pilot — kept strictly as text-only backstory. I'm not publishing those early video clips because the late app runs hid the exact intermediate prompts (`output_llm`) that went to the video model. If I can't show you the prompt that actually ran, I can't fairly blame the compiler or the renderer for what happened.*

The whole design unfolded in four steps:

1. **Step 1 — The naive ask (*"create a 10-shot list with different angles"*).**
   My first instinct was the laziest possible one (the good kind of lazy, at first): drop one portrait, describe a vibe, and tell the video model to invent 10 different angles across different places.
   It didn't plan nearly as well as an LLM. Instead of feeling like a curated world tour, the framing fell back into repetitive, safe patterns. The video model can *draw* astonishing things — it just doesn't *diversify a shot list* with the same editorial variety an LLM does.

2. **Step 2 — Explicit shot lists (playing to what the model is actually good at).**
   Once I stopped asking the video model to invent the whole plan and handed it a detailed, concrete shot list instead, the jump was obvious. Because the video model has strong **prompt adherence** — and its own distinct visual sensitivity — telling it what each cut should actually *show* let it shine where it was strongest.

3. **Step 3 — The real question moves upstream.**
   Great — explicit shot lists worked. That immediately created a brand-new problem: *how do I actually get that shot list and all those details without hand-writing every bullet myself?*
   That's where **You, Everywhere** turned into a two-stage pipeline:
   **Minimal Brief → Text-Only Compiler LLM → Detailed Shot-List Prompt → Video Model.**
   One by one, real failures forced real rules into that Step 1 compiler prompt — dropping variable pools that caused missed shots, naming contrasting garments so the portrait's studio outfit wouldn't bleed back in, limiting garment details to what the camera can actually see, guarding against accidental sigh loops or lip-sync during voiceover, and learning why `10s` pacing breaks when you cram too many cuts without breathing room.

4. **Step 4 — Stretching past travel (Fantasy → Drama → Cinematic Teaser / Trailer).**
   Once the compiler worked for travel montages, I got curious. What happens if I keep the **exact same Step 1 compiler prompt** and just change the brief and controls?
   I pushed it into **fantasy**, into **quiet drama / screen-test** territory, and most recently into a **cinematic teaser / trailer** feel — the actor looking like they belong inside a movie preview, not a vacation reel.

And right in the middle of those black-box tests, I hit the wall that sparked *this* article: the UI was neat, the outputs looked exciting, and **I couldn't see the exact compiled prompt (`output_llm`) that made each video.** That ruins the learning loop. So I stepped back to re-run it cleanly, with every prompt logged in plain text.

---

## 3. What Actually Broke (and Didn't) in Auteur Script

In `FRAMEWORK_INTENT.md` and the [Blueprint](../../start/blueprint.qmd), Auteur Script is built for a memory problem: *you* write a scene in plain text, the script is the source of truth, and a week later you can open it up and tweak one line without rebuilding the room.

In **You, Everywhere**, that contract flips upside down:

| Habit | Usual Auteur Script (`v0.4.0`) | You, Everywhere (Compiled Montage) |
|---|---|---|
| **Who plans the shots?** | I do — line by line. | A text-only LLM compiler invents them from a short brief (or nothing). |
| **What is the text?** | Persistent source of truth. | A disposable middleman passed once to the video model. |
| **Continuity** | Same world, props, and axis across views (unless montage). | Intentionally broken on every cut — new place, new outfit, new light. |
| **Inside `[EXECUTION]`** | Ordered Macro-States with `->`-chained Sub-States. | Plain-English shot bullets in `[SHOTLIST]`, plus a short closing contract. |
| **How you fix it** | Compare render to script; patch one decision. | Save the brief + compiled prompt + clip; trace where intent drifted. |

If you stop at the surface, it looks like I threw Auteur Script away.

Look closer, though, and the core idea survived completely intact — it just changed *who* was filling in the slots. In [Scene topologies](../../language/topologies.qmd), unnumbered `[CAM]` already lets you sever state inheritance between lines for montage cuts (like in [*Where the Room Breaks*](../../scripts/where-the-room-breaks.qmd)). This workflow just pushes that idea off a cliff: every cut is a brand-new world, yet the discipline of **explicit per-shot binding** is the exact reason it holds together.

---

## 4. What the Step 1 Compiler Prompt Really Is (Three Layers)

When I stepped back and actually read my own Step 1 compiler prompt from top to bottom, I realized it wasn't one neat template. It was **three different disciplines mashed into one plain-text instruction**.

*(The full locked compiler prompt sits collapsed in [Appendix A](#appendix-a-locked-step-1-compiler-prompt) so this body stays readable — and so anyone can inspect or re-test it verbatim.)*

### 4.1 Layer 1 — Auteur Script DNA (what survived, dropped, and mutated)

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
    C5["[SHOTLIST] — prose bullets"]
    C6["[EXECUTION] — closing contract"]
  end
  A1 --> C1
  A2 -. "dropped" .-> C2
  A3 --> C4
  A4 -. "dropped" .-> C5
  A5 -. "split & flattened" .-> C5
  A5 -. "repurposed" .-> C6
```

- **What stayed:** Clean Macro-Block separation (`[INTENT]`, `[AESTHETIC]`, `[EXECUTION]`), isolating `@image1` once inside `[CHARACTERS]` so it never leaks into every shot line, bracketed pacing markers like `[HOLD FOR 2 SECONDS]`, and curly-brace vocal delivery (`Subject says (V.O., ...) {...}`).
- **What disappeared:** `[LOGIC]` (no persistent room physics to protect), `[OPENING]` (no shared opening anchor), numbered `[CAM 01]` setups, and inline `->` chaining operators.
- **What mutated:** Even without `->`, every `[SHOTLIST]` bullet secretly enforces a **fixed 9-slot prose layout**: *optional hold tag → framing & qualitative scale → subject/body part → camera-visible wardrobe → unique landmark → natural posture → expression (or `no face`) → unique camera move → `Style:` → `Sound:`*. Plain prose took over the exact separation-of-concerns job that inline tags normally handle.

### 4.2 Layer 2 — Prompt engineering as scar tissue

Almost every strict line in the compiler is there because an earlier run bit me first. None of this came from theory — it's accumulated scar tissue:

| Compiler rule | What it really is | The failure it tries to stop |
|---|---|---|
| Write every detail inline per bullet (no pool lookups) | Zero-indirection flattening | Dropped shots and missed locations when the video model has to cross-reference a list. |
| Name a contrasting outfit per shot — **camera-visible only** | Positive binding + optical check | Studio portrait outfit bleeding back in, or front-only items (like necklaces) showing up on rear-angle shots. |
| Avoid the word `"breath"`, global sighs, and vocal chants | Negative hygiene guard | Accidental sigh/pant loops or chant hits triggered by stray words. |
| Keep mouth closed / quiet smile during off-screen V.O. | Audio-visual separation | The video model lip-syncing a narration line as if it's dialogue. |
| Cap `[HOLD FOR 2 SECONDS]` tags; anti-stall note when Off | `10s` pacing math | Cramped micro-cuts when holds eat too much time, or a slow finale stalling out the front half. |
| Open-parallax framing (no thick foreground pillars dead center) | Aspect-ratio safety | Wipes that feel cinematic wide, but swallow the actor whole in vertical `9:16`. |
| Never guess hair, age, skin tone, or gender of unseen `@image1` | Blind-input honesty | Step 1 LLM inventing traits for a portrait it literally cannot see. |
| Anti-repetition bans & varied camera-motion families | Fighting default priors | The LLM falling back on the same postcard locations, boot-macro openers, and wide horizon endings. |

### 4.3 Layer 3 — Deliberate model interpretation (where I stop talking)

Just as important as the rules I *added* is the stuff I intentionally **left out**.

This goes straight back to **Boundaries, Not Handcuffs** in the [Blueprint](../../start/blueprint.qmd) — pushing it to see how small the boundary can get before the model drifts:

- **Qualitative scale and timing (no timestamps, no percentages).** I'd rather let the video model feel natural cut cadence inside `10s` than force brittle arithmetic it fights against.
- **Free-form user input (even completely blank).** A brief can be casual vibes, keyword soup, beat notes, or a movie-prose paragraph — the compiler decides the cohesion, styling, and match cuts.
- **Open-parallax bounds, not rigid blocking.** Only block what hides the face; let depth layers, weather, and reflections breathe.
- **Plain-language optics.** No camera brands or film-stock jargon — trust native light, texture, and lens behavior.
- **Emotional intent over muscle choreography.** Give the feeling, not eyebrow coordinates, so small movements and wind/cloth physics stay natural.

### 4.4 Two uncomfortable flaws hiding inside my own compiler

To stay honest, there are two contradictions baked right into this prompt that I want to watch closely in the fresh runs:

1. **Rule fatigue.** Cramming twenty-plus *"Do NOT"* and *"Never"* lines into one prompt increases the odds the compiler quietly skips a rule — especially on edge cases.
2. **Replacement priors.** Whenever you tell an LLM *"don't use clichés — try something like X or Y,"* you haven't really removed the cliché. You may have just handed it a brand-new default to repeat. Checking `<case-id>_prompt.txt` *before* watching the video will tell me right away if my own examples leaked straight through.

---

## 5. The Fresh Test Plan (6 Logged HappyWan Runs, `n = 1`)

This time there are **zero hidden prompts**. Every run saves a clean three-part record before I write a single conclusion:

1. **Input record:** Cast portrait, verbatim brief, controls (`Shot Count`, `Hold Beats`, `Voiceover`, `Aspect Ratio`), date, exact compiler LLM name/version, and HappyWan model/mode/resolution.
2. **Verbatim compiled prompt (`<case-id>_prompt.txt`):** The exact text handed to HappyWan — unedited.
3. **First-pass clip (`<case-id>.mp4`):** The exact `10s`, `n = 1` output, audio untouched.

```mermaid
flowchart LR
  P["Portrait (@image1)"] --> V["HappyWan (10s, n=1)"]
  B["Minimal Brief + Controls"] --> C["Text-Only Compiler LLM"]
  C --> BP["Saved Verbatim Prompt (.txt)"]
  BP --> V
  V --> O["First-Pass Clip (.mp4) + Strip"]
  BP --> A["Manual Dual Audit"]
  O --> A
```

### 5.1 What I'm testing (four questions, no scores)

- **Baseline limit:** How far does a video model actually get on *"create a 10-shot list with different angles"* with **no** compiler LLM?
- **Same prompt, stretched wide:** Using the **exact same Step 1 compiler prompt**, what shifts when I swap only the brief and controls across **Travel, Fantasy, Drama / Screen Test, and Cinematic Teaser / Trailer**?
- **Compiler vs. renderer blame:** When something goes wrong (or feels off), was the bug *already inside `<case-id>_prompt.txt`*, or did HappyWan introduce it during rendering?
- **What stays mine:** What do I gain by letting the model plan — and what quiet creative control do I give up?

### 5.2 The 6-slot matrix (`10s`, `n = 1`, zero wasted slots)

I'm keeping **cast-to-world pairings and aspect ratios as editable slots** until I lock the actual generation run. One actor plays both `naive-travel` and `compiled-travel` so the naive-vs-compiled contrast stays apples-to-apples; the other three actors cover Fantasy, Drama / Screen Test, and Cinematic Teaser / Trailer; slot 6 drops the brief completely.

| Slot | Case ID | Cast (`@image1`) | Aspect | Mode / Brief | Compiler | Controls (`Shots / Hold / V.O.`) | What this slot tests |
|---|---|---|---|---|---|---|---|
| 1 | `naive-travel` | `[TBD — Actor A]` | `[TBD]` | **Travel** — naive *"create a 10-shot list with different angles"* | **None** (direct) | — | Raw planning limit of the video model |
| 2 | `compiled-travel` | `[TBD — Actor A]` | `[TBD]` | **Travel** — same world/intent as Slot 1 | Locked Step 1 | `[TBD]` | Direct contrast vs. Slot 1 (same actor, same world) |
| 3 | `compiled-fantasy` | `[TBD — Actor B]` | `[TBD]` | **Fantasy** | Locked Step 1 | `[TBD]` | One compiler stretched into world-building/action |
| 4 | `compiled-drama` | `[TBD — Actor C]` | `[TBD]` | **Drama / Screen Test** | Locked Step 1 | `[TBD]` | Quiet presence, face & pacing headroom |
| 5 | `compiled-teaser` | `[TBD — Actor D]` | `[TBD]` | **Cinematic Teaser / Trailer** | Locked Step 1 | `[TBD]` | Movie-preview scale without genre buzzwords |
| 6 | `blank-probe` | `[TBD — Any 1]` | `[TBD]` | **Blank brief** (zero user direction) | Locked Step 1 | `[TBD]` | Default compiler + video-model taste (prior gravity) |

### 5.3 Cast portraits (Vector Film archive)

All four portraits are clean, unwatermarked studio shots on white backdrops. Better yet, each actor's studio outfit creates an easy visual alarm bell: if that shirt, coat, sweatshirt, or cardigan sneaks back into a shot, I'll spot the bleed immediately.

| Cast (`@image1`) | Unmistakable visual anchors | Studio backdrop | Outfit bleed watch | Assigned slot |
|---|---|---|---|---|
| **Rosa** | Dark wavy shoulder-length bob with **bleached blonde front streak**; dark brown eyes | White studio | Plain **dark navy crew-neck T-shirt** | `[TBD]` |
| **Mark** | Wavy dark hair with silver-grey temples; mustache & light chin stubble | White studio | **Brown herringbone overcoat + dark olive ribbed turtleneck + black vest** | `[TBD]` |
| **Arthur** | Receding short light-brown hair; full trimmed auburn/ginger beard; blue-grey eyes | White studio | **Faded navy/charcoal crew-neck sweatshirt** | `[TBD]` |
| **Fiona** | Straight chestnut hair with **full straight-across bangs**; pale green-grey eyes | White studio | **Chunky oatmeal/beige cable-knit cardigan** | `[TBD]` |

*`[PENDING: add unwatermarked portrait plates under research/studies/assets/ once published]`*

### 5.4 Manual two-pass inspection (no `eval`)

1. **Prompt-only check (before hitting play on the video).** Read `<case-id>_prompt.txt` against the compiler's own rules first — catch leaked examples, portrait guesses, front-only props on rear shots, duplicate camera moves, or broken hold pacing *before* blaming HappyWan.
2. **Clip inspection.** Watch each `10s` clip with sound and tag what actually happened using five plain words (no scores, no percentages):

| Tag | What it means |
|---|---|
| **Realized** | The written cue shows up visibly or audibly as asked. |
| **Drifted / Leaked** | There, but pulled sideways by another cue or the portrait outfit. |
| **Omitted** | Written clearly in the prompt, missing or merged in the video. |
| **Improvised (Helpful)** | Unscripted detail the model added that made the shot stronger. |
| **Ambiguous** | Too fast or covered to judge honestly — no guessing. |

---

## 6. Logged HappyWan Runs (`n = 1`)

*All 6 slots stay empty until the fresh triplets (`.txt` + `.mp4`) are saved.*

### 6.1 Slot 1 — `naive-travel` (no compiler)
- **Actor / Aspect / Date / HappyWan version:** `[PENDING]`
- **Exact prompt sent:** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Notes (`Realized` / `Drifted` / `Omitted` / `Improvised` / `Ambiguous`):** `[PENDING]`

### 6.2 Slot 2 — `compiled-travel` (direct pair with Slot 1)
- **Actor / Aspect / Controls / Date / Versions:** `[PENDING]`
- **Verbatim brief:** `[PENDING]`
- **Prompt-only check (Step 1):** `[PENDING]`
- **Compiled prompt (`<case-id>_prompt.txt`):** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Notes & side-by-side vs. `naive-travel`:** `[PENDING]`

### 6.3 Slot 3 — `compiled-fantasy`
- **Actor / Aspect / Controls / Date / Versions:** `[PENDING]`
- **Verbatim brief:** `[PENDING]`
- **Prompt-only check (Step 1):** `[PENDING]`
- **Compiled prompt:** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Notes:** `[PENDING]`

### 6.4 Slot 4 — `compiled-drama` (Drama / Screen Test)
- **Actor / Aspect / Controls / Date / Versions:** `[PENDING]`
- **Verbatim brief:** `[PENDING]`
- **Prompt-only check (Step 1):** `[PENDING]`
- **Compiled prompt:** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Notes:** `[PENDING]`

### 6.5 Slot 5 — `compiled-teaser` (Cinematic Teaser / Trailer)
- **Actor / Aspect / Controls / Date / Versions:** `[PENDING]`
- **Verbatim brief:** `[PENDING]`
- **Prompt-only check (Step 1):** `[PENDING]`
- **Compiled prompt:** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Notes:** `[PENDING]`

### 6.6 Slot 6 — `blank-probe` (Blank brief)
- **Actor / Aspect / Controls / Date / Versions:** `[PENDING]`
- **Prompt-only check (Step 1 — did compiler examples leak?):** `[PENDING]`
- **Compiled prompt:** `[PENDING]`
- **First-pass render (`10s`, `n = 1`):** `[PENDING]`
- **Notes:** `[PENDING]`

### 6.7 Side-by-side summary
`[PENDING: Populate one compact comparison table after all 6 clips are watched — shot variety, wardrobe separation, identity lock, pacing feel, audio/V.O. behavior, and unexpected improvisations.]`

---

## 7. Reflections: Intent at Every Handoff

*Working notes before footage lands — I'll revise or throw out anything the 6 clips contradict.*

### 7.1 Compiler vs. renderer: who actually broke it?
`[PENDING: Trace real examples from the 6 clips — what was already flawed in <case-id>_prompt.txt vs. what HappyWan drifted on its own.]`

### 7.2 Why this still circles back to Auteur Script
In *Format Doesn't Matter. Intention Does.*, I realized I'd been slightly sloppy saying *"phrasing doesn't matter"* when I meant **formatting doesn't matter**.

**You, Everywhere** teaches the next half of that lesson: **handoffs matter.**

When you give a video model *"create 10 different angles,"* you're handing off **planning** to a tool built mainly for **rendering**. When you insert an LLM compiler in front of it, you're explicitly splitting the job — letting the LLM plan variety while letting the video model stay in its lane and execute concrete frames.

| What you're actually trying to make | Where the intent lives | Why |
|---|---|---|
| A continuous scene with blocking, props, dialogue timing, and revisions | **Authored Auteur Script (`v0.4.0`)** | You need a readable text file you own and patch line by line. |
| A fast `10s` montage, screen test, or trailer spark from one portrait | **Brief → Compiler LLM → Explicit Shot List** | Hand-writing 10 cuts slows exploration down, yet vague prompts fall flat on the first pass. |

### 7.3 What you trade away
`[PENDING: Concrete honest tradeoffs grounded in the 6 runs — e.g., losing line-level control, inheriting the compiler LLM's taste, deciding when speed and surprise are worth giving up half the shot.]`

---

## 8. Limits & Conclusion

### 8.1 What this does *not* prove

| Limit | What it means here | How I'm keeping it honest |
|---|---|---|
| **Single pass (`n = 1`)** | One unlucky or lucky seed can sway any single clip. | Framed strictly as first-pass behavior — never reliability percentages. |
| **No old pilot videos** | Earlier black-box runs lacked saved `output_llm` prompts. | Used only as text-only design history, never as visual proof. |
| **Mixed genre runs** | Slots 2–5 change actor, genre, brief style, and aspect ratio together. | Read them as range checks, not controlled A/B tests (only Slots 1 vs. 2 match actor & world). |
| **One viewer (me)** | Watching my own experiments invites bias. | Verbatim briefs, compiled prompts, and unedited `10s` clips stay inspectable for readers. |
| **Model shelf life** | One compiler LLM and one HappyWan version on one date. | Exact versions and dates recorded in each slot. |

### 8.2 Conclusion
`[PENDING: Short closing written after watching all 6 HappyWan clips — answering directly: (1) where brief-only planning hit its wall, (2) how far one Step 1 compiler prompt stretched across Travel, Fantasy, Drama, and Teaser/Trailer, (3) what the blank brief revealed about default taste, and (4) one grounded piece of advice for anyone building similar prompt-design tools.]`

---

## Appendix

### Appendix A. Locked Step 1 Compiler Prompt

<details>
<summary>Expand verbatim Step 1 compiler prompt (locked for all compiled Phase II runs)</summary>

`[PENDING: Paste the exact locked Step 1 compiler prompt text used for Slots 2–6 here before running HappyWan, and note if even a single word changed from the earlier pilot.]`

</details>

### Appendix B. Raw prompt logs & contact-strip command

`[PENDING: Link standalone research/studies/src/<case-id>-prompt.txt logs and paste the exact ffmpeg command used to generate contact strips.]`

---

## Revision history

- **Rev 0.2 (Dec 23, 2026):** Reframed around the behind-the-scenes story of **You, Everywhere** and *"intent at every handoff."* Retitled to *You, Everywhere: What Happens When You Let the Model Plan the Shots*. Rewritten in Taruma's first-person `vector-film/notebook` voice as a sequel to *Format Doesn't Matter. Intention Does.* Locked the 6-slot zero-waste HappyWan matrix (`naive-travel`, `compiled-travel`, `compiled-fantasy`, `compiled-drama`, `compiled-teaser`, `blank-probe`), same Step 1 compiler prompt across all compiled slots, cast/aspect left `[TBD]`, compiler prompt collapsed in Appendix A, and Phase I kept strictly as text-only backstory.
- **Rev 0.1 (Dec 23, 2026):** Initial pre-generation skeleton (`when-you-stop-writing-the-script.md`).
