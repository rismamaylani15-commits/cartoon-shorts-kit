# Minyak ikan di tengah badai: rules and facts

Every line that can be measured gets a check in `checks.ts`.

## Facts (rescue of the Grecian by the Martha Cobb, November 1883)
- True: ten men on the sinking ship; a dinghy of 5 m; 19 l of fish oil let out through the scuppers of the deck, so it dribbles into the sea; calm enough after about 20 minutes; all ten fetched, three or four at a time.
- The ships are sailing ships: the Martha Cobb is a full-rigged ship, the Grecian a barque.
- Invented: the joke of the crew, what happens at five and ten minutes, the last sentence.
- The mechanism is simplified. The film damps the short ripples, a smoother sea takes less push from the wind, the breakers stop. How much each part does is still debated: never show the sea going flat, the swell stays.
- Source: Cox, Zhang and Duda 2017, "Suppressing breakers with polar oil films", Geophysical Research Letters, doi 10.1002/2016GL071505 (read as search summaries, not the full paper).

## Rules of this short
1. One take, no cut. Each place is left through the oily water or the toy ship; only the rescue melts, into its own photograph (`match`). [checks.ts]
2. The picture never moves faster than 130 px per frame. [checks.ts]
3. The swell stays high under the oil, only the breakers stop. [checks.ts]
4. The men come aboard on the words three, three, four. [checks.ts]
5. People who stand on something that floats are posed after it has moved (`sail1`, `sail3`): never one frame late, never sunk in the deck.
6. `public/minyak/foto.jpg` is what the camera sees at the flash. When shot 3 or its light changes, draw `snap()` at 1080x1920 and make it brown: `convert snap.png -colorspace Gray -brightness-contrast 4x8 -colorspace sRGB -fill '#c98a4a' -tint 55 -quality 90 public/minyak/foto.jpg`.
