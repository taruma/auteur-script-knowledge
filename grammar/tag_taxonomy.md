---
title: "Inline syntax"
---

## Reading the first characters {#sec-forms}

An [inline dimension]{term="inline_dimension"} gives an instruction a role. Some forms begin with an uppercase tag. Others have their own delimiters. The following are syntax patterns. Replace placeholder words with the actual direction.

| Pattern | Meaning |
|---|---|
| `[CAM 01]` or `[CAM POV]` plus an optional description | A [named or numbered view](substates/tag_cam.md) |
| `[CAM]` plus an optional description | An independent montage view |
| `[ACT] action` | [Physical performance](substates/tag_act.md) |
| `[BLOCK] placement` | [Screen placement](substates/tag_block.md) |
| `[LIGHT] change` | [Lighting change](substates/tag_light.md) |
| `[STATE IN] condition` or `[STATE OUT] condition` | [Boundary conditions](substates/tag_state.md) |
| `Speaker says (delivery) {line}` | [Voice](substates/tag_dialogue.md), also `sings` and `raps` |
| `<sound>` | [Foley](substates/tag_audio.md) |
| `(score)` | [Score](substates/tag_music.md) |
| `【text】` | [On-screen text](substates/text.qmd) |

A [timestamp](timing.qmd) can precede a cue. The outer form matters. For instance, the parentheses in a vocal line belong to that line. A standalone parenthesized cue is music.

## Dedicated and open forms {#sec-open-forms}

The forms above have distinct readings. Other uppercase labels, including `[FOCUS]` and `[VFX]`, share the general tagged form. They keep their names, so an editor can select just one kind. The creator supplies the meaning of a [custom label](substates/tag_custom_protocol.md).

Unmarked prose can survive as plain text. Removing a label can make an instruction harder to find by role. Compare the [three editing operations](../modules/editing.qmd).

## What a label lets you ask {#sec-query}

Consider [`S2.7–S2.9` of *The Meridian Vault*](substates/tag_vfx.md). To find the shockwave, a person or a program can look for `[VFX]`. To find the response of the room, look for `[ENV]`. To find what we hear, look for the cue in angle brackets.

Now ask a harder question. *Which instructions would I have to change if the shockwave never happened?* The answer reaches across all three forms. It may even reach back into Logic. That is why a [selection](../modules/editing.qmd#sec-extract) is such a useful place to begin an edit.
