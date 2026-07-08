# Pulse — Browser Soundboard

A 16-pad soundboard built with plain HTML, CSS, and the Web Audio API. Every sound is **synthesized live in the browser** — no audio files to load, no licensing concerns, works instantly offline.

## Features
- **16 pads** (brief required 12+): Kick, Snare, Hi-Hat, Clap, Tom, Cowbell, Rimshot, Shaker, Blip, Zap, Chime, Coin, Power Up, Laser, Blop, Alarm
- **Continuous, looping sounds** — clicking a pad doesn't just play a one-off hit, it starts that sound repeating on a loop. It keeps going until you either click the pad again or hit **Stop All** — nothing stops on its own.
- **Volume slider** — smoothly controls master output gain, live, even while pads are looping
- **Stop All button** — immediately halts every currently looping pad and cuts any sound still ringing out
- **Keyboard shortcuts** — each pad shows its key (`1234 / qwer / asdf / zxcv`, classic 4×4 drum-machine layout); pressing again toggles it off
- **Live audio visualizer** — a canvas frequency display reacting to whatever's playing
- Persistent pulsing glow + status dot on any pad that's currently looping, plus a ripple on every hit

## Project structure
```
soundboard/
├── index.html
├── style.css
└── script.js
```

## Run it
No build step, no dependencies — just open `index.html` in a browser. (Click anywhere on the page first if sound doesn't play immediately — browsers require a user gesture before audio can start.)

## How the sound design works
Each pad is a small synthesis recipe built from oscillators, filtered white noise, and gain envelopes:
- **Kick/Tom** — sine oscillator with a fast pitch sweep downward
- **Snare/Clap/Hi-Hat/Shaker** — filtered bursts of white noise with different filter bands and decay times
- **Cowbell/Coin/Alarm** — two detuned square-wave tones for a metallic/chiptune character
- **Chime** — three sine partials with staggered decay for a bell-like tail
- **Zap/Laser/Powerup** — sawtooth or sine sweeps for classic sci-fi/arcade effects

All sounds share one `AudioContext` and a master `GainNode` (for the volume slider), which feeds an `AnalyserNode` for the visualizer before hitting the speakers.

## Deploy it
Static site — works on GitHub Pages, Netlify, or Vercel with zero configuration.
