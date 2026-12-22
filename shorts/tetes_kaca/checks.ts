// Tetes kaca · checks of the owner's rules (RULES.md): npx esbuild shorts/tetes_kaca/checks.ts --bundle --platform=node --outfile=out/checks_tk.cjs --log-level=error && node out/checks_tk.cjs
import words from "./voice/words_id.json";

const pace = words.length / words[words.length - 1].b,
  ok = pace <= 2.6;
console.log(`rule 1, narration pace: ${pace.toFixed(2)} words/s (at most 2.6) ${ok ? "PASS" : "FAIL"}`);
if (!ok) process.exitCode = 1;
