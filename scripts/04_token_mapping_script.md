---
filters:
  - auteur
---

# Verified Script Exhibit: Aesthetic Token Mapping Dictionary

> [!NOTE]
> **ILLUSTRATIVE DIRECTORIAL REFERENCE ONLY**  
> Verbatim reference from verified production scripts. Demonstrates the **Aesthetic Token Mapping Extension** in a rapid, multi-location ensemble comedy teaser.

---

## 1. Verbatim Production Script

```{.auteur title="SCENE EXHIBIT 04: TOKEN MAPPING TEASER"}
[INTENT]
Create a dry, eccentric comedy ensemble teaser featuring @actor1 as EVAN, @actor2 as ROBERT, @actor3 as ROSA, @actor4 as SARAH, and @actor5 as GABRIEL, showcasing stylized moments across distinct environments with deadpan performances, theatrical symmetry, and vintage cinematic texture.

[LOGIC]
Maintain absolute spatial symmetry, centered compositions, and eye-level camera placements throughout. Preserve rigid 180-degree axis discipline, crisp match-on-action cuts, and deadpan facial immobility between edits, ensuring props and wardrobe items remain locked across location transitions.

[AESTHETIC]
Medium: 35mm film grain, anamorphic lenses, pastel saturated tones, flat theatrical lighting.
Palette: Mustard yellow, mint green, dusty coral, faded burgundy, dark teal.
Lighting: High-key soft overhead light, flat frontal fills, minimal shadows, crisp geometric rim lights.
Location Mapping: vintage retro bowling alley with polished maple lanes and analog scoreboards -> LOC01; symmetrical taxidermy library with yellow patterned wallpaper and brass ladders -> LOC02; sunlit botanical greenhouse filled with geometric glass panes and layered ferns -> LOC03.
Wardrobe: mustard yellow track jacket and red sweatband -> EV01; tweed vest and knitted wool beanie -> EV02; burgundy velvet blazer and gold monocle -> RO01; silk floral robe and ascot tie -> RO02; teak safari shirt and yellow beret -> RS01; emerald jumpsuit and oversized wire glasses -> RS02; plaid pleated coat and pearl headband -> SA01; lavender cardigan and silk headscarf -> SA02; olive flight jacket and leather aviator cap -> GA01; denim overalls and red bandana headwrap -> GA02.
Music: Full Orchestra throughout the teaser, Dry staccato harpsichord, plucked cello ensemble, and whimsical woodwind rhythms.

[OPENING]
Centered medium wide shot in LOC01 retro bowling alley. Robert stands dead-center in RO01 holding a heavy marble bowling ball at chest height, staring directly into the camera lens with unblinking deadpan intensity under soft pastel lighting.

[EXECUTION]
[CAM] MS, centered lockoff -> [ACT] Robert in RO01 holds marble bowling ball at chest height -> Robert (V.O) says {We never agreed on the terms.} -> <Bowling ball resin clink> -> (Dry staccato harpsichord plucks opening theme.)
[CAM] WS, dead-center perspective -> [ACT] Evan in EV01 sits frozen in mid-bowling pose down lane in LOC01, turning only his eyes toward camera -> (Low cello pluck accents the motionless freeze.)
[CAM] MCU, straight-on framing -> [ACT] Rosa in RS01 stands against mustard wallpaper in LOC02, hands resting on brass ladder -> Rosa says {The parrot died of natural causes.} -> <Squeaky shoe leather pivot> -> (Whimsical bassoon thud.)
[CAM] MS, symmetrical side angle -> [ACT] Sarah in SA01 methodically stamps vintage library cards at wooden desk in LOC02 -> Robert (V.O) says {And yet, the evidence suggests otherwise.} -> <Rhythmic ink stamp thump> -> (Crisp flute arpeggio plays.)
[CAM] MCU, centered composition -> [ACT] Gabriel in GA01 trims miniature bonsai tree with tiny shears inside LOC03, expression unblinking -> <Sharp scissor snip> -> (Tense staccato cello rhythm continues.)
[CAM] MS, eye-level lockoff -> [ACT] Evan in EV02 sits at LOC01 counter drinking milk through bendy straw -> Evan says {I have an airtight alibi.} -> <Glass straw slurping sound> -> (Upbeat pizzicato tempo accelerates.)
[CAM] INS, static macro shot -> [ACT] Sarah in SA02 adjusts brass magnifying glass over green fern leaf in LOC03 -> <Brass rim metallic tap> -> (Fast harpsichord cadence.)
[CAM] MS, theatrical centered setup -> [ACT] Robert in RO02 sits behind mahogany desk in LOC02 pressing heavy brass seal into red wax -> Robert says {Case officially reopened.} -> <Warm wax stamp compression> -> (Sudden sharp harpsichord chord strikes.)
[CAM] MCU, eye-level static -> [ACT] Rosa in RS02 holds vintage cream rotary phone among tropical leaves in LOC03 -> <Rotary dial wheel click> -> (Rhythmic woodblock tick-tock beat.)
[CAM] WS, wide center lane track -> [ACT] Gabriel in GA02 slides across polished bowling lane in LOC01 holding silver trophy, keeping total upper body stillness -> <Wood floor slide friction> -> (Dramatic string crescendo rises.)
[CAM] WS, wide group symmetry (5 characters) -> [ACT] Evan in EV02, Robert in RO01, Rosa in RS02, Sarah in SA01, Gabriel in GA01 stand shoulder-to-shoulder in tight centered lineup inside LOC03, turning heads simultaneously to camera-left -> <Unified shoe pivot click> -> (Abrupt orchestral hit followed by brief silent pause.)
[CAM] MS, static centered lockoff -> [ENV] Centered title card over deep teal textured backdrop in LOC02 -> [VFX] Bold mustard yellow serif letters "THE SUPER-ORDINARY-PECULIAR SYNDICATE" pop into frame with animated shadow drop -> <Mechanical typewriter hammer strike> -> (Energetic final pizzicato chord flourish concludes.)
```

