# One character wider

[**Set the headline**](https://pliquartz.github.io/une-place-de-plus/#en) · [Download the ZIP](https://github.com/PliQuartz/une-place-de-plus/releases/download/v1.0.0/une-place-de-plus-1.0.0.zip)

[Try it with a pencil](TRY.txt) · [Proof and checks](PROOF.md) · [Français · Une place de plus](README.md)

You have room for a three-line headline in a monospaced zine. You can widen the column by one character. Will the headline still fit?

For a blind trial, take just [TRY.txt](TRY.txt) before reading on. All the texts are fictional. Keep the French spelling, accents and punctuation when you count.

In the live proof, predict the line count or select the **?** to see what happens. Uncheck one split mark and compare both columns again. To work offline, extract the whole folder and open [index.html](index.html). The browser does the calculations locally.

## Four words, two widths

```text
Chaque la|pin de|vient roi
```

The words mean “Every rabbit becomes king.” Set the French text at widths **9** and **10**. Predict the line counts first.

- Each letter, printed hyphen and space takes one slot. Leave one space between words on the same line and none at the edges. A `|` marks a possible split and takes no space.
- Keep a word whole if it fits on the current line. If it does not fit and has a bar, try the part before the bar plus a hyphen. Include the space before that part.
- If that fits, **take the split**, even on the first line. The one exception is when the preceding line already ends in a hyphen. After a split, start the next line with the rest of the word.
- If neither move is allowed, carry the whole word to the next line. Never revisit a finished line.

The digits are rulers. The two columns contain exactly the same words.

```text
123456789      1234567890
Chaque         Chaque la-
lapin de-      pin
vient roi      devient
               roi
```

**The extra slot costs a line.** At width 10, `Chaque la-` fits exactly. That hyphen blocks `pin de-` on the next line even though it would take only seven slots. Both `pin devient` and `devient roi` need eleven. That leaves `roi` on its own.

Try allowing consecutive hyphens just once. At width 10 you can now set `Chaque la- / pin de- / vient roi` in three lines. Restore the rule before the next trial.

Keep the width at 10 and erase just the bar in `la|pin`. You get the three lines on the left. Erase both bars and you need four lines again. If a headline spills over, keep a copy, find the first split that changed, and try suppressing it at that occurrence. Compare all the way to the last line.

## How often did this happen?

The first prediction was at least one increase in [twelve short texts](breves.txt) written before testing. **There were none in 336 comparisons.** Each text ran at every integer width from 12 through 40. With the rule above, widening by one gave fewer lines 129 times and the same number 207 times. Text 1 went from 18 lines to 17 at widths 12 and 13.

The rabbit sentence came **after** that measurement. A separate search used 29 word shapes at widths 9 and 10. Just 27 of the 707,281 four-word sequences grew taller. Appending a space and `et chaque ro|bot de|vient fou` (“and every robot goes mad”) gives six lines at width 9 and eight at width 10. The [proof](PROOF.md) shows exactly how much the effect can grow.

What if you suppress the first split you see? This is a different test from looking for the first split that changed between widths. In a follow-up at **fixed width**, 53 of 348 layouts had no split to remove. Among the other 295, disabling the first split actually used saved one line 4 times, made no difference 266 times and cost one line 25 times. This exploratory check began after the first successful edit was known.

The measurements describe these texts and this rule. Line count alone tells us nothing about reading comfort. No particular typesetting application was tested.

## Check your work offline

Use Python 3.10 or newer with the standard library. Run this command from the folder containing the scripts, with assertions enabled.

```text
python -B -X utf8 verifier.py --reproduire
```

The messages are in French. A successful run checks the twelve texts, the examples, the proof certificate and the counts through 24 words. It then reproduces all four CSV files in memory and compares them with the supplied files, allowing for line endings.

To check your six pencil layouts, start `python -B -X utf8` in the same folder and paste this block. Press Enter on a blank line to finish the loop.

Keep the text in UTF-8. If your editor separates the accent from the `e` in `é`, use `import unicodedata` followed by `unicodedata.normalize("NFC", text)` in Python before composing the lines.

```python
from composer import composer
a = "Le gentil ma|gicien ré|conforte Jo"
b = a + "."
trials = [
    ("A", a, 12, ()), ("A", a, 13, ()),
    ("B", b, 12, ()), ("B", b, 13, ()),
    ("B without bar 1", b, 13, (3,)),
    ("B without bar 2", b, 13, (4,)),
]
for label, text, width, skip in trials:
    lines, cuts = composer(text, width, ignorer=skip)
    print(label, width, [len(line) for line in lines], " / ".join(lines))
```

`ignorer` takes word numbers starting at 1. Here words 3 and 4 are `magicien` and `réconforte`. Each attempt starts from the original sentence. `cuts` records the number of the word split at the end of each line, with 0 for an unhyphenated ending.

[Set the texts](composer.py) · [Count word shapes](portee.py) · [Verify independently](verifier.py) · [Read the measurements](mesures.csv)

You can also test the [browser implementation](composition.js) in Node.js 20 or later. Run `node --test composition.test.cjs` to check the four headlines, the twelve short texts and their measurements. There are no packages to install. The web page runs without Python or Node.js.

[Report a discrepancy](https://github.com/PliQuartz/une-place-de-plus/issues) with the chosen text, both widths, the options you selected and the lines you expected. For display problems, include the browser and window size.

PliQuartz · Original texts, data, drawings and programs for this experiment · [MIT license](LICENSE)
