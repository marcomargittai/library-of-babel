# MIRO BOARD + DEMO

## the board

one horizontal strip, read left to right, like a film strip. black frames, white text, monospace. 6 frames, no sticky note confetti. every frame has one image and max 3 lines of text.

```
[ 01 TITLE ] [ 02 THE RUINS ] [ 03 WHAT SURVIVES ] [ 04 INNER WORKINGS ] [ 05 THE PRICE ] [ 06 HONEST ]
```

**01 . title**
- image: film still of the title on the crt in the data center (take it yourself: full screen, Cmd+Shift+4)
- text: `FINITE ORACLE . what if we think on the ruins of big tech?` and one line: `the last library is a machine that guesses.`

**02 . the ruins (current relations)**
- image: the wide "dry" shot, racks in the dark, light column from the broken roof (type `/refill` then let it run dry with `?reserve=60`, the camera pulls back by itself)
- text: `the cloud was never a cloud. concrete in the polder, cables on the seabed, cooling water, five companies. when it goes, the archive goes with it.`

**03 . what survives**
- image: the terminal close up mid answer, with `/tokens` on so the token boxes show
- text: `once weights exist, you need one file and some electricity. big tech dies, the models dont.`

**04 . inner workings (the one that matters most)**
- image: `docs/blueprint.svg` (drag into miro. if miro refuses svg, open it in a browser and screenshot)
- text: `3 files. 0 dependencies besides llama.cpp. 0 requests leave the machine. view source is the manual.`
- small: a screenshot of `/prompt` output: the hidden instructions it gets with every question

**05 . the price**
- image: a receipt under an answer (tokens, seconds, joules, % of reserve, cloud reference) next to the SILENT screen
- text: `every answer costs joules. you see the price before you ask. at zero it stops mid sentence.`
- numbers: `~50 J per answer here . 864 J per gemini prompt (google 2025, training excluded) . the 3d scene costs more than the oracle`

**06 . honest**
- the real vs staged table from README (screenshot or rebuilt as a miro table)
- text: `◆ measured . ~ estimate . ○ story. the reserve is staged, my laptop is plugged in.`
- link or QR: none. the files are on brightspace and on a usb stick i bring. thats the point.

tip: put the miro frames on black background (frame fill #000), text white, font "Roboto Mono" or "IBM Plex Mono" if available in miro. no colours.

---

## 2 minute demo script (review, 10 dec)

**before you start:** wifi off. `./oracle.sh --measure` running. headphones out, laptop speakers at 50%. two browser tabs, both full screen:
- tab 1: `http://127.0.0.1:8080/?fast&new` (the opening and the wake up)
- tab 2: `http://127.0.0.1:8080/?nointro&stage=assembled` (parts installed, battery empty)
- tab 3: `http://127.0.0.1:8080/?nointro&stage=alarm` (three questions asked, the collectors are on the roof)
test both on the beamer the day before. backup: `?nointro&noscene` still runs the real model, flat.

| time | do | say |
|---|---|---|
| 0:00 | tab 1. click to begin. let the cards run, say nothing | (silence. let it work) |
| 0:20 | the log types | "the brief, literally. the ruins of big tech. so what survives?" |
| 0:35 | glass breaks, black, heartbeat, eyes open on the broken roof | "you. you fell in. you were looking for copper." |
| 0:45 | SPACE, get up, the chapter title | "and down here is the one machine that still works. almost." |
| 0:55 | switch to tab 2. you stand at the desk | "you rebuild it from e-waste. a ups battery, server memory, and the weights, hidden in a book. i did that part before. now: power." |
| 1:05 | hold F at the crank, the bar fills | "every joule you crank is the reserve. thats all it gets." |
| 1:15 | F, power on. the crt boots and scans the real machine | "the diamonds are measured live: the model file, wifi is off, the watts." |
| 1:30 | F, sit. ask `what happened to the world?` | "this is a real model, offline, on my laptop. it knows the world because i wrote the history into its instructions, and you can read them with /prompt." |
| 1:40 | switch to tab 3. the searchlight sweeps the shaft. F at the terminal, pull the drive | "someone saw the light. the collectors want it back. so you take it: the whole library, 935 megabytes, in one hand." |
| 1:55 | hold F at K's door, walk out, the end card | "what survives? not babel. a file small enough to carry, a crank, and whoever still knows how to ask a good question." |

if anything breaks: say "the ruins are unreliable" and switch to the backup tab.

## questions you will probably get

**"isnt running AI the opposite of permacomputing?"**
partly, yes, and thats the tension i wanted. the model was trained in a data center, that cost is baked into the file and i cant undo it. but the training already happened. the question now is whether we keep feeding hyperscale, or carry what exists into small, slow, local use. the oracle is the second option, with the costs on screen.

**"why is it called the library of babel?"**
borges wrote about a library with every possible book. it sounds like heaven and its useless, because the true books drown in the false ones. a language model is that library folded into one file. the game puts the two side by side: BABEL, huge and never switched on, and the small oracle that knows it can be wrong and says so.

**"why make it a game?"**
because the brief says rebuild the activity and show the inner workings. in the game you literally build the oracle from salvaged parts, crank its energy yourself, and then read its hidden instructions. you understand a machine better when you have assembled it. the purpose of the story: we dont restart the cloud, we make knowledge small enough to carry.

**"why a 3d film if you care about energy?"**
because a story makes people feel the stakes, and a terminal alone doesnt. but i show its cost, it drops to 12 fps when you read, lowers its own resolution, and `/scene` turns it off. the hypocrisy is visible, not hidden.

**"is the energy number real?"**
with --measure: real CPU, GPU and neural engine power from apple powermetrics, integrated over the answer time. it misses the screen and RAM, so its a floor. without --measure its an estimate at 18 W and labelled as such.

**"why this model?"**
OLMo 2 from Ai2, a nonprofit. weights, training data and code are all public. the other small models are from meta, google or alibaba. if its supposed to survive big tech it shouldnt be big tech.

**"what would the next version be?"**
a real old laptop, a real usb solar panel and a real hand dynamo, with the reserve read from an actual battery instead of a number in the browser.
