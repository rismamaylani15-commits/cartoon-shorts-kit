# The mayor's empty ball: rules and facts

## Facts (Otto von Guericke, 1654)
Read in the sources themselves (Project Gutenberg):
- *Encyclopaedia Britannica*, 1911 (38304): mayor of Magdeburg from 1646. He first pumped at a water barrel, but the air came through the wood; then he took a globe of copper. Before Emperor Ferdinand III at Regensburg in 1654 "thirty horses, fifteen back to back, were unable to pull them asunder until the air was readmitted".
- *A History of Science*, vol. 2 (1706): an open field, two hemispheres about two feet wide, thirty horses; the townsfolk shook their heads over this "devil's contrivance".
- *The Story of Great Inventions* (37609): when the air was let in "they fell apart of their own weight". This book has sixteen horses and a ball about a foot wide.
- Tissandier (52709): the horses were harnessed to rings on the globes.

Search summaries only, no source read in full: other books count 12 or 16 horses, and the ball measures 35 to 51 cm in them.

Our own sums: the air holds a ball 60 cm wide shut with about 3,000 kg, the weight of an elephant. At 51 cm it is about 2,100 kg, at 36 cm about 1,000 kg.

Invented: the adviser, every spoken line, the horses that drag him away, the red stand, the elephants as a picture of the weight. "Sihir" stands on the "devil's contrivance" of 1706.

## Notes from the user
1. Voice: the one take.
2. City from threejs-worldgen (`oldtown` in `tools/city/build.mjs`), horses from threejs-procedural-animals (`horse`, `horse_far`), trees from ProcThreeTree, things from Sculta. The animal generator has no elephant, so the two elephants are Sculta (`elephant_sit.sculta`).
3. "Ganti karakter raja": the first emperor was the Sun King of `air_mancur` in red. The user picked B of four: bald, thick grey moustache, orange tunic, green mantle with fur (`kaisar`, `MANTLE`, `royal_mantle.sculta`). No other king of the shorts may look like him.

## Our own rules
4. Two horses are one a side, ten are five a side, thirty are fifteen a side: seven pairs and one that leads (`PLACES` in `things.ts`).
5. Copper wears no Material Maker coat: that is only for ground, walls, stone and wood.
6. No world is cut off: every place closes on all sides. Looked at by eye in 64 directions from eight points; the counted check runs on the whole film.
7. The horses run away along a lane without trees (|z| < 6), and the adviser lands in the hay cart beside it, at the end of the trodden strip (`HAY`). Nobody is hurt: only his legs look out, and kick.
8. Nothing appears in the picture: extra horses take their places only while the lens is close to the ball, the pump goes while it looks at the emperor.
9. When the lens rides with the adviser, the speed of the picture is measured against what it rides with (`checks.ts`).
