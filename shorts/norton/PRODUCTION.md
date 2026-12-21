# Norton I, Emperor of the United States: production sheet

Voice: `voice/voice_id.wav` (the user's take, pauses trimmed, tempo 1.10), 65.5 s = 1966 frames at 30 fps; words in
`voice/words_id.json` (143 words, fixed with `voice/fix_words.py`). Render: 1080x1920 at 60 fps (the performance is written
in 30 fps frames, like the example). Frames below are 30 fps frames.

## Places (one connected waterfront world, San Francisco 1850s-1880)
| Place | Light | Hero object | Signs (English) | Living things |
|---|---|---|---|---|
| A. Montgomery Street: wooden storefronts, boardwalk, muddy road, gas lamps, hills and fog behind | day; dusk for the funeral | Norton's crate "soapbox" | THE BULLETIN, BANK, SALOON, GENERAL STORE, POLICE | townspeople, a dog, flags, smoke from chimneys |
| B. The wharf: pier, piles of rice sacks, merchant ships, the bay | day (warm) | rice sacks (2-4 × Norton) | RICE, NORTON & CO. | gulls, sea, ships rocking |
| C. The Bulletin office front: desk in the window, printing press | day | the letter and the newspaper | THE BULLETIN | the editor |
| D. The bay at sunset, the bridge across it (last row only) | sunset | the bridge | — | gulls, sea |

## Cast
| Role | Look (2-4 big shapes) | New |
|---|---|---|
| Norton, merchant (rows 3-7) | dark green frock coat, gold watch chain, top hat | top hat |
| Norton, Emperor (rows 1, 8-25) | blue military coat, gold epaulettes and buttons, red sash, sword at the hip, top hat with a feather | feather on the top hat, epaulettes |
| Townsman | brown vest over a white shirt, flat cap | flat cap |
| Shopkeeper | white apron (panel), sleeves | — |
| Editor | white shirt, green visor, ink-black vest | visor |
| Policeman / police chief | navy coat, gold buttons, kepi with a star badge; chief with a mustache | kepi |

## Sheet
Faces from `kit/character/expressions.ts`: surprised = kaget, smug = licik / senyum sinis, scared = panik.
Keyword captions: yellow `#FFD23A` (power, money, city), red `#FF5A4A` (loss, danger).

| # | Function | Anchor (f) | What is seen | Images and scale | Camera | Place | Transition | Pose and face | Reaction and world | Sound | Plant / payoff |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | hook | "Bayangkan" f0, "bangkrut" f24, "kaisar" f86 | f0: the Emperor on a crate raises his sword, crowd below; f24: the merchant turns out empty pockets, a moth flies out; f86: back to the Emperor, sword up | close-up face (f0) → medium pockets (f24) → wide low angle with crowd (f86) | low, push in on the face from f0; whip to the crowd on "kaisar" | A | cut f24 (flash-forward to the fall), cut f86 | smug → scared (pockets) → proud, sword strike | crowd turns their heads +3 f; flags snap | sword ring f0, coin rattle + moth f24, fanfare stab f86 | sword up (pays off at row 25) |
| 2 | turn | "kota" f127 | townspeople play along: they bow, one curtsies, one throws a hat | medium on two townsmen bowing | glide along the boardwalk | A | glide | Norton smug; townsmen laugh → bow | dog sits; a hat flies | crowd bow swish | the bow (pays off at row 22) |
| 3 | context | "San Francisco" f179 | the waterfront street, busy; Norton the merchant walks in, rich | huge view of the street and bay | high and wide, slow push | A | 6 f cross-fade (jump back in time) | merchant, happy, walking | carts pass, gulls | street ambience, hooves | — |
| 4 | bet | "beras" f370 | Norton points at a mountain of rice sacks; he buys them all, hands over a bag of gold | medium → macro of the sacks (f330) | push in on the sacks | B | cut on "Joshua" f255 | smug, rubbing hands | the seller gapes +4 f | coins on sacks | rice sacks |
| 5 | twist | "tiba" f425 | a line of rice ships sails in behind him | wide over his shoulder to the bay | whip pan to the bay | B | whip | surprised (kaget) | gulls take off | ship horn / bell | — |
| 6 | crash | "anjlok" f455 | the price board drops: "RICE $36" crosses out to "$3" | macro of the board | fast push, shake on the drop | B | cut | — | the board clatters | thud + slide whistle down | price board |
| 7 | loss | "segalanya" f510 | Norton sits on a sack, hat in hands, sacks spill | medium, then he looks to camera | slow pull back | B | cut | scared → sad | a gull steals a grain | sad sting | — |
| 8 | time jump | "surat" f660 | years later: Norton writes the letter with a quill, stamps it | macro of the letter → medium at the desk | push on the quill | C | 6 f cross-fade (time) | thinking → smug | candle flickers | quill scratch, stamp thump | the letter |
| 9 | proclamation | "Kaisar" f770 | he reads it aloud in the uniform; the letter unrolls | close-up face on "Kaisar" (key line) | push in, dutch tilt | C | cut on "Mulai" f686 | proud, sword salute | the editor's jaw drops +3 f | fanfare | — |
| 10 | spread | "memuatnya" f830 | the newspaper comes off the press: headline "EMPEROR NORTON" | macro of the paper | camera rides the paper out | C | cut | — | press thumps | press clunk | newspaper |
| 11 | mockery | "tertawa" f870 | the whole street laughs, pointing | wide street | glide sideways | A | cut | townspeople laugh (chain) | a horse rears | (laughter is a voice: no effect; a drum roll instead) | — |
| 12 | turn | "serius" f915 | close-up: Norton does not smile | close-up face (key line) | hard push in | A | cut | smug → angry, steady stare | the laugh stops; a tumbleweed rolls | record scratch | — |
| 13 | uniform | "pedang" f1015 | he marches in the blue uniform, draws the sword | full, tracking with him | tracking along the boardwalk | A | cut on "Dia" f937 | proud march | the crowd parts | march drum, sword ring | — |
| 14 | orders | "Kongres" f1100 | he nails a decree to a post: "CONGRESS DISSOLVED" | macro of the decree | push in | A | glide | angry, hammer swing | people lean in | hammer knocks | decree sign |
| 15 | gag | "Frisco" f1170 | a man says "Frisco": Norton points the sword at him | medium, two-shot | quick push to Norton | A | cut | angry → smug | the man panics, drops his hat | sword swish, gasp sting | — |
| 16 | bridge order | "jembatan" f1215 | he points across the bay; a ghostly plan of a bridge appears over the water | wide over his shoulder | crane up | B | cut | proud, pointing | gulls fly the line of the bridge | chime | bridge (pays off at row 25) |
| 17 | money | "uangnya" f1290 | he prints his own bank notes with his face | macro of a note | push | C | cut | smug | the press stamps | stamp | bank note |
| 18 | absurd | "menerimanya" f1360 | a shopkeeper takes the note and hands over bread | medium two-shot at the counter | glide | A | cut | Norton smug; shopkeeper shrugs and smiles | a cat on the counter | till bell | — |
| 19 | conflict | "gila" f1460 | a policeman grabs his arm and leads him off | medium | handheld-feel push | A | cut on "Suatu" f1385 | scared (panik) | townspeople turn +3 f | whistle, grab | — |
| 20 | outrage | "marah" f1500 | the crowd shakes fists | wide low angle | push | A | cut | townspeople angry (chain) | dog barks | crowd stomp (no voice) | — |
| 21 | release | "membebaskannya" f1540 | the police chief opens the cell door | medium | glide | A (POLICE) | cut | chief sheepish; Norton proud | keys jingle | keys, door creak | — |
| 22 | respect | "hormat" f1620 | policemen salute as he passes | full, tracking | tracking | A | glide | Norton smug nod; police salute | flags | salute snap ×2 | pays off the bow of row 2 |
| 23 | death | "jatuh" f1700, "meninggal" f1755 | dusk: Norton falls on the street; his hat rolls | medium → macro of the hat | slow push, light to dusk | A (dusk) | 6 f cross-fade (time) | scared → eyes closed | a lamp lights up | fall thud, soft bell | the hat |
| 24 | funeral | "ribu" f1800 | the whole street full of people with hats off | huge view of the crowd | crane up | A (dusk) | cut | townspeople sad | rain of petals | slow drum | — |
| 25 | ending + loop | "dibangun" f1945 | years later: the bridge across the bay; Norton's ghost (or statue) on the crate points his sword at it, turns to camera, smug wink | wide bridge → close-up face, same as f0 | crane over the bay, push to the face ending as f0 | D → A | 6 f cross-fade (time) | smug wink (senyum sinis) | gulls, the bridge lights up | fanfare from row 1, cut dead | joins f0 |

## Music
One low track, about 20 LU under the voice: light and bouncy for rows 1-7, a march for 13-18, tension (rising pulse) from 19
to 24, a stop on "meninggal", the fanfare of row 1 back at the end.

## Sheet check
- Every sentence has a row and its named action lands on its word: yes (25 rows).
- Close-up face in the first second, moving from f0, a sound hit on f0: yes.
- Shot changes: 12 cuts + 4 cross-fades + 8 glides/whips over 65 s = a change every ~2.7 s.
- Places: 4. Signs: 8 (English). Emotion hits with a chain: rows 1, 5, 11, 12, 15, 19, 20, 23.
- Big exaggeration: the mountain of rice and the price board crash (row 6).
- Loop: row 25 ends on the f0 close-up.
