# design philosophy . against the 10 permacomputing principles

source: permacomputing.net/principles. for each one: what the oracle does, and where it fails. the failures are part of the work.

| # | principle | how the oracle answers | where it fails |
|---|---|---|---|
| 1 | hope for the best, prepare for the worst | built for the worst case: no internet, no cloud, no accounts. runs from a usb stick. one shell script, one binary, one model file | needs llama.cpp to compile on whatever machine survives |
| 2 | care for all hardware, especially the chips | runs on a laptop i already own, or an old one. a 1B model at 4 bit fits in about 1 GB of RAM. no new hardware | my mac is not salvaged. the model was trained on chips in a data center, that cost is hidden in the file |
| 3 | observe first | the question "does it even need tech?" is built in: one question at a time, no memory, no chat. it is a library desk, not a feed | the 3d film is not needed. it is there to make people feel the story |
| 4 | not doing | the oracle refuses when the reserve is empty. silence is a feature. it answers in three sentences max. commands are free, questions cost | a cheaper answer could still invite more asking (jevons). the reserve is the brake |
| 5 | expose the seams | every seam is on screen: model file, size, fingerprint, tokens, the hidden system prompt, timings, background processes, network route, power, joules per answer, outside requests (0). every value is marked measured, estimate or story | power without --measure is an estimate. powermetrics misses screen and RAM. said so on screen |
| 6 | simplicity, complexity, scale | 3 text files, 0 dependencies besides llama.cpp, no build step, no framework, no cdn, no web fonts. the 3d is raw webgl written by hand. local scale only: one machine, one room | a language model is not simple. 1.5 billion numbers nobody can read |
| 7 | keep it flexible | any gguf model works (ORACLE_MODEL=...). 3d off with /scene or ?noscene. the scene renders at 24 fps while moving and 12 while you read, and lowers its own resolution instead of burning more power | browser based, so it inherits the browser |
| 8 | build on solid ground | plain html, css, javascript, webgl 1, bash, posix tools. all decades old standards. the ledger exports as plain text | llama.cpp moves fast and could change its flags |
| 9 | (almost) everything has a place | in the game you literally build the oracle from e-waste: a ups battery, server memory, a drive in a book, a crt. the crt, the crank, chalk on the floor: old tech as the interface for the newest tech. no human interface guidelines, a local, odd, hand made interface | it is a simulated crt, not a real one. next step: run it on an actual old laptop |
| 10 | integrate biological and renewable resources | income only from the sun (real sun angle over the hague, computed locally, no weather api) and human muscle (the crank) | both are simulated. the real power comes from the grid. next step: a real usb solar panel and a real dynamo, with the reserve read from a real battery |

## openness alone is not enough

the model is fully open (weights, data, code). that is why i picked it over llama or qwen from big companies. but "put it on github" is not automatically good: it feeds the same scraping that built the models in the first place, and it hands the work to whoever has the most compute.

so the oracle is shared differently:
- **hand to hand.** `./oracle.sh pack` makes one archive for a usb stick, with a sha256 fingerprint so you can check nothing was changed on the way.
- **one room, one machine.** it can serve a local network without internet. people come to it, like a library.
- **documentation in the work itself.** view source is the manual. every assumption sits in one config block with a comment.
- **asking costs something.** a shared reserve means a community has to decide together what is worth asking.

## how much energy does it actually use

measure it yourself with `./oracle.sh --measure`. ballpark from the estimate mode (18 W assumed, 2 to 4 s per answer): about 40 to 70 J per answer, around 0.015 Wh. google reported 0.24 Wh (864 J) for a median gemini prompt in 2025, training excluded. the oracle is cheaper per answer because it is tiny and it is worse because it is tiny. the point is not to win on efficiency. the point is to see the number, and to be able to say no.
