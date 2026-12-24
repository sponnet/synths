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

### RIFT shared return

Raise **RIFT send** on STRATA or FAULT to send its loop and pads through the same filterbank. Both sends start at zero. **Dry level** only controls the direct path, so you can turn it down to zero and keep feeding RIFT. **Mute** cuts both paths. **Solo RIFT** silences both dry channels while keeping the sends active. Moving either dry fader to a positive level exits Solo. A muted channel still needs to be unmuted. To isolate processed STRATA, turn off Patch source, set the FAULT send to zero, raise the STRATA send and Return, then enable Solo RIFT. The dry channels stay stereo. **Return** blends the mono filtered signal back in before master compression. **Cutoff** shifts both filters in semitones.

Choose a note length for each LFO to lock its phase to the playing loop. The clock switches on the same downbeat as a queued pairing or tempo change. **Free · Hz** uses the adjustable rate for LFO A. **Input hits** restarts the Input LFO on attacks in the combined send. Signed depth sets the sweep in octaves. LFO A primarily moves filter 1 and the Input LFO primarily moves filter 2, each moving the other filter by half as much in the opposite direction. Linked patches also carry filter 1’s motion into filter 2.

Expand **Full RIFT editor** to access the standalone filter dials, routing, envelopes, live modulation graphs and all 22 matrix sliders. Closing it leaves the sound and settings intact. The compact depth controls adjust both filters together. Use the matrix for independent depths. **Cutoff** transposes both filters relative to the editor settings. **Reset patch** restores patch modulation and clears the transposition. Turn on **Patch source** to feed the selected patch’s noise or feedback into the filters alongside the sends. It starts immediately, even with Jam stopped. Try Dry ice with both sends at zero. Use **Return** for volume. **Trigger** restarts one-shot patches such as Impact. Switch off Patch source to return to sends alone, or press Escape to stop everything. Set the Input LFO clock to **Input hits** to edit threshold, gap and retrigger behavior.

**RIFT IN** shows the summed sends and patch excitation before filtering. **TO MASTER** shows the filtered return after its level control and before master effects. Both meters show smoothed RMS in dBFS. Feedback can sustain a return after the input subsides.

### Jam master bus

Dry channels and RIFT share a stereo master with distortion, delay and compression in that order. Both effect mixes start at zero. Raise **Mix** to hear each one. The distortion clock sets the cycle length of a pulse that varies **Drive**. **Pulse depth** sets how far drive dips and **Phase** shifts the peak. The delay clock sets the spacing between echoes, with **Feedback** controlling repeats. Both follow Jam’s playing tempo, including queued tempo changes. Select **Free** to adjust drive rate in Hz or delay time in milliseconds. Stop clears the delay buffer.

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

## RIFT

