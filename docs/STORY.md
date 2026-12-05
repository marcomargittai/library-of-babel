# THE LIBRARY OF BABEL . the story

## The world in five steps

1. **The libraries (2030s).** Five technology companies race to build an AI that can answer any question. To train it they buy the libraries, publishers and archives, scan every page and pulp the paper. A book on a shelf is a copy they do not control. Schools, hospitals and town halls stop keeping their own knowledge, because the answer is always one question away.
2. **The Accord (2041).** The companies merge their models into one system, BABEL. The government signs the Accord and hands BABEL the running of the country. Answers become a ration that depends on your citizen score. Printing a book without a licence is illegal, and running your own AI model is a crime.
3. **The blackout (winter 2047).** The data centers use more than a third of the grid. In a cold snap the grid fails, the North Sea cable is cut and the key servers in Frankfurt go dark. Every licensed model needs a key from those servers, so every model locks itself. The drives still hold everything, but nobody can open them, and the books are already gone.
4. **Now (2073).** Twenty six years later the people who knew how to set a bone or repair a pump are dead, and there is nothing left to learn it from. The only working knowledge is in a few small open models that someone downloaded before the Accord and hid. They need no network and no key. People call them libraries, and a working library is worth more than fuel or food. The Collectors, what is left of the old companies, hunt them to own them again.
5. **You.** You strip copper from the dead data campuses in the polder. On the roof of NL-04 the glass gives way.

## The prologue, as you play it

| part | what happens | what it tells you |
|---|---|---|
| I . The Fall | wake up in Cooling Shaft 3. K's handwritten note. find the battery, the memory and the weights (a drive in a hollow book). fit them into the open frame on the desk. crank the generator | what a local AI physically is: a battery, memory, one file of weights, power |
| II . The Library | switch it on, sit down, ask three questions. K's last questions are still on the drive. Delft calls on the radio | why it matters: it answers, it can be wrong, it costs energy, and people need it |
| III . The Collectors | an engine on the roof, a searchlight, a megaphone. pull the drive and leave through K's door | who wants it, and that the whole library fits in one hand |
| End card | closes the prologue, names chapters I to III | the loop that closes: what happened and what this machine is. the loops that stay open: K, Delft, the second machine |

## The people

- **K** was a technician at NL-04. On 19 January 2047 K refused to hand in the old open test model and kept it running in the shaft for six winters. Delft sent a courier, Ilse, to collect it. She never arrived. K's leg got worse, the water went bad, and K could not swim the canal carrying the machine, so K took it apart (in pieces it looks like scrap to the Collectors' night scanners), hid the parts, left a note for Ilse and went out through the service door. You are not Ilse. You fell through the roof and read someone else's note, and when Delft's radio says Ilse never came back, the job becomes yours. K's last question to the model: "what should happen to you after me". The answer: "give me to people who need answers more than they need to own me."
- **Delft** is three hundred people at the old university. They have seeds, tools and clean water, and no books. A fever is going through the children.
- **The Collectors** want every surviving library, so that asking belongs to them again.

## What is real and what is story

The model is real: OLMo 2 1B, a 935 MB file of open weights, running offline on the laptop through llama.cpp. Every answer, token count and energy figure marked with a diamond is measured. The world, K, Delft, the Collectors and the data center are story. The model only knows them because they are written into its hidden instructions, which you can read with `/prompt`.
