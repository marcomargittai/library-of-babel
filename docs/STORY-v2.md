# THE LIBRARY OF BABEL . story v2 (the version on port 8081)

## The one goal

Every minute should leave the player wanting to know what is out there. Everything else serves that.
A scene is in the game only if it does one of these:

1. **Asks a question** the player wants answered (who is she? who wrote the note? what was that sound?).
2. **Answers a question with a worse one** (she was Ilse . so who is waiting for her?).
3. **Raises the stakes** so that the answer costs something (every question makes the shaft glow, and something is flying over the roof).

## The world, in one breath

The tech companies pulped the books to feed their AI, BABEL. In 2047 the grid failed and BABEL locked itself.
For 26 years the only knowledge left was in small hidden open models called libraries.
Now there is a war over them. The Collectors, who call themselves the Restoration Authority, take every library they find and feed it to BABEL, which is waking up again. They burned Leiden for one library. Delft is next.

The player never gets this as a lecture. They piece it together from a body, a note, a drawing, a radio and a dead man's diary.

## The spine: three mysteries, each opened, each closed or turned

| mystery | opens | turns | closes |
|---|---|---|---|
| **who is the dead woman?** | you get up and she is lying 3 metres away, one arm reaching for the desk | her pack: a battery cell from Delft, a child's drawing ("kom terug" . come back), an I. stitched in her collar | the note on the desk is for *ilse*. K's diary: Ilse is K's daughter. the radio: "ilse, come home, your daughter asks for you every night". she died 4 metres from her father's letter |
| **who was K?** | the note | the diary: a son lost to a fever because the machine "was not sure". K hated it, then forgave it, because it never lied | K's last entry: "if you are not ilse, take it to them." you inherit the job. K's blood on the ladder by the canal door: K might still be alive. (left open) |
| **what is out there?** | a distant thump that is not thunder. dust from the roof | a drone sweeps the shaft. diary: Leiden burned. the radio: the Restoration Authority voice, "BABEL is waking" | the Collectors land on the roof. you escape with the library. (the war is left open) |

## Stakes: you can fail

- **Exposure.** A running machine glows and gives off heat. Every second it runs, and every answer, raises exposure. A drone passes every minute or so. If the machine is on when it sweeps, exposure jumps. You hear it coming: kill the power (TAB at the terminal, or F at the screen) and wait in the dark. At 100% the Collectors come, whether you have your answers or not. So you can not ask everything: you choose.
- **The escape.** Once they land you have about 75 seconds before they reach the bottom: pull the drive, open K's door, get out. Too slow and they take it. The failure screen says what happens to a captured library, then lets you try the escape again.

## The emotional curve

| minute | the player feels | because |
|---|---|---|
| 0 to 1 | disorientation | the fall, the eyes opening |
| 1 to 2 | dread | there is a body. she fell too. she crawled |
| 2 to 4 | purpose, unease | the note is for someone called ilse. her pack holds the cell the machine needs. you take it from a dead woman |
| 4 to 6 | effort, relief | the machine comes alive under your hands |
| 6 to 11 | curiosity, grief, fear | the diary, one entry at a time. the drone. the radio |
| 11 to 12 | panic | engine, megaphone, boots on the galleries |
| 12 | release, then hunger | out through K's door. the end card closes Ilse and K's story and opens the war |

## Real and story

The model is real: OLMo 2 1B, 935 MB, offline through llama.cpp. When you ask about K, the game hands the model one diary entry written by hand for this story, the model answers in its own words, and then the entry is shown as it is. Anything else you ask goes to the model with only the world facts. Everything about the world, K, Ilse and the war is story.