[Open RIFT on the experiment branch](https://codex-fault-arrangements--sponnet-synths.netlify.app/rift) or open `/rift.html` on localhost. Use HTTPS or localhost for AudioWorklet. RIFT is an independent digital interpretation of a dual resonant filterbank. It uses two nonlinear state-variable filters and a clocked noise source, with no samples from the reference videos.

- Start at low volume. **Siren** sweeps two linked filters. **Sputter** feeds stepped noise back through them. **Relay** uses fast LFO triggers. Turn **Link** to jump through harmonic ratios. **Impact** fires once on start and again when you press **T**.
- Under **Excitation**, choose clocked noise, noise plus feedback, or feedback from filter 2 before or after the amplifier. **Clock** offsets the noise sampling rate relative to filter 1. **S&H** sets how much feedback is sampled at that rate. **Load audio** loops a local file summed to mono and disconnects the internal exciter.
- For a pitched source, choose **Sine**, **Pulse**, **Saw**, **Ring metal** or **Phase warp**. For texture, try **White noise**, **Pink noise** or **Brown noise**. **Dust bursts** and **Metal strikes** have density and decay controls. Set density to zero and press **T** for individual hits.
- Choose **Live input** for a microphone or audio interface. Use headphones and start with a low monitoring level. Press **Start** to grant browser input access. Once connected, the device list shows available inputs. Changing devices stops monitoring. Press **Start** again to use the selected input. **Stop** releases the device.
- In the **Parallel mixer**, **Dry** passes the unprocessed source to the master, **Send** controls the level entering the filterbank before drive, and **Return** blends the processed signal into the master. File and live input start at 80% dry, 75% send and 65% return. Patch changes keep the external source and fader positions. The master controls the combined level. Use **Record** for live input and **Render WAV** for files or internal sounds.
- **Input LFO** listens to the selected file, live signal or any of the ten new generators before the mixer. Click **Enable** to restart a sweep on each detected attack. The blue indicator flashes on triggers. Lower **Threshold** for softer hits and raise **Gap** to ignore closely spaced peaks. **One shot** runs one cycle per hit. **Loop** continues cycling and resets phase on the next hit. **Rate** sets cycles per second. Both LFO waveform menus include **Sine**. Each filter has a separate depth in octaves. Try +2 and −1 for opposing sweeps. This module starts off, remains independent of the free-running LFO and keeps its settings across patch changes.
- **BPM** starts at 168. Each LFO can run in Hz or take its cycle length from the shared tempo. At 168 BPM a quarter note runs at 2.8 Hz and an eighth note at 5.6 Hz. Dots mark dotted durations and T marks triplets. Timing controls the speed of a cycle. The Input LFO still restarts on detected attacks.
- **LFO graphs** scroll from right to left. The white dots and signed values show each oscillator’s output from −1 to +1 before the matrix. Blue vertical marks indicate input triggers. Each graph can show 250 ms, 2 s, 8 s or 32 s. Stop clears both histories.
- **Phase** advances each waveform by 0–360° independently. Use the arrow keys for 1° steps. In Jam, set the main LFO to Sine, 1/4 note, 90°, ABS off and Amplifier depth −100% for a dip on each quarter-note kick. With ABS on, choose 1/2 note for the same pulse spacing.
- **ABS** folds negative LFO values above zero independently for each oscillator. A sine produces two positive pulses per cycle. Set **Amplifier** to 100% and its LFO depth to −100% for rhythmic dips to silence. The amplifier ranges from 0 to 200% and affects only the filtered signal.
- **Modulation matrix** gives each oscillator a signed depth for cutoff, resonance, shape and notch on each filter, plus drive, feedback and amplifier gain. Drag left to invert, right for positive depth or double-click to zero. **Clear routes** resets all 22 depths. Cutoff uses octaves, drive uses dB and the other controls use percentage points. The engine sums the two contributions before limiting the parameter. External feedback starts at zero and returns only to the filter path. Clocked noise mode keeps feedback disconnected.
- **Modulation rings** show the free-running LFO in purple and the Input LFO in blue. Each arc shows its modulation range around the base frequency. The white dots follow the two oscillators separately, excluding envelope and FM movement. A linked Filter 2 follows the harmonic ratio and inherits Filter 1’s free-running LFO in addition to its own depth.
- **Record** captures up to 60 seconds of the performance. Click **End take**, then **WAV** to download. Starting a new recording replaces the previous take. **Render WAV** synthesizes a fresh 1–32 second pass with the current settings. Both export mono 24-bit PCM. The renderer defaults to 48 kHz until audio is initialized, then uses the audio context rate.
- Drag a dial vertically, hold Shift for precision, or use the arrow keys. Double-click to restore a single value. **Mutate** changes several parameters without changing the output level. Space toggles playback.

## FAULT

Click **Pulse**, then **Start**. Compare **Dry only** with the full mix. Try **Hollow**, **Bark**, or **Bite** on the PQ-4 card while the loop plays.

### Tracks

The numbered list contains 48 eight-bar grooves. **Show alternates** reveals two closely related Pulse takes at the bottom, bringing the total to 50. The list ranks factory patterns by rhythmic changes across all eight bars, giving extra weight to kick placement and less to velocity changes. Your edits stay with their source tracks and do not reorder the list. Each loop uses whole source bars with a distinct turnaround in bar eight.

FAULT starts at **168 BPM** and remembers manual tempo changes. The first upgrade from the 20-track version discards the old track-based tempo. Selecting a track or loading Pulse leaves the global tempo alone.

- While stopped, click a track to select it. Use **Load … kit** to recall its suggested sound where available.
- Double-click to restart at bar one, keeping the current kit and clearing the queue. With MIDI clock enabled, playback follows the incoming pulses.
- During playback, a single click queues the next loop at the eight-bar boundary and keeps the current BPM and kit. Select another track to replace the queue or click **Cancel queue**.
- Loop edits use separate browser storage. The former arrangement data remains in its previous storage key.

Hold **Empty** or **Fill** during playback with a mouse, touch or keyboard. While held, the step grid shows the original hits in grey and live hits in color. Split cells show two 32nd notes. Release to return to the original groove at the current position. If you hold both, the most recently pressed wins. Temporary hats, snares and toms can sound even if their pattern lanes are muted, so you can perform over a kick-only loop. Mixer routing still applies. These gestures leave your mutes, queued track, edits and WAV exports unchanged.

| Action | Control |
|---|---|
| Play or pause | Space |
| Empty the low end and rattle the hats | Hold Empty or E |
| Play a snare and tom roll | Hold Fill or F |
| Stop and return to bar one | Square stop button |
| Edit a bar | Click its thumbnail or press 1–8 |
| Keep the playing bar visible | Follow |
| Toggle a regular hit | Click a step |
| Toggle an accent | Shift-click |
| Toggle a soft hit | Right-click |
| Audition or mute a track | Track name or M |
| Edit a phrase | Copy, Paste, Clear bar, Undo, or Reset loop |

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

Use the channel buttons to switch paths independently. The PQ-4 channel approximates the pedal sound. The card groups the four EQ gains with **Mid Hz** and **High Hz**. The three presets set **Mid Hz** to 365, 730, or 1360 Hz and enable the channel without changing the other EQ settings.

### Performance FX

The four parallel channels feed eight effects in series before the master. All start neutral.

- **Low-pass → High-pass → Band-pass**. Lower **Cutoff** to darken the drums or raise **HP cutoff** to pull the bass out for a build. Raise **BP mix** and sweep **Center** to isolate a band. Higher **Q** narrows it.
- **Phaser → Flanger**. Raise the respective mix for moving notches. **Sweep** and **Cycle** set the modulation period from a quarter beat to eight bars at the current tempo. **Feedback** intensifies the flanger.
- **Saturation → Overdrive → Crusher**. Add **Grit** for saturation or raise **OD mix** and shape the distortion with **Gain** and **Color**. For a rough kick with some punch left, try **Bits** 4, **Hold** 18×, **Push** 48% and **Crush mix** 65%. Hold repeats each sample for the selected number of frames. Crusher uses AudioWorklet on HTTPS or localhost.

**Bypass FX** preserves the knob positions. **Reset FX** restores neutral settings and retains controller assignments.

Connect **MIDI IN** and click **Learn** beneath any performance knob. Move a MIDI CC control on the selected channel to assign it. Right-click its CC label to clear the assignment. CC input works with Notes disabled. For a controller without a clock, disable **Clock & transport**. Assignments are saved in this browser.

### Master

**Note → Out** estimates the last hit’s latency in milliseconds. It uses the browser’s audio output timestamp and includes the compressor’s 6 ms lookahead. MIDI notes and clock pulses use their event timestamps. Sequencer hits use the intended beat, excluding advance scheduling. When output timestamps are unavailable, the estimate uses reported buffer and device latencies. This is a timing estimate, not an acoustic measurement at the speakers. Stop clears the display.

The processed signal passes through tempo-synced delay, reverb, output gain, compression, and a final soft limiter. The compressor defaults to a −12 dB threshold, 4:1 ratio, 5 ms attack, and 110 ms release. **GR** shows gain reduction. The stereo meter shows average level and held peaks. The limiter stays active with compression off and caps sample peaks at −2.5 dBFS.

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
| RIFT filterbank and capture | `rift.html`, `rift.css`, `rift.js`, `rift-dsp.js`, `rift-patches.js`, `rift-worklet.js` |
| Shared Jam transport and pairings | `jam.html`, `jam.css`, `jam.js` |
| STRATA interface and synthesis | `strata.html`, `style.css`, `app.js`, `engine.js`, `expansion.js`, `twist.js` |
| FAULT interface and synthesis | `fault.html`, `fault.css`, `fault.js`, `drums.js`, `loops.js` |
| FAULT mixer, metering, and MIDI | `mixer.js`, `meter.js`, `midi.js` |
| Optional synthesized examples | [patterns](patterns/) |
