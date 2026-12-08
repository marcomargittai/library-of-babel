# THE LIBRARY OF BABEL

![THE LIBRARY OF BABEL poster](poster/poster.png)

what if we think on the ruins of big tech?

A first person game about what survives. In the story, five tech companies bought and pulped the books to train one model, BABEL, which then ran the country until the grid failed and locked all of it away. Twenty six years later you fall into a dead data center and put a small, hidden, local AI back together from scrap. It runs offline, on one machine, on a battery you crank by hand. The full story is in `docs/STORY-v2.md`.

The title comes from Borges: a library that holds every possible book, so every true sentence sits next to every false one and nobody can tell which is which. That is what a language model is. The game argues for the opposite of BABEL: a small library that knows it can be wrong.

Techno Social Encounters . Assignment 4 . THUAS . Marco Margittai . December 2026

```
finite-oracle/
  oracle.sh          launcher + telemetry sidecar (bash, about 150 lines)
  www-v2/            the game as submitted (oracle.sh serves this one)
    index.html       the oracle: interface, intro, energy accounting (handwritten, no frameworks)
    game.js          the game: first person, story, K's diary and its locks, drone, escape, journal, generated score
    scene.js         the world: one hand written webgl shader (the shaft), no library, no models, no textures
    audio/           two short radio recordings (the only audio files, everything else is generated live)
  www/               the first version, kept for comparison (ORACLE_WWW=www ./oracle.sh)
  models/            the weights live here after ./oracle.sh fetch (935 MB, not included)
  poster/            poster (poster.png, editable index.html), teaser text (TEASER.md), five stills from the game
  docs/CONCEPT.md    concept text
  docs/PRINCIPLES.md permacomputing principles, where it holds and where it fails
  docs/STORY-v2.md   the story and the emotional curve of the submitted version
  docs/STORY.md      the world and its history
  docs/MIRO.md       miro board plan + 2 minute demo script + review prep
  docs/blueprint.svg system diagram for miro
```

Total code: 4 files you can read in a weekend. Zero dependencies besides llama.cpp. Zero requests leave the machine.

---

## Setup on macOS (about 20 minutes, most of it downloading)

You need: a Mac with Apple Silicon (M1 or newer), about 2 GB free disk, internet **once**.

**1. Install llama.cpp** (the engine that runs the model, one binary). If you do not have Homebrew, get it from brew.sh first.

```bash
brew install llama.cpp
```

Check it worked:

```bash
llama-server --version
```

**2. Put this folder somewhere sensible** (Desktop is fine) and open Terminal in it:

```bash
cd ~/Desktop/finite-oracle
```

**3. Download the surviving weights** (935 MB, OLMo 2 1B Instruct by Ai2, a nonprofit, fully open: weights, training data and training code):

```bash
./oracle.sh fetch
```

This also writes a SHA256 fingerprint, which the interface shows as the unit serial number.

**4. Turn wifi off.** For real. This is the point.

**5. Wake the oracle:**

```bash
./oracle.sh
```

