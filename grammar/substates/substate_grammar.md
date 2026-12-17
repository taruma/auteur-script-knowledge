---
title: "Macro-States and Sub-States"
---

## A line and its parts {#sec-chain}

In `[EXECUTION]` one nonempty line is a [Macro-State]{term="macro_state"}. The [chaining operator]{term="chaining_operator"}, written `->` or `→`, separates the Sub-States. Here is `S1` from [*Halfway Up*](../../scripts/halfway-up.qmd).

```{.text title="Halfway Up" source-id="script-example-halfway-up" cue="S1"}
[CAM 01] -> [ACT] Robert frame-left and Mark frame-right stand as two small figures dwarfed by the steep empty asphalt slope -> <breeze brushing dry grass> -> Robert says in English (dry) {Don't say it.} -> [ACT] Mark's small silhouette turns slightly back toward screen-left
```

Read from left to right. `S1.1` keeps the opening view. `S1.2` places the riders. `S1.3` brings up the breeze. `S1.4` is Robert's voice. The last cue gives Mark's response in posture. The breeze may continue under the words.

## What the arrow means {#sec-arrow}

The line preserves cue order. Durations and dependencies come from the wording and [time cues](../timing.qmd). Two actions described together may be simultaneous. A second camera selection can also occur on the same line.

Each arrow starts another unit, even inside apparent dialogue or a visible inscription. There is no escape form for a literal arrow within such a unit. Empty segments contribute no instruction. In an Aesthetic entry the same arrow can [assign a name](../../modules/token_mapping.md).

A [Sub-State Tag]{term="sub_state_tag"} is an optional bracketed label on a unit. [Inline syntax](../tag_taxonomy.md) also includes forms with no such label.

## How small is one decision? {#sec-granularity}

Look closely at [`S5.2`](../../scripts/halfway-up.qmd#auteur-1-S5.2). Robert swipes the screen as Mark looks down. There are two people and more than one verb in this `[ACT]` cue. A reader can still play it as one coordinated piece of performance.

If you want to try Mark noticing the phone much later, his glance has become a decision worth isolating. The [sound of the swipe](tag_audio.md) already has its own address, `S5.3`. You could remove it now without having to decide where the sentence about the fingers ends.

This is a practical use for the single-dimension principle. A parser can find the arrows. It takes a director to decide which actions deserve individual attention.
