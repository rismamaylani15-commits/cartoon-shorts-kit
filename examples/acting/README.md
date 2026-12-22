# Acting: the small acts of the references

16 seconds in one place and **one flying take**, no voice. A thief stuffs a pile of money into his shirt until his cheeks blow up and one more bundle lands on his head;
his cellmate slurps noodles from a cup and says something about it; the guard eats a doughnut and drinks his coffee. Copy it for close acting.

| File        | What is in it                                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `film.ts`   | the acts (`stuff`, `eat`, `drink`, `spread` for the line), the camera stations, the things in the hands, the sound, the captions |
| `index.tsx` | the compositions `Acting` and `ActingNoCaptions`                                                                                 |

The set is the cell of `examples/cell_and_field/sets.ts`.

- Render (without a graphics card write `--gl=swangle`):
  `npx remotion render examples/acting/index.tsx Acting out/acting_silent.mp4 --gl=angle --concurrency=2 --timeout=120000`
- Sound: `node audio/film_sound.mjs examples/acting out/acting_silent.mp4 out/acting.mp4`

How the acts work: `references/toon_look.md`, section 5.
