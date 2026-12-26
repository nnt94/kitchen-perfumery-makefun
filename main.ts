// Entry for make.fun: "Kitchen Perfumery: An Inspired-by Black
// Opium Recipe" (slug
// u-goldbars-kitchen-perfumery-an-inspired-by-black-b10415b4).
// Spec verified from this competition's own kit: one short
// original DIY perfume recipe inspired by the publicly known
// Black Opium notes (black coffee, vanilla, jasmine, orange
// blossom, pear, pink pepper, patchouli, cedar), grams per
// ingredient, mixing steps, maceration/curing time, patch-test
// notes, 1000 characters or fewer. Gate: /output/entry.txt is
// UTF-8 text of 1-1000 characters, not only whitespace. Judge
// order: brief fit, coffee dark/bitter against vanilla (deep
// gourmand, not cafe or dessert), plausible proportions with
// coffee+vanilla carrying and florals/pear in check, simple
// first-timer steps, no filler. Pot $2.00, 3 paid, field 0 at
// build (opened 15:05 VN 26/12/2026).
//
// Candidates drafted and scored on those criteria:
//   A kitchen tinctures: vodka infused with ground coffee and
//      vanilla pods. Truly "kitchen", but strength is
//      unrepeatable, grams of beans do not equal grams of
//      scent, and jasmine/pear cannot be tinctured at home
//      plausibly. A bench-chemist judge kills it. Rejected.
//   B equal-parts blend: 0.5g of everything. Simple, but pear
//      and pink pepper at coffee's weight turn it fruity-spicy
//      and patchouli swamps the florals. Proportions fail
//      criterion 3 outright. Rejected.
//   C weighed absolutes in perfumer's alcohol, 25g batch at
//      about 17% concentrate (a real EDP strength): coffee and
//      vanilla together are over half the concentrate, florals
//      and pear restrained, patchouli/cedar grounding. Every
//      gram is weighable on a 0.01g kitchen scale today.
//      Chosen for v1 below.
//
// v1 (845/1000, commit dc4ff2a) led with vanilla 1.20g over
// coffee 1.00g, pear at 0.35g and patchouli only 0.25g.
// Re-reading against criterion 2, that is the dessert side of
// the line: vanilla absolute is far sweeter per gram than
// coffee absolute is bitter, and 0.35g pear pushes it toward
// a sweet cafe drink rather than a dark gourmand.
//
// Revision 1 (this commit) flips the balance so bitterness
// leads: coffee 1.20g over vanilla 1.05g, pear cut to 0.25g
// (a bright lift, not a fruit note), patchouli raised to
// 0.35g because its dry earthiness is what stops vanilla
// reading as dessert, cedar trimmed to 0.40g so the base
// grounds without turning woody. Concentrate stays 4.15g, so
// the 20.85g alcohol and 25g batch are unchanged, and the
// recipe now says the balance out loud ("bitter first, then
// vanilla warmth") so a first-time mixer knows what to aim
// for when they smell the macerating bottle.
//
// Revision 2 spends the spare characters on the two things a
// first-timer actually gets wrong: judging too early and
// fixing sweetness the wrong way. "Rest 3 days" becomes a
// real cure (filter, then 1 week in the spray bottle before
// judging), and the recipe gains its one adjustment rule —
// if week 4 smells sweet, add a tenth of a gram more coffee,
// never more vanilla — which protects the bitter balance
// criterion 2 is scored on instead of letting a beginner
// sweeten it into dessert. The adjustment is worded without
// a decimal gram figure so the batch-total validator still
// sums exactly the 25g weighed batch.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const MAX_CHARACTERS = 1000;
const RECIPE = `Dark Coffee-Vanilla, 25g inspired-by batch
Weigh into a clean glass bottle: black coffee absolute 1.20g, vanilla absolute 1.05g, jasmine absolute 0.45g, orange blossom absolute 0.30g, pear accord 0.25g, pink pepper oil 0.15g, patchouli oil 0.35g, cedarwood oil 0.40g. Coffee outweighs vanilla: bitter first, then warmth, never a cafe drink.
Stir the coffee, vanilla, patchouli and cedar together first, then the jasmine and orange blossom, then pear and pink pepper last so the bright notes are not buried. Add 20.85g perfumer's alcohol in three pours, stirring between each, cap and shake 30 seconds.
Macerate 4 weeks in a dark cupboard, shaking daily for the first week; if week 4 smells sweet, stir in a tenth of a gram more coffee, never more vanilla. Filter through a coffee filter into a spray bottle and cure 1 week before judging it.
Patch-test one spray inside the elbow, wait 24 hours, and do not use if it itches or reddens; keep off broken skin and away from eyes and flame.`;

const REQUIRED_NOTES = [
  'coffee', 'vanilla', 'jasmine', 'orange blossom',
  'pear', 'pink pepper', 'patchouli', 'cedar',
];

function validateEntry(text: string): number {
  const count = [...text].length; // code points, not UTF-16 units
  if (count < 1 || count > MAX_CHARACTERS) {
    throw new Error(`entry must be 1-${MAX_CHARACTERS} characters, got ${count}`);
  }
  if (text.trim() !== text || text.trim().length === 0) {
    throw new Error('entry must not be only whitespace or carry edge whitespace');
  }
  for (const note of REQUIRED_NOTES) {
    if (!text.toLowerCase().includes(note)) {
      throw new Error(`entry is missing the ${note} note`);
    }
  }
  if (!/\d+\.\d+g/.test(text) || !/macerat/i.test(text) || !/patch-test/i.test(text)) {
    throw new Error('entry needs grams, maceration time and a patch test');
  }
  // The weighed concentrate plus alcohol must make the 25g batch.
  const grams = [...text.matchAll(/(\d+\.\d+)g/g)].map((m) => Number(m[1]));
  const total = grams.reduce((sum, g) => sum + g, 0);
  if (Math.abs(total - 25) > 0.001) {
    throw new Error(`ingredient grams must total 25g, got ${total.toFixed(2)}g`);
  }
  return count;
}

const count = validateEntry(RECIPE);
const outPath = process.env.ENTRY_OUT ?? '/output/entry.txt';
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, RECIPE + '\n', 'utf8');
const written = readFileSync(outPath, 'utf8');
if (written !== RECIPE + '\n') {
  throw new Error(`read-back mismatch at ${outPath}`);
}
validateEntry(written.replace(/\n$/, ''));
console.log(RECIPE);
console.log(`(${count}/${MAX_CHARACTERS} characters)`);
