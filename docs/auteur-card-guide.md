# Auteur Card — Author & User Guide

The **Auteur Card** is a single centered Quarto component that can show a **video**, a **script** (full or sliced), or **both** together. Readers can collapse or expand the video and script independently, toggle between Visual and Plain script views, copy the exact source lines without visual chrome, inspect Staging blocks in modals, and jump straight to the full script page.

---

## Two ways to write a card

### 1. File-backed shortcode (`scripts/src/*.txt`)

Use `{{< auteur-card ... >}}` for any script registered in `scripts/_metadata.yml` (or pass `file="path/to/script.txt"` to load any plain-text `.txt` file).

```markdown
{{< auteur-card the-meridian-vault
    select="EXECUTION[2.7-9]"
    subtitle="Three instructions behind one impact"
    caption="Watch the shockwave trigger the reacting mist and paper, then listen for the pressurized boom."
    script="open" >}}
```

Multi-part scripts have dedicated keys (`under-the-glass-part-0` … `2`, `incompleteness-part-0` … `3`), or you can pass the series ID plus `part="2"`:

```markdown
{{< auteur-card under-the-glass part="2"
    select="EXECUTION[3,4,6,7]"
    subtitle="Hand-prop transfer across four beats"
    caption="Follow Arthur's hands through the key handoff (`S3–S6`) and Qubit transfer (`S7`)." >}}
```

### 2. Inline fenced block

Use ```` ```{.auteur-card ...} ```` when writing a short fragment inline. Because it is a fenced code block, Pandoc never alters `->`, `<sound>`, `{dialogue}`, or `[TAG]` characters inside the body.

```markdown
```{.auteur-card title="Quick Study"
  subtitle="Two-cue fragment"
  caption="Notice how the click sits on its own address."}
[EXECUTION]
[ACT] Robert flips the nozzle open -> <sharp plastic nozzle click>
```
```

---

## Selecting parts of a script (`select="..."`)

Omit `select` to render the entire script (all Staging blocks and all Execution lines). Otherwise, pass a comma-separated list:

| Selector | What it selects |
|---|---|
| `EXECUTION[1,3,5]` | Macro-States 1, 3, and 5 (shows `• • •` dots across omitted lines) |
| `EXECUTION[1-3,8-12]` | Inclusive Macro-State ranges |
| `EXECUTION[4.3-7]` | Sub-State slice inside `S4` (also accepts `EXECUTION[4.3-4.7]`) |
| `EXECUTION[1.1,2.1,3.1,4.4]` | Pick specific Sub-States across multiple lines |
| `S2.7-9` or `1-3` | Shorthand that defaults to `EXECUTION` |
| `STAGING,EXECUTION[1,4]` | All Staging pills plus selected Execution lines |
| `OPENING,LOGIC,EXECUTION[1.1,4.4]` | Specific Staging blocks (adds a `•••` pill when other blocks are omitted) |
| `INTENT,LOGIC` | Staging blocks only (no Execution lines) |

Original source addresses (`S4.3`, `S8.5`) are always preserved. Visual **omission indicators** (`• • •`) automatically appear before, between, or after skipped cues and lines.

> **Copy vs. visual view:** Clicking **Copy** copies only the exact selected source lines (no reader-added `S` addresses and no `• • •` markers). Plain view displays subtle `…` markers at gaps so omitted sections remain obvious while reading.

---

## Options & hiding elements

Every metadata slot and media area is optional. Empty header bars and control bars automatically disappear.

| Option | Values / Default | Purpose |
|---|---|---|
| `select` | selector string (default: full script) | Pick Staging blocks, Macro-States, or Sub-States |
| `select-label` | string or `"false"` | Override or hide the selector pill in the header |
| `file` | path to `.txt` file | Load script text directly from a plain-text file |
| `footage` | key in `scripts/_metadata.yml` | Attach or override the video clip for an inline or file-backed card |
| `part` | `"0"`, `"1"`, `"2"`, `"3"` | Select a part of a multi-part script series |
| `start` | integer seconds | Start time for YouTube (`?start=N`) or MP4 (`#t=N`); renders a `00:42` chip |
| `title` | string or `"false"` / `"none"` | Header title (defaults to metadata title for file-backed cards) |
| `subtitle` | string or `"false"` | Optional secondary line under the title |
| `caption` | inline Markdown or `"false"` | Centered caption (supports `**bold**`, `*italic*`, `` `code` ``) |
| `badge` | string or `"false"` / `"none"` | Pill linking to the script's own page (auto-labeled `Script only · Title` when no video exists) |
| `page` | root-relative `.html` path | Override the destination URL of the badge pill |
| `anchor` | HTML id (e.g. `auteur-1-S4.3` or `part-2`) | Fragment appended to the badge link |
| `video` | `"open"` \| `"collapsed"` \| `"hidden"` | Default: `"open"` when footage exists, `"hidden"` otherwise |
| `size` | `"compact"` \| `"body"` (default) \| `"wide"` | Landscape video frame width: `compact` (`520px`), `body` (flush at `720px`), or `wide` (breaks only the video frame out up to `1000px`; header, rules, playback bar, caption, and controls stay at body width). Readers can override temporarily via **View → Frame** (`S` / `M` / `L`) and click the active button or `↺` to revert. |
| `script` | `"open"` \| `"collapsed"` \| `"hidden"` | Default: `"collapsed"` when video is open; `"open"` when video is hidden or collapsed |
| `full-script` | `"true"` \| `"false"` | Shows the **Full script** popup modal button by default; pass `"false"` to hide it |
| `tools` | `"false"` (default) \| `"true"` | Keeps inline **Plain** and **Copy** hidden by default (they live inside the **Full script** modal); pass `"true"` to show them inline too |
| `block` | header name (e.g. `"EXECUTION"`) | Workaround when an inline snippet intentionally omits a `[HEADER]` line |

> Passing `"false"`, `"none"`, `"off"`, `"hide"`, or `"hidden"` hides `title`, `subtitle`, `caption`, `badge`, or `select-label`.

---

## Header guardrail for inline snippets

Inline `.auteur-card` snippets must contain at least one standalone uppercase Macro-Block header such as `[EXECUTION]`, `[INTENT]`, or `[LOGIC]`. If the header is missing, Quarto stops with a clear error.

If you intentionally want to write a headerless inline fragment, pass `block="EXECUTION"` (or another block name) explicitly:

```markdown
```{.auteur-card block="EXECUTION" title="One-line fragment"}
[CAM 01] -> [ACT] Mark freezes behind the plinth -> <two seconds of stillness>
```
```

---

## Quick recipes

**Script-only card (no video, starts open):**
```markdown
{{< auteur-card the-grand-continental select="EXECUTION[9.2-4]" caption="Visible words sit inside `【 】`." >}}
```

**Bare centered video (no header, no script):**
```markdown
{{< auteur-card museum-heist title="false" badge="false" script="hidden" >}}
```

**Minimal script box (no video, no header bar):**
```markdown
{{< auteur-card the-meridian-vault select="EXECUTION[2.7-9]" title="false" badge="false" video="hidden" script="open" >}}
```

**Portrait clip (`9:16` stays centered and compact automatically):**
```markdown
{{< auteur-card edges-in-the-wind select="EXECUTION[14.3]" caption="Listen for blade hiss fading into wind." >}}
```

---

For extension architecture, styling tokens, JS event delegation, and testing instructions, see [`_extensions/auteur/README.md`](../_extensions/auteur/README.md).
