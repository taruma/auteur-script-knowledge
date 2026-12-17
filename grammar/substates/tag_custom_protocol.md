---
title: "Custom extensions"
---

## A shared convention {#sec-custom}

A standalone uppercase header before Execution can name a custom Staging section. Inside Execution, `[CUSTOM] description` is the syntax pattern for a tagged instruction. Names allow uppercase Latin letters, digits, spaces, hyphens and underscores.

An unrecognized label remains available by name. Standard labels such as `[CAM]` already have specific meanings. A project that uses another label can explain its scope to collaborators once in Staging.

## What a label buys you {#sec-selection}

`[VFX]` and `[FOCUS]` are established examples of the general tagged form. A reader can extract them by label. Merely naming a new instruction gives no guarantee that another tool understands the prose, validates the behavior, or renders it.

See the [dedicated forms](../tag_taxonomy.md) and [selective omission](../../modules/editing.qmd).

## Would another label earn its place? {#sec-new-label}

A practical test is to name the edit you want to make. In [*The Meridian Vault*](../../modules/editing.qmd), an effects review needs to find each blast without also selecting the moving paper. `[VFX]` and `[ENV]` do useful work precisely where the two events are closely related.

For a project-specific label, write down three things for a collaborator.

1. Which instructions should a search for this label return?
2. Which neighboring instructions belong elsewhere?
3. If we leave all of these cues out, what should we check in the remaining text?

A convention can be agreed in words. A tool can group matching tags before it understands the domain. Distinct parsing, validation or visual treatment would require separate support in that tool.
