---
name: decision-log
description: Record curated Auteur Script design decisions and structured open discussions (including rejected alternatives and the full local conversation ID) in `research/specs/decisions.qmd`. Use when the user asks to log a decision, preserve reasoning from a discussion (even when deferred or unresolved), or reference a prior `DEC-###` entry.
---

# Decision Log Skill (`research/specs/decisions.qmd`)

Use this skill to maintain the public ADR-style decision log at `research/specs/decisions.qmd` — keeping the RFC timeless while preserving *why* choices were accepted, deferred, or left open.

## When to log (and when NOT to)

**Log an entry** when a discussion reaches:
- an **accepted** specification, taxonomy, or editorial rule (especially with rejected alternatives worth remembering),
- a **deferred** proposal (`v0.5.0` / parked) with clear reasoning, or
- an **open** question that has concrete options, tradeoffs, or a test to run later.

**Do NOT log:**
- raw chat transcripts, greetings, or step-by-step tool debugging,
- unpolished brainstorming with no clear options or question (put that in private `notes/`),
- private paths, credentials, or clickable links to Layer 0 files (`AGENTS.md`, `FRAMEWORK_INTENT.md`).

## Entry Format

1. Read `research/specs/decisions.qmd` first to get the next sequential ID (`DEC-008`, etc.).
2. Add a row to the **Summary index** table at the top.
3. Append a section using this exact structure:

```markdown
## DEC-### · Short descriptive title {#dec-###}

- **Status:** `Accepted` | `Deferred` | `Open — needs testing` | `Superseded` · **Date:** YYYY-MM-DD · **Track:** `v0.4.0` | `v0.4.0` (editorial) | `v0.5.0` candidate | Parked
- **Ref:** `<full-conversation-uuid>`

**Decision.** *(or **Question.** if `Open`)* — 1–3 crisp sentences.

**Why.**
- Bullet the concrete rationale, constraints, or catalog evidence. Do not invent experiments or model capabilities.

**Alternatives considered & rejected.**
- *Option:* Reason rejected.

**Applied in.** / **Tracked in.** — relative markdown links to RFC sections, KB pages, or GitHub issues (never Layer 0 files).
```

## Rules

- **Full local conversation ID:** Always include the complete UUID in `- **Ref:** \`<uuid>\`` so the author can trace the exact local session.
- **No `✅` markers:** Never add the author-verified `✅` prefix to YAML `title:`.
- **No version bumps:** Logging a decision never bumps Auteur Script (`v0.4.0`) or website (`v1.1.0`) versions.
- **Superseded entries:** Never delete prior `DEC-###` rows. Mark old entries `Superseded by DEC-###` and add a new entry.
- **Autonomous sync:** Update `CHANGELOG.md` under `## [Unreleased]` when adding material decision records (concise, domain-first, zero Layer 0 links).
- **Verification:** Run single-file `quarto render research/specs/decisions.qmd` (and `CHANGELOG.md` if updated). Do not commit or push autonomously.
