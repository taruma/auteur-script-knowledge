---
filters:
  - auteur
---

# Verified Script Exhibit: Seedance 2.5 Dialogue Scene

> [!NOTE]
> **ILLUSTRATIVE DIRECTORIAL REFERENCE ONLY**  
> Verbatim reference from verified production scripts. Demonstrates the **Seedance 2.5 Syntax Extension** combined with **Character Reference Binding** in a multi-shot dialogue scene.

---

## 1. Verbatim Production Script

```{.auteur title="SCENE EXHIBIT 02: SEEDANCE 2.5 DIALOGUE"}
[INTENT]
Create a cinematic, melancholic drama scene set in a humid, late-night laundromat, featuring @actor1 as SAMIRA, an exhausted artist hiding deep depression, and @actor2 as FELIX, her gentle, reliable long-time friend.

[LOGIC]
Ensure strict spatial continuity on the bench, maintaining a clear 180-degree axis, consistent eye lines, and precise prop transfer tracking from Samira's coat pocket into Felix's hand.

[AESTHETIC]
Medium: 35mm film, pronounced grain, shallow depth of field
Palette: Desaturated teal, harsh neon green reflections, dark slate blue
Lighting: Overhead flickering fluorescent tubes, soft rain-filtered street lighting
Location: Gritty 24-hour urban laundromat, row of spinning dryer drums, steamed glass storefront
Wardrobe Samira: Oversized navy woolen trench coat, dark ribbed beanie, charcoal sweater, worn leather boots
Wardrobe Felix: Dark maroon hooded sweatshirt, waxed canvas jacket, dark relaxed denim
Audio: Heavy rain against glass, low rhythmic dryer hum, coin tumbling diegetics, soft breathing

[OPENING]
MCU, eye-level, fixed side profile. Samira sits frame-left on a blue plastic bench, head resting softly on Felix's shoulder frame-right, staring blankly at the spinning dryer drums under flickering fluorescent light.

[EXECUTION]
[CAM 01] MCU, eye-level, fixed side profile -> [ACT] Samira stares blankly forward -> [ENV] Dryer drums spin continuously behind them.
[CAM 01] -> [ACT] Samira shifts her head slightly -> SAMIRA says (soft sigh) {It feels so quiet in here—} -> [ACT] Samira blinks slowly at the spinning laundry.
[CAM 01] -> [ACT] Samira adjusts her posture subtly -> SAMIRA says {—like time just stopped.} -> [ACT] Felix tilts his head gently toward her.
[CAM 02] CU, low-angle, focused on bench seating -> [ACT] Samira slides her right hand slowly into her coat pocket
[CAM 02] -> [ACT] Samira retrieves a brass key ring -> SAMIRA says {I won't be needing these—} -> [ACT] Samira holds the keys over Felix's open palm.
[CAM 02] -> [ACT] Samira presses the brass keys gently into his palm -> FELIX says (soft laugh) {For your new place?} -> [ACT] Felix closes his fingers securely over the keys.
[CAM 02] -> [ACT] Samira squeezes his closed fist firmly with both hands
[CAM 03] MCU, over-the-shoulder, looking past Felix to Samira -> [ACT] Samira closes her eyes tightly -> SAMIRA says (trembling exhale) {Yeah— a fresh start.} -> [ACT] Samira rests her cheek deeper against his shoulder.
[CAM 03] -> [ACT] Samira tightens her fingers around his jacket sleeve -> SAMIRA says {Thank you for staying tonight.} -> [ACT] Felix gazes warmly across the empty room.
[CAM 03] -> [ACT] Felix rests his chin gently atop her beanie
[CAM 01] MCU, eye-level, fixed side profile -> [ACT] Samira inhales a deep breath slowly -> SAMIRA says (muffled whisper) {Just stay like this—} -> [ACT] Samira remains completely still against his side.
[CAM 01] -> [ACT] Samira relaxes her shoulders completely -> SAMIRA says {—for one last minute.} -> [ACT] Felix pats her hand reassuringly.
[CAM 01] -> [ACT] Samira keeps her eyes closed peacefully -> [ENV] Rain streams down the exterior glass door.
[CAM 03] MCU, over-the-shoulder view -> [ACT] Samira swallows hard -> SAMIRA says (shaky breath) {Don't forget this.} -> [ACT] Samira rests silently against his chest.
[CAM 01] MCU, wide bench composition -> [ACT] Felix smiles calmly while Samira rests motionless on his shoulder -> FELIX says {Never, Sam.} -> [ACT] Both sit together as laundry tumbles endlessly in background.
```

---

## 2. Directorial Analysis & Theory Connections

This script is a masterclass in **subtle dramatic dialogue coverage, camera persistence, and platform syntax integration**:

### 1. Multimodal Binding Isolation
- **Pattern**: `@actor1 as SAMIRA` and `@actor2 as FELIX` are declared strictly in the opening sentence.
- **Directorial Rule**: Downstream in `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`, and `[EXECUTION]`, only the established names (`Samira`, `Felix`) appear. Reference tags are never redundantly repeated.
- **Theory Connection**: See [character_reference.md](../modules/character_reference.md).

### 2. Seedance 2.5 Syntax Overrides
- **Pattern**: Dialogue is rendered with curly braces `SAMIRA says (soft sigh) {Spoken line—}` and audio cues are formatted inline without baseline `[AUDIO]` tags.
- **Theory Connection**: See [seedance25_syntax.md](../modules/seedance25_syntax.md) and [tag_dialogue.md](../grammar/substates/tag_dialogue.md).

### 3. Named Camera Persistence (`[CAM 01]`, `[CAM 02]`, `[CAM 03]`)
- **Pattern**: Three distinct spatial camera angles are established and reused across 16 lines:
  - `[CAM 01]`: Fixed side profile on the plastic bench.
  - `[CAM 02]`: Low-angle close-up focused on hands and the key transfer.
  - `[CAM 03]`: Over-the-shoulder reverse looking past Felix to Samira.
- **Why It Works**: Numbered camera anchors hold lens perspective and spatial placement across edits, eliminating angle drifting.
- **Theory Connection**: See [tag_cam.md](../grammar/substates/tag_cam.md) and [01_conceptual_model.md](../grammar/01_conceptual_model.md).

### 4. Multi-Line Cognitive Pacing
- **Pattern**: Multiple consecutive lines share `[CAM 01]` to pace out silent emotional beats (staring forward $\to$ sighing $\to$ blinking $\to$ posture shift).
- **Why It Works**: Breaks subtle micro-expressions into digestible lines for **human visual pre-visualization** without forcing unwanted camera cuts.
- **Theory Connection**: See [01_conceptual_model.md](../grammar/01_conceptual_model.md) and [05_execution.md](../grammar/macroblocks/05_execution.md).