---

## 2. Directorial Analysis & Theory Connections

This script demonstrates how to direct a **highly complex multi-character, multi-environment teaser trailer** without drowning the prompt in repetitive descriptive prose:

### 1. The `Description -> TOKEN` Lookup Dictionary
- **Pattern**: 3 distinct environments (`LOC01`, `LOC02`, `LOC03`) and 10 costume setups (`EV01`, `EV02`, `RO01`, etc.) are declared once in `[AESTHETIC]`.
- **Why It Works**: Establishes a clean mapping table so that downstream in `[OPENING]` and `[EXECUTION]`, the director writes `LOC01` and `EV02` instead of repeating 20-word environmental descriptions.
- **Theory Connection**: See [token_mapping.md](../modules/token_mapping.md) and [03_aesthetic.md](../grammar/macroblocks/03_aesthetic.md).

### 2. High-Velocity Location Transitions
- **Pattern**: The script cuts rapidly between the bowling alley (`LOC01`), taxidermy library (`LOC02`), and greenhouse (`LOC03`) across 12 short beats.
- **Directorial Precision**: Because the location tokens are locked in `[AESTHETIC]`, the model's visual reasoning layer switches environments instantaneously while holding character wardrobe items (`RO01`, `RS02`) perfectly consistent.
- **Theory Connection**: See [tag_trans.md](../grammar/substates/tag_trans.md) and [05_execution.md](../grammar/macroblocks/05_execution.md).

### 3. Spatial Staging & Symmetrical Blocking
- **Pattern**: `[CAM] WS, wide group symmetry (5 characters) -> [ACT] Evan in EV02, Robert in RO01, Rosa in RS02, Sarah in SA01, Gabriel in GA01 stand shoulder-to-shoulder...`
- **Why It Works**: Commands precise spatial geometry and unified simultaneous choreography for a 5-character ensemble lineup.
- **Theory Connection**: See [tag_block.md](../grammar/substates/tag_block.md) and [03_execution_director.md](../grammar/03_execution_director.md).
