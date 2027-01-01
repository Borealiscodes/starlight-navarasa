# 🪷 Starlight Navarasa — Q16.16 8D Lotus & 9-Ball Mandala

**Live Canvas:** [**https://borealiscodes.github.io/starlight-navarasa/**](https://borealiscodes.github.io/starlight-navarasa/)

> *Built with a little help from GitHub Copilot to get across the finish line—turning deterministic `Q16.16` fixed-point math, 8D lotus projections, `0.125 Hz` breath pacing, and `<= 850 Hz` Piper TTS narration into calming, offline-friendly AI slop.*

---

Offline, zero-dependency **9-Rasa (Navarasa) 8D Lotus Mandala & Pranayama Canvas** built in signed **Q16.16 fixed-point integer math** (`1.0 === 65,536`).

Maps the nine classical aesthetic essences of the *Nāṭyaśāstra* onto an 8-dimensional octagrammic lotus (`{8/3}`) anchored by the **9-Ball Equilibrium Core (*Śānta*)**—featuring deterministic slow-breath harmonic modulation, **WCAG-AAA (>7:1)** high-contrast palettes, **Piper TTS (`<= 850 Hz` low-pass) `.wav` narration**, and unbreakable **`aria-live="polite"`** screen-reader parity.

## 🪷 The Navarasa Radial Topology

| Ball | Position | Sanskrit | IAST | Essence | Geometric & Cue Resonance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `12:00` (Top) | **शृङ्गार** | *Śṛṅgāra* | Love, Beauty, Attraction | Magnetic alignment of cue tip to object-ball tangent |
| **2** | `01:30` | **वीर** | *Vīra* | Heroism, Courage, Focus | Committed stroke execution down the center line |
| **3** | `03:00` | **रौद्र** | *Raudra* | Fury, Kinetic Force | High-velocity break impulse & rail compression |
| **4** | `04:30` | **अद्भुत** | *Adbhuta* | Wonder, Awe, Discovery | Multi-rail diamond bank unfolding in mirror space |
| **5** | `06:00` | **बीभत्स** | *Bībhatsa* | Aversion, Recoil, Friction | Heavy draw spin reversing momentum across the baize |
| **6** | `07:30` | **भय** | *Bhaya* | Fear, Tension, Uncertainty | Thin cut shot skirting the jaw of a corner pocket |
| **7** | `09:00` | **करुण** | *Karuṇa* | Compassion, Grief, Softness | Feather-light touch deadening speed at the cushion |
| **8** | `10:30` | **हास्य** | *Hāsya* | Joy, Playfulness, Levity | Effortless combination shot dropping cleanly into place |
| **9** | `CENTER` | **शान्त** | *Śānta* | Peace, Stillness, Equilibrium | The invariant center—all trajectories return to rest |

## Accessibility & Calm Sensory Guarantees

- **WCAG-AAA Contrast (`> 7.0:1`):** Every ball badge (`21:1`), Sanskrit pill, and mandala ring is verified against `#0A0E17` Midnight Slate.
- **Pranayama Breathing Motion (`0.125 Hz`):** An 8-second deterministic sine-table breath cycle (`4s` inhale / `4s` exhale) with zero strobe, zero camera shake, and automatic `prefers-reduced-motion` compliance.
- **Dual-Mode Narration (`Piper .wav` + `aria-live`):** Plays pre-rendered `<= 850 Hz` filtered Piper TTS `.wav` clips (`./audio/rasa_01.wav`–`09.wav`) when present, seamlessly falling back to Web Speech / `aria-live="polite"` status announcements offline.

## 🚀 Quick Start

```bash
# 1. Generate deterministic GitHub profile SVG
python3 generate_mandala_svg.py

# 2. Launch offline interactive canvas
python3 -m http.server 8080 --bind 127.0.0.1
```
