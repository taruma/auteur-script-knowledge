# You, Everywhere: What Happens When You Let the Model Plan the Shots

*Behind the scenes of a tiny prompt-design app — and what it taught me about intent at every handoff.*

> **Temporary `.md` draft** (`Rev 0.3` — pre-generation) for easier reading and editing in Antigravity. Listed temporarily in `_quarto.yml` so `quarto preview` can render it. Once reviewed and the fresh HappyWan clips land, I'll convert it back to `.qmd` with ` ```{mermaid} `, glossary popovers, portrait plates, and video embeds. *(Note: newly drafted first-person phrasing is marked for author review before publishing and logging in `AUTHOR_REVIEW.md`.)*

| Field | Value |
|---|---|
| **Author** | Taruma Sakti |
| **Date** | Dec 2026 (Pre-run draft · pilot log: Dec 21–22, 2026) |
| **Spec relation** | Beyond Auteur Script `v0.4.0` (non-normative) |
| **Status** | Skeleton · Rev 0.3 (faithful to original `d8983aa6` session log) |
| **Sample policy** | `10s` clips · `n = 1` single-pass (6 logged slots) |
| **Generator** | HappyWan *(model / mode / resolution `TBD`)* |
| **Compiler LLM** | Text-only LLM *(exact name / version `TBD`; no `system_instruction`)* |
| **Cast (Vector Film)** | Rosa, Mark, Arthur, Fiona *(assignments `TBD`)* |
| **Method** | Qualitative traceability (no `eval`, no numeric scores) |

**Disclosure & funding:** I self-funded and directed this study myself. All primary clips will be generated on **HappyWan** at single-pass cost (`n = 1` per run, no cherry-picked rerolls). No automated evaluation pipeline, external sponsor, or partner credits are involved. This is an exploratory field essay — it doesn't change the published **Auteur Script `v0.4.0`** specification.

---

## Abstract

In *Format Doesn't Matter. Intention Does.* (Dec 2026), I ended with a warning about AI prompt enhancers: *"If the model writes half the shot for you, how much of it is still yours?"* Days later, I built a small experiment that did exactly that on purpose — **You, Everywhere**.