or with real power measurement (asks for your Mac password once, uses Apple's own `powermetrics`):

```bash
./oracle.sh --measure
```

**6. Open** `http://127.0.0.1:8080` in Chrome or Safari. Full screen it (Ctrl+Cmd+F). Press any key.

Stop with Ctrl+C in Terminal.

### The game

**I . The Fall.** You fall through the roof of NL-04, a dead data center in the polder. A few metres away lies a woman who fell through the same glass weeks ago and crawled toward the desk. Her pack holds a battery cell from Delft and a child's drawing. On the desk, a note from K, the man who kept a small open AI running down here for 26 years, addressed to someone called Ilse. Put the machine back together and crank the generator.

**II . The Library.** Sit at the terminal and talk to it. Every question about K unlocks one of K's diary entries (10 in total): the model answers in its own words, then the entry is shown as K wrote it. Suggested questions appear as you go. Some entries are locked by K behind a riddle, and the key is somewhere in the world: on the drawing, in a tin at the top of a fallen girder you have to climb, in K's own words. Three wrong keys and the entry burns forever. A running machine glows: a drone sweeps the shaft every minute or so, and if the screen is on, your exposure rises. Kill the power (TAB) and wait in the dark. A radio picks up Delft, then the people hunting libraries.

**III . The Collectors.** At 100% exposure, or once you have heard enough, they land on the roof. You have 80 seconds to pull the drive and get out through K's door. Too slow and they take it (you can retry). Falls from high up hurt, from the girder they kill you. About 15 to 25 minutes. Saves itself. **J** opens the journal.

| key | |
|---|---|
| WASD / arrows | move |
| mouse | look (click once for pointer lock; if the browser refuses, drag to look) |
| Space | jump. you can climb onto desks, slabs, fallen racks, the fallen girder |
| Shift | sprint |
| F | interact. hold F at the crank and at the door wheel |
| J | journal: what you know, the riddles, your exposure |
| Tab | at the terminal: kill the power before the drone sees the glow |
| L | flashlight |
| M | sound |
| Esc | stand up from the terminal / pause |

Everything you crank becomes the battery the model runs on. Wear headphones: the score, the wind, the drips, the radio static, the engine on the roof and the boots coming down the galleries are generated live and placed in 3d. All dialogue is subtitles. The only voices are the two radio broadcasts, synthetic and buried in static.

### Useful URL options

| URL | what it does |
|---|---|
| `?new` | new game from the start. **this is the one to play** |
| `?nointro&stage=assembled` | parts installed, battery empty. crank, power on, sit, ask. **best for a live demo** |
| `?nointro&stage=powered` | the machine is running, ask K's diary |
| `?nointro&stage=alarm` | the Collectors are on the roof, the 80 second escape. **best for showing the ending live** |
| `?mute` | no sound at all |
| `?nointro` | straight to the terminal |
| `?reserve=200` | fresh reserve of 200 J. small reserve = it runs dry in the demo |
| `?noscene` | no 3d, flat terminal. cheaper, works on very old machines |
| `?scale=0.35` | fixed render resolution for the 3d scene (default adapts itself) |

Combine them: `http://127.0.0.1:8080/?new&mute`

### Commands inside the oracle (they cost nothing)

`/help` `/prompt` (show the hidden instructions) `/tokens` (show token boundaries) `/ledger` `/export` `/scene` (3d on or off) `/fx` `/sound` `/intro` `/refill` (the cheat) `/wipe` (clear ledger and chalk marks)

Hold **Option** or hold the crank button to crank energy back in.

### Troubleshooting

- **"no weights"**: run `./oracle.sh fetch` with wifi on.
- **Page says "0 instances responding"**: llama-server did not start. Look at `.state/llama.log`.
- **llama-server complains about `--path`**: your llama.cpp version changed the flag. Run the server and a static server separately:
  `llama-server -m models/OLMo-2-0425-1B-Instruct-Q4_K_M.gguf --port 8080` and in a second tab `cd www-v2 && python3 -m http.server 8081`, then open `http://127.0.0.1:8081/?api=http://127.0.0.1:8080`. (Telemetry then needs `oracle.sh` for the sidecar part, or shows n/a.)
- **3d is slow**: it lowers its own resolution. If still slow, `/scene` off or `?noscene`.
- **Port busy**: `ORACLE_PORT=8090 ./oracle.sh`
- **Other model**: `ORACLE_MODEL=/path/to/other.gguf ./oracle.sh`. Any GGUF chat model works.

### Old laptop (Linux)

`oracle.sh` runs on Linux too (battery and network read from `/sys` and `ip`, power is estimated). Build llama.cpp from source (`git clone`, `cmake -B build && cmake --build build`, only a C++ compiler needed), copy this folder on a USB stick, run `./oracle.sh`. Use `?noscene` on anything older than about 2016. The model runs on CPU, slower, and that slowness is honest.

---

## What is real and what is staged

The interface marks this itself: **◆ measured on this machine . ~ estimate . ○ simulated or story**

| thing | status |
|---|---|
| the model answering, offline | **real**. llama.cpp on your Mac, nothing leaves 127.0.0.1 |
| model file, size, parameters, context, vocabulary, fingerprint | **real**, read from llama-server and the file |
| tokens in and out, speed, timings | **real**, from llama-server |
| live token count while typing | **real**, the model's own tokenizer |
| hidden system prompt (`/prompt`) | **real**, that exact text is sent every time |
| processes, load, what else is awake, battery, network route, wifi | **real**, read once a second by `oracle.sh` |
| "outside requests: 0" | **real**, counted by the browser |
| power draw with `--measure` | **real** CPU + GPU + Neural Engine from powermetrics. Excludes screen, RAM, SSD, so it is a floor, not the full truth |
| power draw without `--measure` | **estimate**, 18 W assumed while generating |
| joules per answer | measured power (or the estimate) multiplied by real time |
| the reserve | **staged**. A number in the browser. The Mac is still on its battery or the wall |
| sun income | **half real**: the sun angle over The Hague is computed live from the clock, the 10 W panel and the cloudy sky are simulated |
| hand crank | **simulated** 48 W. Nobody is generating anything |
| K's diary entries | **written for this story**. The model gets one entry as context and answers from it; then the entry itself is shown |
| the radio voices | **synthetic**, macOS text to speech, degraded with ffmpeg |
| the data center, the game, the story | **story**. Everything without a ◆ is fiction. The oracle knows the world history because it is written into its hidden instructions (`/prompt` shows them) |
| cloud comparison (864 J per prompt) | **published figure**: Google, Aug 2025, median Gemini text prompt 0.24 Wh, training excluded |

The honest twist: the 3d cinema costs more GPU power than the oracle itself. Run with `--measure`, then type `/scene` and watch the watts. That is in the demo on purpose.

---

## Sharing without hyperscale

- **Hand to hand**: `./oracle.sh pack` makes one tar file (model + page + script + docs, about 1 GB) for a USB stick. Fingerprint in `models/SHA256SUMS` so the receiver can check nothing was changed.
- **One room, no internet**: start with `--host 0.0.0.0` (edit the last line of oracle.sh) and people on the same local network can ask from their phones. One machine, one reserve, shared.
- **On GitHub, without the model.** The code is here so it can be read and graded. The weights are fetched from Ai2's own release and checked against `models/SHA256SUMS`. See docs/PRINCIPLES.md on why openness alone is not enough.

---

## Credits and AI use

Model: OLMo 2 1B Instruct, Ai2 (Apache 2.0). Engine: llama.cpp (MIT). Fonts: whatever monospace your machine already has.
Concept, story direction, references and design decisions: Marco. Code, scene, first drafts of texts and the two radio recordings (macOS speech, ffmpeg) were developed together with an AI coding assistant (Claude) and then directed, edited and tested by me. I am naming this because a project about where intelligence lives should say where its own came from.
