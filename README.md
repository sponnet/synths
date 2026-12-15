# Studio

[Open the instrument gallery](https://sponnet-synths.netlify.app/) to choose between [STRATA](https://sponnet-synths.netlify.app/strata), a generative effects synth, and [FAULT](https://sponnet-synths.netlify.app/fault), a drum synth with an eight-bar sequencer.

**English is the working language for this project.** Use English for project conversations, interface text, accessibility labels, documentation, and new code comments. Preserve user-defined preset names, filenames, and MIDI device names.

## Getting started

Open `index.html` in a browser. The instruments run locally without a build step or package installation. Keep the HTML, JavaScript, CSS, and SVG files together. Start with a low monitoring level, then click a pad or press **Start** to enable audio.

For a local web address, run this command from the project directory if Python 3 is available.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Studio on localhost](http://127.0.0.1:8000/) and keep the server running. Press Ctrl+C in the terminal to stop it. Use the same browser profile and address each time to keep access to locally saved settings. Opening a file directly and using localhost can give you separate storage.

## Jam

[Open Jam](https://sponnet-synths.netlify.app/jam) to play STRATA and FAULT on one clock. Choose a pairing and press **Play**. Both instruments repeat eight bars together. Each pairing selects the matching kit and tempo.

| STRATA scene | FAULT pattern | Kit | BPM |
|---|---|---|---:|
| Choir Collapse | Hollow climb | Cavity | 155 |
| Bent Parade | Pressure roll | Bellows | 163 |
| Electric Choir | Arc drive | Rectifier | 165 |
| Cable Tension | Dome pulse | Dome | 170 |
| Last Resonance | Final release | Rectifier | 170 |

Change the scene, drum pattern or kit independently to keep your current tempo. A new combination can take a moment to render. The current loop keeps playing until the new one is ready, then both restart at bar one on the next downbeat. The bar counter shows the playing loop.

The two level sliders and mute buttons work immediately. Play the pads over the loop or audition them while stopped. **Escape** stops both loops and pad tails. Jam uses factory sounds and leaves your saved instrument settings untouched.

## STRATA

For a first listen, select **Water** and press **Autoplay**. Turn **Density** down for more space between sounds. Try **New seed** for a different arrangement or **Freeze 8** to repeat the first eight bars.

- **Sound bank** contains 168 one-shots across Core, Echoes, Ritual, Transmission, Cuts, Industrial, Industrial II, Caustic, Undercroft, Ricochet, Formants, Aviary, Foundry, and Suspension. The banks are arranged in two rows of seven. On narrow screens, scroll the bank strip sideways. Use the displayed keys `A S D F G H J K L Z X C` to play the 12 pads in the selected bank.
- **One-shot** lets you adjust pitch, duration, envelope, bend, color, texture, motion, character, level, pan, echo, and space. Click the waveform to replay the sound. **Randomize** changes its synthesis controls. **Reset** restores the default voice.
- **Layers** lets you enable Atmosphere, Organic, Particles, and Events independently. Click a sound name to include or exclude it and use the slider to set the layer volume.
- **Autoplay** provides density, variation, filtering, stereo width, timing, ducking, movement, and reverb controls. Set **Transpose** in semitones. Use **+ Save** to store a named preset in this browser.

For a dark industrial backing, select **Steelworks** and press **Autoplay**. Try **Deep Shaft** for a sparser rumble. In **Industrial**, use A/S/D for low beds, F/G/H for friction, J/K/L/Z for strikes and rattles, and X/C for a ringing ping and a pneumatic slam. The dry rumble pads use a 32 Hz high-pass filter. Echo and reverb retain the 115 Hz cutoff.

**Industrial II** adds 12 synthesized sounds. Select **Abandoned Factory** for sparse impacts, **Under Pressure** for pulsing bass and hydraulic swells, or **Scrapyard** for rattles and scraping metal. Press **Autoplay** to hear the layers together. Try **Texture** on Dredge for rougher grain, **Motion** on Debris for faster collisions, and **Character** on Howl for stronger feedback. [Listen to the individual WAVs](patterns/Industrial-II/).

**Caustic** pairs resonant bass sweeps with short filter accents. Start with **Black Acid** or **Solvent** at 130 BPM. **Undercroft** pairs machinery and low drones with knocks, scrapes and warning calls. Try **Cold Chamber** or **Alarm Shift** at 148 BPM.

**Ricochet** pairs bouncing impacts with brass stabs. **Formants** adds vowel sweeps and fragments of synthetic speech. Try **Choir Collapse** with FAULT’s **Hollow climb** at 155 BPM.

**Aviary** pairs the two-note Peewit with a falling Croak in **Call and Response**. Match it with **Call break** and the Quill kit. Raise Motion on Warbler for a faster trill.

**Foundry** adds 12 brass and valve sounds. Pair **Valve Room** with **Valve march** at 163 BPM. Switch to **Bent Parade** and **Pressure roll** for a denser second phrase.

Use **Chain drive** with Ratchet, then **Coast down** to expose the individual metallic hits. **Freight Yard** adds reversed rail friction and a slowly falling squeal.

**Suspension** models vibrating glass and steel. **Hanging Glass** sustains the bowed tones. **Cable Tension** brings out the impacts. Pair either with **Dome pulse** at 170 BPM.

### Twist

Select a pad and choose an effect. **Mental cut** chops the attack into triplets. Change the rate to 1/32 and raise Warp for more pitch scatter. **Hollow wire** feeds a short resonator into a longer feedback loop. Try it on Marbles. **Tunnel bend** darkens a sustained tone. Sweep below 50 closes the filter, above 50 opens it. Drive adds grit before the filter.

In **Brass Fragments**, **Backspin** reverses alternate slices. **Brass steps** repeats the cut at the root, a fifth up, a fourth down and an octave up. Select **Scatter** to return to randomized pitch.

**Glass climb** repeats one slice as an eight-note minor seventh arpeggio. Try it on Signal in **Glass Stair** over FAULT’s **Stair return**.

**Arc light** uses **Ring + LP** to multiply the pad by a sine wave before low-pass filtering. Cutoff tunes the sine and Sweep moves it. Try **Electric Choir** above **Arc drive** at 165 BPM.

**Rubber jaw** opens a resonant band-pass filter on every Rate division. Warp sets the range. Try it on Croak or a sustained bass note. **Slow Signal** and **Crosscurrent** offer a 150 BPM interlude before **Jaw snap** returns to 165 BPM.

**Cut speech** repeats and skips slices with two rests per eight subdivisions. Try **Cut Broadcast** over the last two bars of **Dead air**.

**Long hull** gives low horns a longer feedback tail. Use **Fog Warning** between repeats of **Beacon fall**.

**Gear shift** doubles the repeat speed in the second half of a four-step cycle. Try it on Links in **Signal Rush** with **Gear train**.

For an ending, start **Last Resonance** and **Final release** together at 170 BPM. Stop FAULT after the seventh bar’s downbeat and leave the final bar for STRATA.

Use the wet mix to retain the original attack. **Vary** changes the settings for this pad. Compare with the power button, or use **Clear FX** to remove the insert. Changes apply on the next trigger, before Echo and Space. Saved presets retain the settings and WAV renders include the processing.

Drag knobs vertically. Hold Shift for finer adjustment, double-click to reset, or use the arrow keys while a knob has focus. Escape stops the synth and your backing track.

### Backing tracks and export

The [sound guide](Luisterkaart.md) lists all 156 expansion sounds by bank and key. Use **+ Track** to audition your own audio alongside the synth.

**WAV** exports the selected one-shot with its effects tail. **Export WAV** renders all layers or a selected layer for 8, 16, 32, or 64 bars. Your backing track stays out of the export.

## FAULT

Click **Pulse · 165 BPM**, then **Start**. Compare **Dry only** with the full mix. Open **PQ-4 · Four-band EQ** and try Hollow, Bark, or Bite while the loop plays.

### Live arrangements

Pick an **Arrangement** to open its main groove and 15 related sections. Each section is eight bars. The 50 arrangements use 34 suggested running orders. The tempo stays steady while the kick moves from sparse half-time accents to a full groove. **Hollow climb** builds around toms, **Pressure roll** uses kick pickups, and **Final release** brings back metallic answers. The main groove repeats the first three bars in bars five through seven so the turnaround falls in bar eight. **Original loop** opens the earlier pattern, including any edits imported from this browser. Jam still uses the original patterns.

- **Loop** repeats the current section. While playing, select a different row or arrangement to queue it for the next eight-bar boundary. The last choice wins. **Cancel queue** keeps the current loop. The editor shows your selection while **Playing** identifies the audible section. Switching arrangements live keeps the tempo and kit steady.
- **Track** starts with the first checked row, skips unchecked rows and stops after the last checked row. Use **All** or **None** to build a custom set. **Suggested** restores the checked sections for this arrangement and keeps your step edits. **Track order** lists the active sections. With all 16 rows checked you get 128 bars. During playback you can change the remaining checkboxes.
- **Fills** follow the destination. Queue a drop before the final bar for a roll and a gap. Queue a breakdown for a short answer with space for the tails. A late queue changes only the steps still to come. A manual grid edit fixes the ending of that section until **Reset section** or **Randomize**.
- **Randomize** varies a repeating percussion figure and its answer within one section. You can edit the variation in the grid, undo it or restore the factory section with **Reset section**. Both WAV buttons export the section in the editor.
- This branch saves the arrangement checkboxes, section edits and instrument settings separately from the original FAULT session. The first visit copies existing FAULT settings from the same browser origin. MIDI mappings remain shared.

Run `node tests/arrangements.cjs` to check all factory arrangements and their variations.

### Sequencer

Choose any of 23 kits and 50 patterns independently. Each pattern contains eight bars of 16 steps for Kick, Rumble, Snare, Hat, Clang, and Tom. Choose from eight Core patterns at 160 BPM, seven Pulse patterns at 165 BPM and 35 Live patterns at 130, 148, 150, 155, 163, 165, 170 BPM.

In **Live**, choose a pattern and click **Load … kit** to pair it with the suggested sound. Try **Undertow** with Bore for a hollow offbeat, **Stagger** with Hinge for a kick double, or **Re-entry** for a sparse four-bar lead-in. Selecting an arrangement while stopped loads its original tempo. External MIDI clock takes priority. The patterns are original variations arranged by ear.

| Action | Control |
|---|---|
| Play or pause | Space |
| Stop and return to bar one | Square stop button |
| Edit a bar | Click its thumbnail or press 1–8 |
| Keep the playing bar visible | Follow |
| Toggle a regular hit | Click a step |
| Toggle an accent | Shift-click |
| Toggle a soft hit | Right-click |
| Audition or mute a track | Track name or M |
| Edit a phrase | Copy, Paste, Clear bar, Undo, or Reset section |

FAULT saves pattern edits, kit settings, mutes, tempo, and mixer settings locally.

**Reset to defaults** stops playback and clears this experiment’s settings and the shared MIDI mappings after confirmation.

### Parallel mixer

The 24 send knobs control how much of each track enters each channel before processing. Drag up or down to adjust a send. Double-click to restore its default. Home and End select the minimum and maximum on a focused knob.

| Channel | Default input | Processing |
|---|---|---|
| Dry | All six tracks at 100% | Unprocessed drums |
| Body | Kick only | Low-frequency saturation |
| PQ-4 | Kick only | Four-band parametric EQ between two drive stages |
| Rasp | Kick only | Hard clipping with a bright, filtered edge |

Use the channel buttons to switch paths independently. The PQ-4 channel approximates the pedal sound. **Mid Hz** sweeps the middle band and the expandable panel provides the remaining EQ controls.

The summed mix passes through tempo-synced delay, reverb, output gain, compression, and a final soft limiter. The compressor defaults to a −12 dB threshold, 4:1 ratio, 5 ms attack, and 110 ms release. **GR** shows gain reduction. The stereo meter shows average level and held peaks. The limiter stays active with compression off and caps sample peaks at −2.5 dBFS.

**Dry WAV** renders the unmuted sequencer tracks before sends and master processing. **Mix WAV** renders the active routing and effects. Both export eight bars as stereo 16-bit WAV at 44.1 kHz. Live MIDI notes are excluded.

### MIDI input

1. Open FAULT in a browser with Web MIDI support, such as Chrome. If the browser blocks MIDI on a file URL, try the localhost setup above.
2. Click **MIDI IN**, grant access, and select the input port and channel. For a DAW, choose the same virtual bus as its MIDI output.
3. Enable **Clock & transport** to follow external tempo, Start, Stop, Continue, and Song Position. Enable clock output on the source. **MIDI EXT** indicates external sync. Disable sync to return to the internal tempo.
4. Enable **Notes** for velocity-sensitive triggering. To remap a note, click a track under **MIDI Learn** and play the desired note. Assigning an occupied note swaps the two mappings.

| Track | Kick | Rumble | Snare | Hat | Clang | Tom |
|---|---:|---:|---:|---:|---:|---:|
| Default MIDI note | 36 | 35 | 38 | 42 | 49 | 45 |

If the clock stops arriving, playback pauses. Restart transport on the source. Use **Disconnect** to release the port.

## Project files

| Area | Files |
|---|---|
| Gallery and shared styling | `index.html`, `studio.css`, `fault-logo.svg` |
| Shared Jam transport and pairings | `jam.html`, `jam.css`, `jam.js` |
| STRATA interface and synthesis | `strata.html`, `style.css`, `app.js`, `engine.js`, `expansion.js`, `twist.js` |
| FAULT interface and synthesis | `fault.html`, `fault.css`, `fault.js`, `drums.js`, `arrangements.js` |
| FAULT mixer, metering, and MIDI | `mixer.js`, `meter.js`, `midi.js` |
| Optional synthesized examples | [patterns](patterns/) |