The original itch was simple: drop a single character portrait, skip writing every cut by hand, and get a `10`-second cinematic montage that moves across worlds, outfits, and lighting without feeling flat. (Honestly, calling it an "app" is generous. It's prompt engineering wearing a thin sidebar.)

Looking back at the full two-day build log (Dec 21–22, 2026), the real story wasn't a neat leap from *"vague prompt"* to *"working app."* It went through **eight distinct pivots**: high-level Auteur-style pillars → pool-based `[SHOTLIST]` → hand-writing an explicit 8-shot target prompt *first* → wrapping it inside a single `LLM Node` with **no `system_instruction`** → hitting a black-box platform wall that couldn't output text → catching a rear-tracking necklace bug → pivoting from travel montages to **`scene movie` trailers and 10-second casting screen tests** → and finally catching even the brief writer collapsing four "different" characters into the exact same moody retro-thriller arc.

That last moment gave away the real finding: **repetition and bias don't live only inside the video model. They show up at every handoff.**

This draft reconstructs that exact progression as text-only backstory (since the black-box app runs hid `output_llm`), dissects the resulting **Step 1 compiler prompt** across three layers (*Auteur Script DNA*, *prompt-engineering scar tissue*, and *deliberate model interpretation*), and pre-registers **6 fresh `n = 1` HappyWan runs** where every input brief, verbatim compiled prompt (`.txt`), and first-pass render (`.mp4`) stays visible.

**[PENDING — Results:]** *After generating and watching the 6 logged HappyWan clips, add 2–3 plain sentences on what landed on the first pass, where intent drifted or leaked, and what surprised me.*

**Keywords:** Auteur Script · You, Everywhere · prompt compilation · handoffs · intent · single-pass (`n = 1`) · discontinuous montage · HappyWan · qualitative traceability

> [!NOTE]
> **Pre-generation draft.**
> No fresh Phase II footage is claimed here yet. The Dec 21–22 pilot history in §2 comes strictly from the original build log (`d8983aa6`) — none of those earlier clips are published here. Sections marked **`[PENDING]`** stay empty until the fresh briefs, verbatim compiled prompts (`.txt`), and `10s` renders (`.mp4`) are saved and watched.

---

## 1. The Confession: I Built the Thing I Warned About

At the end of *Format Doesn't Matter. Intention Does.*, I wrote something I genuinely meant: formatting doesn't save a scene, intention does — and if an AI prompt enhancer writes half the shot for you, you quietly lose control of what you wanted to make.

Naturally, three days later, I wanted to break my own rule. 😅

Usually when I generate video, I start from **one character image** and write every beat out carefully in Auteur Script. This time I didn't want a dialogue scene. I wanted a **10-second montage** — one portrait traveling across completely different worlds, outfits, and lighting moods, looking cinematic and alive instead of repetitive.

So I started sketching a small prototype that eventually became **You, Everywhere**.

Let me be honest right up front: it's not really an app. There's no timeline engine or editor underneath. It's **prompt design wearing a clean UI**.

And watching what broke across two days made one bigger point impossible to ignore:

> **Auteur Script isn't about learning a syntax. It's about understanding the intent of every single prompt you hand off to the model.**

### 1.1 What this essay wants to achieve

Unlike the [Grocery Run Evaluation](grocery-run-seedance-eval.qmd), there's **no automated `eval`**, no probability scoring, and no leaderboard here. I'm writing this to do three honest things:

1. **Trace the real build path, warts included.** Show how an Auteur-inspired loose prompt actually turned into a two-stage compiler — including the detour of hand-writing an explicit target prompt *first*, the no-`system_instruction` node limit, and the moment even the brief writer got stuck in one genre groove.
2. **Open up the middle layer.** Dissect what the Step 1 compiler prompt *actually* is: part Auteur Script habits, part scar tissue from real bugs, and part deliberate room for the model to interpret.
3. **Keep receipts this time.** Re-run fresh `10s`, `n = 1` HappyWan clips with every exact brief, verbatim compiled prompt (`.txt`), and first-pass render (`.mp4`) saved side by side so anyone can judge for themselves.

### 1.2 Why `n = 1` (single-pass) is the whole point

Benchmarks love running the same prompt five or ten times to average out seed luck. I get why — that's useful when scoring two video engines head to head.

That's just not how I work. Besides saving money, **sometimes the first pass already gives you what you want.** Reroll math doesn't answer the solo-creator question: *does this prompt hold up on the first try?*

The honest tradeoff is right on the table: with `n = 1`, any single clip could be lucky or unlucky. So I'm not claiming pass rates here — only **what visibly happened on the first pass, and where the intent held or slipped.**

---

## 2. Two Days of "You, Everywhere": What Actually Happened

*Everything in this section is reconstructed strictly from the original build log (Dec 21–22, 2026) as text-only backstory. I'm not publishing the old pilot clips because the late app runs couldn't output text — `output_llm` was hidden from me. If I can't show you the prompt that actually ran, I can't fairly trace what broke.*

The progression didn't move in a straight line. It unfolded in **eight steps**:

1. **Step 1 — Starting with Auteur pillars, minus the execution detail (`Dec 21, 18:20–18:44`).**
   My first idea was **"prompt → generate, no other tools in between."** I kept the Auteur Script skeleton — fixed `[INTENT]`, parameterized `[AESTHETIC]`, and a single high-level `[EXECUTION]` paragraph describing shot count, pacing, editing style, and composition — and let the video model invent the actual cuts (`result_01`–`02`).
   It looked great atmospherically, and it immediately exposed a limit: *without per-cut direction, the video model didn't vary framing nearly as richly as I wanted.*

2. **Step 2 — Pool-based `[SHOTLIST]`, `[EMOTION]`, `Subject Scale`, and no numbers (`Dec 21, 18:45–19:29`).**
   After `result_02`, I locked the clip to `10s`, tried signaling *vague* ideas per cut in a bullet list, added a one-line `[EMOTION]` chain (`emotion1 -> emotion2 -> ...`), added **Subject Scale**, added two `[HOLD FOR 2 SECONDS]` markers to test pacing, and banned repeating the portrait's reference wardrobe.
   Then I noticed two key things: Subject should always appear in frame (even as a silhouette or foot, not always the face), and **numbers/percentages should go** — *"just don't use the numbers, since the model doesn't know it."*
   Still, in `result_05`–`06`, relying on pools broke down. That was the exact turning point:
   > *"I think this model, we need to do explicit. But we can't create something explicit if we only have a single pass. Now I'm thinking we make a general instruction, pass it to AI/LLM to fill up the rest."*

3. **Step 3 — The smart detour: hand-write the explicit target prompt *first* (`Dec 21, 19:34–20:08`).**
   Before writing a single line of LLM compiler instruction, I paused and asked to **design the explicit prompt by hand first** — defaulting to **8 shots** (`result_07` sentimental/reflective, `result_08` wonder & happy, `result_09` vertical check).
   That proved the target contract *actually worked* on the video model before trusting an LLM to produce it.

4. **Step 4 — Wrapping it into an `LLM Node` with no `system_instruction` (`Dec 21, 20:36–22:41`).**
   The node pipeline had a hard quirk:
   - Input Image node (`@image1`)
   - Input Text node (brief)
   - **`LLM Node` — no `system_instruction` field at all** (everything lives inside one plain prompt that outputs `output_llm`)
   - Video Gen node (`output_llm` + `@image1`)
   
   The first live compile (`result_10`–`11`, Tropical Southeast Asia) worked — and convinced me **the default should be no V.O.** Next (`result_12`–`13`), I pushed the same compiler to **12 shots, zero holds, and a floating sky-island fantasy world**, banning copyrighted/author names and asking for varied kinetic camera moves. It looked striking — and the **pacing felt too rigid**, which kicked off the idea of letting users control shot count directly.

5. **Step 5 — The black-box app wall (`Dec 21, 22:48–23:04`).**
   Once I put a UI on top of it, I hit a platform limit: **the app could only output image or video — it couldn't show text.** That meant I literally *could not see `output_llm`*. My four `app_` tests had to be judged backward from pixels and audio alone. That blind spot is the exact reason I stepped back to write this essay and re-run everything with logged `.txt` prompts.

6. **Step 6 — Simplifying the controls & catching the necklace bug (`Dec 21, 23:09 – Dec 22, 00:25`).**
   To stop the form from feeling crowded, I replaced vague pacing presets with **`Shot Count` (`6–14`, default `10`)** + **`Hold Beats` (2 random shots held `2s`)** + **`Voiceover` (`Off / Auto / Custom`)**, and merged `World` + `Mood` into **one free-form text box**.
   I also made a conscious call on aspect ratio: **don't force literal aspect-ratio digits into the video prompt** — let users note vertical/wide composition naturally in the free-form box if they want.
   Then a weird real-world bug forced the last surgical edit to the Step 1 prompt: in a **rear-tracking shot**, the video model drew a **necklace on the back of a character's shirt** because the compiled bullet said *"wearing necklace"* while running away from camera. That created the **Camera-Visible Wardrobe** rule — only name garments and accessories the camera can actually see from that angle.

7. **Step 7 — From travel reel → `scene movie`: trailers, screen tests, and 4 writing styles (`Dec 22, 07:04–08:09`).**
   Once the Step 1 prompt stabilized, I started pushing the **same compiler** into completely different jobs:
   - **Extreme multi-country reality (`9:16`):** combining 3 real countries in one `10s` clip.
   - **Cinematic trailer (`21:9`):** War/Battlefield and Action/Surrealism — with a deliberate constraint: **don't name the theme or genre buzzwords** in the creative brief; build the world from concrete objects, physics, and stakes instead.
   - **10-second screen test / casting audition (`21:9`):** *one* shared brief across multiple actors to judge who has lead presence and acting range — which naturally shifted the brief into **readable keyword soup** (`world | acting arc | visual | wardrobe | camera`).
   - **4 starter chips for the `scene movie` pivot:** trimmed down to two-word worlds (`Mythic Ruin`, `1940s Coast`, `Alpine Lakes`, `Midnight Station`), where **each chip demonstrates a different way a user can write** (keyword soup, movie-prose paragraph, casual prompt, director's beat notes).

8. **Step 8 — The twist at the end: even the brief writer got stuck in one groove (`Dec 22, 22:00–22:04`).**
   Right at the end of the session, I asked for four distinct briefs (`Bernard`, `Elias`, `Ruby`, `June`) written in the same concrete, buzzword-free movie style — different genres, different themes.
   And my immediate reaction when reading them back was:
   > *"Why it feels like the theme and genre the same?"*
   
   Even though the locations changed, all four briefs had quietly collapsed into the **same moody retro-thriller template**: the same *"calm → hardening → stoic resolve"* emotional arc, storm-lashed/weathered textures, 1960s–1990s vintage framing, and negative lines banning warmth and daylight.

That ending stuck with me more than any single clip. **Repetition didn't live only in the video model. It showed up at every handoff** — the video renderer on loose prompts, the compiler LLM without a seed, *and even the AI helping write the brief*.

---

## 3. What Actually Broke (and Didn't) in Auteur Script

In `FRAMEWORK_INTENT.md` and the [Blueprint](../../start/blueprint.qmd), Auteur Script is built for a memory problem: *you* write a scene in plain text, the script is the source of truth, and a week later you can open it up and patch one line without rebuilding the room.

In **You, Everywhere**, that contract flips upside down:

| Habit | Usual Auteur Script (`v0.4.0`) | You, Everywhere (Compiled Montage) |
|---|---|---|
| **Who plans the shots?** | I do — line by line. | A text-only LLM compiler invents them from a short brief (or nothing). |
| **What is the text?** | Persistent source of truth. | A disposable middleman passed once to the video model. |
| **Continuity** | Same world, props, and axis across views (unless montage). | Intentionally broken on every cut — new place, new outfit, new light. |
| **Inside `[EXECUTION]`** | Ordered Macro-States with `->`-chained Sub-States. | Plain-English shot bullets in `[SHOTLIST]`, plus a short closing contract. |
| **How you fix it** | Compare render to script; patch one decision. | Save the brief + compiled prompt + clip; trace where intent drifted. |

On the surface, it looks like I threw Auteur Script away.

Look closer, though, and the core intuition survived completely intact — it just changed *who* was filling in the slots. In [Scene topologies](../../language/topologies.qmd), unnumbered `[CAM]` already lets you sever state inheritance between lines for montage cuts (like in [*Where the Room Breaks*](../../scripts/where-the-room-breaks.qmd)). This workflow just pushes that idea to the edge: every cut is a brand-new world, yet **explicit per-shot binding** is the exact reason it holds together.

---

## 4. What the Step 1 Compiler Prompt Really Is (Three Layers)

When I read my own Step 1 compiler prompt from top to bottom, I realized it wasn't just a creative template. It was **three different disciplines packed into one prompt** — with **no `system_instruction`** to separate them.

*(The full locked compiler prompt sits collapsed in [Appendix A](#appendix-a-locked-step-1-compiler-prompt) so this essay stays readable — and so anyone can inspect or re-test it verbatim.)*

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

- **What stayed:** Clean Macro-Block separation (`[INTENT]`, `[AESTHETIC]`, `[EXECUTION]`), isolating `@image1` once inside `[CHARACTERS]` so it never repeats inside shots, bracketed pacing markers (`[HOLD FOR 2 SECONDS]`), and curly-brace vocal delivery (`Subject says (V.O., ...) {...}`).
- **What disappeared:** `[LOGIC]` (no persistent room physics to protect), `[OPENING]` (no shared opening anchor), numbered `[CAM 01]` setups, and inline `->` chaining operators.
- **What mutated:** Even without `->`, every `[SHOTLIST]` bullet secretly enforces a **fixed 9-slot prose layout**: *optional hold tag → framing & qualitative scale → subject/body part → camera-visible wardrobe → unique landmark → natural posture → expression (or `no face`) → unique camera move → `Style:` → `Sound:`*. Plain prose took over the separation-of-concerns job that inline tags normally handle.

### 4.2 Layer 2 — Prompt engineering as scar tissue

Almost every strict line in the compiler is there because a specific bug bit me first:

| Compiler rule | What it really is | The failure it tries to stop |
|---|---|---|
| Write every detail inline per bullet (no pool lookups) | Zero-indirection flattening | Dropped shots and missed locations when the renderer has to cross-reference a list (`result_05–06`). |
| Name a contrasting outfit per shot — **camera-visible only** | Positive binding + optical check | Portrait outfit bleed (`result_06`), and necklaces painted onto the **back** of shirts in rear-tracking shots (`Dec 22`). |
| Avoid `"breath"`, global sighs, and vocal chants | Negative hygiene guard | Accidental sigh/pant loops or chant hits triggered by stray words. |
| Keep mouth closed / quiet smile during off-screen V.O. | Audio-visual separation | The video model lip-syncing a narration line as if it's dialogue. |
| Cap `[HOLD FOR 2 SECONDS]` tags; anti-stall note when Off | `10s` pacing math | Cramped micro-cuts when holds eat too much time, or a slow finale stalling out the front half. |
| Open-parallax framing (no thick foreground pillars dead center) | Aspect-ratio safety | Wipes that feel cinematic wide, but hide the subject in vertical `9:16`. |
| Never guess hair, age, skin tone, or gender of unseen `@image1` | Blind-input honesty | Step 1 LLM inventing traits for a portrait it literally cannot see. |
| Anti-repetition bans & varied camera-motion families | Fighting default priors | Same postcard regions, boot-macro openers, and wide horizon endings (since the LLM has no visible seed). |

### 4.3 Layer 3 — Deliberate model interpretation (where I stop talking)

Just as important as the rules I *added* is the stuff I intentionally **left out**.

This goes straight back to **Boundaries, Not Handcuffs** in the [Blueprint](../../start/blueprint.qmd) — pushed to see how small the boundary can get:

- **Qualitative scale and timing (no numbers, no percentages, no timestamps).** *"The model doesn't know it."* Let the video model feel cut cadence inside `10s` instead of fighting brittle arithmetic.
- **Free-form user input (including blank).** Keyword soup, movie-prose paragraph, casual prompt, director's beat notes, or nothing at all — the compiler fills in cohesion, styling, and match cuts.
- **No genre buzzwords in briefs.** Describe concrete objects, physics, lighting, and stakes rather than shouting `"war"`, `"trailer"`, or `"fantasy"`.
- **Open-parallax bounds, not rigid blocking.** Only block what hides the face; let depth layers, weather, and reflections breathe.
- **Plain-language optics.** No camera brands or film-stock names — trust native light, texture, and lens behavior.
- **Emotional intent over muscle choreography.** Give the feeling, not eyebrow coordinates, so cloth physics, wind, and subtle expressions stay natural.

### 4.4 Two uncomfortable flaws hiding inside my own compiler

Even before running fresh footage, two contradictions sit right inside this single-node prompt:

1. **Rule fatigue.** Because there's no `system_instruction`, twenty-plus *"Do NOT"* and *"Never"* rules compete for attention inside one text prompt.
2. **Replacement priors.** Whenever you tell an LLM *"avoid clichés — try something like X or Y,"* you may just swap an old cliché for a brand-new default. Reading `<case-id>_prompt.txt` *before* watching the video will tell me right away if my own examples leaked straight into the output.

---

## 5. The Fresh Test Plan (6 Logged HappyWan Runs, `n = 1`)

This time there are **zero hidden prompts**. Every run saves a clean three-part record before I write a single conclusion:

1. **Input record:** Cast portrait, verbatim brief, controls (`Shot Count`, `Hold Beats`, `Voiceover`, `Aspect Ratio`), date, exact compiler LLM name/version, and HappyWan model/mode/resolution.
2. **Verbatim compiled prompt (`<case-id>_prompt.txt`):** The exact text handed to HappyWan — unedited.
3. **First-pass clip (`<case-id>.mp4`):** The exact `10s`, `n = 1` output, audio untouched.

```mermaid
flowchart LR
  P["Portrait (@image1)"] --> V["HappyWan (10s, n=1)"]
  B["Minimal Brief + Controls"] --> C["Text-Only Compiler LLM (no system prompt)"]
  C --> BP["Saved Verbatim Prompt (.txt)"]
  BP --> V
  V --> O["First-Pass Clip (.mp4) + Strip"]
  BP --> A["Manual Dual Audit"]
  O --> A
```

### 5.1 What I'm testing (four questions, no scores)

- **Baseline limit:** How far does HappyWan get on a brief-only *"create a 10-shot list with different angles"* prompt with **no** compiler LLM? *(Note: this deliberately tests the clean naive ask directly — slightly simpler than the original `result_01` Auteur-pillar paragraph described in §2.)*
- **One compiler, stretched wide:** Using the **exact same Step 1 compiler prompt**, what shifts when I change only the brief and controls across **Travel, Fantasy, Drama / Screen Test, and Cinematic Teaser / Trailer**?
- **Compiler vs. renderer blame (plus brief bias):** When something feels repetitive or wrong, did it start inside the **brief**, inside **`<case-id>_prompt.txt`**, or inside **HappyWan**?
- **What stays mine:** What do I gain by letting the model plan — and what quiet creative control do I give up?

### 5.2 The 6-slot matrix (`10s`, `n = 1`, zero wasted slots)

I'm keeping **cast-to-world pairings, aspect ratios, and controls as editable slots** until I run the batch. One actor plays both `naive-travel` and `compiled-travel` so the naive-vs-compiled contrast stays apples-to-apples; the other three actors cover Fantasy, Drama / Screen Test, and Cinematic Teaser / Trailer; slot 6 drops the brief completely.

| Slot | Case ID | Cast (`@image1`) | Aspect | Mode / Brief | Compiler | Controls (`Shots / Hold / V.O.`) | What this slot tests |
|---|---|---|---|---|---|---|---|
| 1 | `naive-travel` | `[TBD — Actor A]` | `[TBD]` | **Travel** — naive *"create a 10-shot list with different angles"* | **None** (direct) | — | Raw planning limit of the video model |
| 2 | `compiled-travel` | `[TBD — Actor A]` | `[TBD]` | **Travel** — same world/intent as Slot 1 | Locked Step 1 | `[TBD]` | Direct contrast vs. Slot 1 (same actor, same world) |
| 3 | `compiled-fantasy` | `[TBD — Actor B]` | `[TBD]` | **Fantasy** *(no genre buzzwords)* | Locked Step 1 | `[TBD]` | One compiler stretched into world-building/action |
| 4 | `compiled-drama` | `[TBD — Actor C]` | `[TBD]` | **Drama / Screen Test** *(acting arc)* | Locked Step 1 | `[TBD]` | Quiet presence, face & pacing headroom |
| 5 | `compiled-teaser` | `[TBD — Actor D]` | `[TBD]` | **Cinematic Teaser / Trailer** *(no genre buzzwords)* | Locked Step 1 | `[TBD]` | Movie-preview scale from concrete cues |
| 6 | `blank-probe` | `[TBD — Any 1]` | `[TBD]` | **Blank brief** (zero user direction) | Locked Step 1 | `[TBD]` | Default compiler + video-model taste (prior gravity) |

### 5.3 Cast portraits (Vector Film archive)

All four portraits are clean, unwatermarked studio shots on white backdrops. Each studio outfit also acts as an easy visual alarm bell: if that shirt, coat, sweatshirt, or cardigan sneaks back into a shot, I'll spot the bleed immediately.

| Cast (`@image1`) | Unmistakable visual anchors | Studio backdrop | Outfit bleed watch | Assigned slot |
|---|---|---|---|---|
| **Rosa** | Dark wavy shoulder-length bob with **bleached blonde front streak**; dark brown eyes | White studio | Plain **dark navy crew-neck T-shirt** | `[TBD]` |
| **Mark** | Wavy dark hair with silver-grey temples; mustache & light chin stubble | White studio | **Brown herringbone overcoat + dark olive ribbed turtleneck + black vest** | `[TBD]` |
| **Arthur** | Receding short light-brown hair; full trimmed auburn/ginger beard; blue-grey eyes | White studio | **Faded navy/charcoal crew-neck sweatshirt** | `[TBD]` |
| **Fiona** | Straight chestnut hair with **full straight-across bangs**; pale green-grey eyes | White studio | **Chunky oatmeal/beige cable-knit cardigan** | `[TBD]` |

*`[PENDING: add unwatermarked portrait plates under research/studies/assets/ once published]`*

### 5.4 Manual two-pass inspection (no `eval`)

1. **Prompt-only check (before hitting play on the video).** Read `<case-id>_prompt.txt` against the compiler's own rules first — catch leaked examples, portrait guesses, front-only props on rear shots, duplicate camera moves, repetitive emotional arcs, or broken hold pacing *before* blaming HappyWan.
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

### 7.1 Brief vs. compiler vs. renderer: who actually broke it?
`[PENDING: Trace real examples from the 6 clips — what was already narrow or biased in the brief, what broke inside <case-id>_prompt.txt, and what HappyWan drifted on its own.]`

### 7.2 Why this still circles back to Auteur Script
In *Format Doesn't Matter. Intention Does.*, I realized I'd been slightly sloppy saying *"phrasing doesn't matter"* when I meant **formatting doesn't matter**.

**You, Everywhere** teaches the next half of that lesson: **handoffs matter.**

Every time you delegate a step — from your own head to a brief, from a brief to a compiler LLM, or from a compiled prompt to a video renderer — that layer injects its own habits. Knowing Auteur Script isn't about memorizing brackets or `->` arrows. It's about noticing **which layer is making each decision**, and stepping in whenever a default stops matching your intent.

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
| **No old pilot videos** | Late app runs couldn't output text, so `output_llm` was hidden. | §2 stays strictly text-only design history, never visual proof. |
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

`[PENDING: Paste the exact locked Step 1 compiler prompt text used for Slots 2–6 here before running HappyWan, and note if even a single word changed from the Dec 22 Camera-Visible Wardrobe revision.]`

</details>

### Appendix B. Raw prompt logs & contact-strip command

`[PENDING: Link standalone research/studies/src/<case-id>-prompt.txt logs and paste the exact ffmpeg command used to generate contact strips.]`

---

## Revision history

- **Rev 0.3 (Dec 23, 2026):** Realigned §2, §4, §5.1, and §7 strictly to the complete Dec 21–22 `d8983aa6` build log — restoring all 8 real pivots (Auteur-pillar start, pool `[SHOTLIST]` + no-numbers rule, hand-written explicit target prompt first, no-`system_instruction` single `LLM Node`, why `output_llm` couldn't be shown, rear-tracking necklace bug → Camera-Visible Wardrobe, zero-genre-buzzword `scene movie` / trailer / 10s screen-test / 4 writing-style chips, and the final *"why do all 4 briefs feel the same?"* monoculture twist). Reframed §7.1 around three-layer blame (*brief vs. compiler vs. renderer*).
- **Rev 0.2 (Dec 23, 2026):** Reframed around *You, Everywhere*, first-person `vector-film/notebook` voice, sequel link to *Format Doesn't Matter. Intention Does.*, and locked the 6-slot zero-waste HappyWan matrix.
- **Rev 0.1 (Dec 23, 2026):** Initial pre-generation skeleton (`when-you-stop-writing-the-script.md`).
