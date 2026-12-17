---
title: "Script Supervisor review"
---

## Choose the continuity first {#sec-context}

A return to a camera in the same room and a cut to an unrelated moment ask different things of a viewer. Identify the [scene topology](topologies.qmd) before treating a missing prop or changed posture as an error. For cross-cutting, follow each strand separately.

## Five readings {#sec-lenses}

Take one question at a time. Write down the exact line, the observation and the smallest change worth testing.

| Lens | Question | Where to try it |
|---|---|---|
| 1. Spatial and optical | Can the chosen view show the event? Did someone enter, or did we finally see them? | [*Museum Heist*](../scripts/museum-heist.qmd) `S4.4–S4.5` |
| 2. Timing, pacing and wear | Does the body have time to do this? Does effort carry through the cut? | [*Halfway Up*](../scripts/halfway-up.qmd) `S8–S9` |
| 3. Props and inventory | Which hand is available before and after contact? | [*Under the Glass*, Part 2](../scripts/under-the-glass.qmd#part-2) `S3` |
| 4. Acoustics and voice | Who speaks, where are they, and what else is audible? | [*Past the Laundry Line*](../scripts/past-the-laundry-line.qmd) `S1.2` |
| 5. Blocks and grammar | Can the reader trace a shorthand name to its definition and distinguish visible words from speech? | [*The Grand Continental*](../scripts/the-grand-continental.qmd) `S9` |

If two readings are plausible, name them. An intentional omission that leaves the audience curious can be worth preserving.

## One passage through all five lenses {#sec-worked-review}

The temptation when checking a scene is to fix the first suspicious thing. Resist it for the length of one line. Read [*Halfway Up*, `S8`](../scripts/halfway-up.qmd#auteur-1-S8.1) through to `S10`. What happened to Robert’s drink?

```{.text title="Halfway Up" source-id="script-example-halfway-up" cue="S8.1-3"}
[CAM 04] -> [ACT] Robert dips his right shoulder to lift his stainless water bottle into chest frame and flips the nozzle open with his thumb -> <sharp plastic nozzle click>
```

1. **Spatial and optical.** `S8.1` recalls camera 04. Look back to `S3.1`. This is a chest-up view of Robert. We can see the bottle enter the frame. We cannot assume the audience has watched him retrieve it from the cage.
2. **Timing, pacing and wear.** His shoulder dips before Mark attempts the sentence. Mark is still short of breath in `S9`. Read the two interruptions aloud. Does the second effort feel like it belongs to the same climb?
3. **Props and inventory.** The left hand is occupied by the brake. The bottle is in the right. Camera 03 takes us away in `S9`. At `S10.2` Robert can finally drink. `S10.4–S10.5` give us the return to the cage.
4. **Acoustics and voice.** The nozzle clicks before Mark’s voice comes from outside the frame. If a listener mistakes the inhale for Robert's, check the delivery and the sound cue before changing the picture.
5. **Blocks and grammar.** The brake constraint belongs to Logic, the bottle’s home to Aesthetic and the lift to Execution. The return to camera 04 uses the existing identity. The vocal line and physical breath remain separate cues.

**Decision.** Keep the gap during `S9`. The interruption gives Robert a reason to take so long over a sip. If the bottle’s return feels surprising, try holding the frozen gesture a little longer at `S8.7`. A new insert of the bottle would be a much bigger change.

This is one plausible reading of the script. A reviewer can defend a different cut by explaining what it lets the audience notice.

## What a text check can find {#sec-checks}

Four default checks in ScriptFlow flag particular written patterns. Their severity is configurable. These checks concern the text, and each has limits.

- **Screen coordinates.** Actor-relative `stage-left` or `stage-right` in Logic, Opening or Execution raises an error. Translate the direction into the intended screen position. Check which way the person faces separately.
- **Camera redefinition.** A repeated shot scale on a persistent setup without a movement verb can raise a warning. Decide whether the camera moved, held or cut to another angle.
- **Dialogue ending.** Speech as the final Sub-State raises a warning. Listen for a missing response or a deliberate hard cut.
- **Reference isolation.** Asset handles in Execution raise an error. Reusing a declaration across Staging sections can raise a warning, with an exception for the continuity protocol. Check the [binding](../modules/character_reference.md) before renaming anything.

Optional semantic review can ask whether a grip is plausible or a description mixes dimensions. It depends on interpretation. A clean text check cannot answer those questions.

## Compare a realization {#sec-compare}

Write down what the script asked for and what you saw or heard. Compare the actual exported text too. In [*The Meridian Vault*](../modules/editing.qmd), a removed effect can leave its sound behind. That difference is visible before watching any footage.

If the words were intact, try changing one decision and compare again. Record what changed, what stayed uncertain and whether the new result serves the scene. Keep an unexpected success if you prefer it.

### Keep a useful record {#sec-record}

For each concern, keep a short [record of the comparison]{term="diagnostic_ledger"}. Here is an exercise using the museum scene. The observation is a question to check against a reading or clip.

| Field | What to record |
|---|---|
| Source and address | *Museum Heist*, Opening and `S4.3–S4.5` |
| Intended effect | The audience discovers how near Robert is after the question. |
| Observation to make | When could you first tell he was on the bench? |
| First comparison | Inspect the starting frame and the wording of the camera move in the copy actually used. |
| One variable to try | Change the right edge of the composition and leave the timing alone. |
| Decision | After a second reading, record which version you prefer and why. |

If a surprising result works, preserve the discovery by writing it back into the version you want to keep. You may learn more from a useful accident than from a perfectly tidy checklist.
