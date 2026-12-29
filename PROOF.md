# How many extra lines can one character cost?

[English guide](README.en.md) · [Pencil exercise](TRY.txt) · [Preuve en français](PREUVE.md)

Let `H(w)` be the number of lines at width `w` for a fixed sequence of words. Write `D = H(10) − H(9)`. A positive value means the wider column takes more lines.

**For every positive integer n, the largest possible D over the n-word sequences defined below is ⌊(n + 1) / 5⌋.** The brackets mean round down. There are two things to prove. A finite table rules out a larger value for any length. A repeatable phrase attains the bound at every length, with a few whole words added when needed.

## 1. What counts as a word?

For this theorem the widths are exactly **9 and 10**. Every word is 2 to 9 letters long. It has either no mark or one `|` leaving at least two letters on each side. For example, `2|3` denotes five letters with a possible split after the second. There are eight unmarked lengths and 1 + 2 + 3 + 4 + 5 + 6 = 21 marked shapes. We count all **29 shapes** separately, even when a mark goes unused.

Each letter, space and printed hyphen takes one slot. Marks are invisible. Separate words by one space within a line and leave no space at either end. Under the local rule called `alterne`, take the whole word if it fits. Otherwise split at its mark whenever the prefix and hyphen fit and the preceding line did not end in a hyphen. A split is allowed on line one. Put the suffix at the start of the next line. If no split is possible, move the word intact. Never reconsider a closed line.

This theorem concerns these shapes and this rule. The French texts measured at widths 12 to 40 and the separate pencil exercise have their own widths and inputs.

## 2. Why a finite check covers every length

### What the next word can see

At each width keep two numbers. The first is the number of occupied slots on the current, still open line. The second is a flag, 1 if the line **above** it ended in a hyphen and 0 otherwise. The joint state `s = (u, h, v, k)` lists the width-9 pair first and the width-10 pair second. Start at `(0, 0, 0, 0)`.

At one width `w`, let `x` be the occupied slots and `b` the flag. A word has length `L` and, if marked, a prefix of length `p`. Set `a = x + 1` on a nonempty line and `a = 0` on an empty one. Test the rows in order.

| First applicable condition | New occupied slots | New flag | Line breaks added |
|---|---:|---:|---:|
| `a + L ≤ w` | `a + L` | `b` | 0 |
| A mark exists, `b = 0` and `a + p + 1 ≤ w` | `L − p` | 1 | 1 |
| Otherwise | `L` | 0 | 1 |

The gap is charged only when a word or prefix stays on the old line. Fitting a whole word there **keeps** the flag. A moved word and a suffix each fit on an empty line because `L ≤ 9`. A suffix has no second mark. Thus a word creates at most one break. Nothing about earlier lines can affect the next decision once the occupied slots and flags are known. In particular, two texts reaching the same state have identical future transitions, even when their heights differ.

Apply the table at both widths to get the next state `t`. Let `d` be the breaks added at 10 minus those added at 9. The first word fits in both columns. Each nonempty layout has one more line than breaks, so the two initial lines cancel in `D`. Summing `d` counts the exact height difference. There is no extra break for closing the paragraph.

### Why remember a hyphen?

Try the prefixes `2 2 3|2` and `7 2 2`. Both have two lines at each width, with five slots occupied at width 9 and two at width 10. They differ in one flag. The first state is `(5,0,2,1)` and the second is `(5,0,2,0)`.

Append `2|6 2` to each. In both narrow columns the prefix and hyphen fit exactly, leaving six letters for the next line. In the wide column only the second text can take that split. The first has to move the entire eight-letter word, leaving too little room for a space and two more letters. The final heights at widths 9 and 10 are **3 and 4** for the first text, **3 and 3** for the second. Counting occupied slots alone would have treated the two cases alike.

### The upper bound

[potentiel.csv](potentiel.csv) assigns an integer `P` to each state. The first four columns are `u,h,v,k`. The last column, `temoin`, gives a sequence reaching that state. To check the bound, verify all three conditions.

1. The start is listed with `P = 0`. Every state has a single value and every value is at most 1.
2. From every listed state, all 29 possible next words lead to listed states.
3. For every such step, `P(t) ≥ P(s) + 5d − 1`.

Condition 2 keeps every finite input inside the table, by induction on the number of words. Sum condition 3 along the chosen input. All intermediate values cancel.

```text
5D − n = sum of (5d − 1) ≤ P(final) − P(start) ≤ 1
```

Since `D` is an integer, `D ≤ ⌊(n + 1) / 5⌋`. This argument uses closure and the inequalities for every step. It needs no assumption about what the first 24 maxima look like.

### Check a tight step by hand

The prefix `Chaque la|pin de|vient` leaves `vient` on the narrow line immediately after a hyphen and `devient` on the wide line after an unhyphenated line. The state is `(5,1,7,0)`. Appending `roi` fills the narrow line to 9 and opens a new wide line of length 3. The next state is `(9,1,3,0)`. The flag at width 9 is still 1. Here `d = 1`, so the certificate must rise by at least four. The two rows of the CSV give exactly that change.

```text
place9,coupe9,place10,coupe10,P,temoin
5,1,7,0,-3,6 2|3 2|5
9,1,3,0,1,6 2|3 2|5 3
```

## 3. Attaining the bound

Start with `Chaque la|pin de|vient roi`. Append a space and `et chaque ro|bot de|vient fou`. Here is the nine-word result.

```text
123456789      1234567890
Chaque         Chaque la-
lapin de-      pin
vient roi      devient
et chaque      roi et
robot de-      chaque ro-
vient fou      bot
               devient
               fou
```

The table below traces the same input one word at a time. `d` is the change at this one step. `P` is the value at the resulting state.

```text
word       shape   (u,h,v,k)     d    P
start              (0,0,0,0)     0    0
Chaque     6       (6,0,6,0)     0   -1
la|pin     2|3     (5,0,3,1)     0   -2
de|vient   2|5     (5,1,7,0)     0   -3
roi        3       (9,1,3,0)    +1    1
et         2       (2,0,6,0)    -1   -5
chaque     6       (9,0,6,0)    +1   -1
ro|bot     2|3     (5,0,3,1)     0   -2
de|vient   2|5     (5,1,7,0)     0   -3
fou        3       (9,1,3,0)    +1    1
```

After `roi` and after `fou` the states agree in **all four entries**. The last five words can therefore be appended again with exactly the same effect. Each repetition adds three narrow lines and four wide lines. With the initial phrase and `g − 1` repetitions, for `g ≥ 1`, there are `5g − 1` words, `3g` narrow lines and `4g` wide lines.

For any `n ≥ 4` take `g = ⌊(n + 1) / 5⌋`. This leaves `r = n − (5g − 1)` words to add, with `0 ≤ r ≤ 4`. Use unmarked nine-letter words. The first needs ten free slots including a space. The open lines at widths 9 and 10 have zero and seven free slots respectively. Each added word therefore starts a new line at both widths, and every subsequent one does too. The difference stays at `g`. For `n = 1, 2, 3` use only unmarked nine-letter words to get zero. This proves equality for every positive length.

**Try one edit.** In the nine-word example at width 10, removing just the mark in `la|pin` gives the six lines in the narrow column. The new line `et chaque` already occupies nine slots, so there is no room to start `ro-`. Removing just the mark in `ro|bot` from the original nine words instead gives seven lines.

## 4. Reproduce the checks

Use Python 3.10 or later with assertions enabled. Run these commands from the folder containing the scripts.

```text
python -B -X utf8 composer.py
python -B -X utf8 portee.py
python -B -X utf8 verifier.py --reproduire
```

[portee.py](portee.py) proposes a potential by retaining the largest `5D − n` found at each state and extending witnesses until the values stop changing. The program has a finite search limit and fails if it cannot stabilize within that limit. A proposed table is useful only after it passes the checks in section 2.

[verifier.py](verifier.py) checks the certificate independently of the two generators. It turns each witness into words of repeated letters and finds legal line endings directly in the text. It recomposes every witness and each one-word extension. Expect **146 reachable states**, including the start, and **4,234 transitions**. The state argument explains why one witness per state suffices.

The widths 9 and 10 and lengths 1 through 24 were fixed before the count. The general formula came afterwards. For this finite count, [repartition.csv](repartition.csv) reports word count, difference and exact multiplicity. The generator groups prefixes by state and difference. The verifier works backwards, counting suffixes from every state. It checks all 223 data rows and totals of `29ⁿ` for lengths 1 through 24. Preserve these large integers as text when importing the CSV.

| Words | Maximum extra lines |
|---|---:|
| 1–3 | 0 |
| 4–8 | 1 |
| 9–13 | 2 |
| 14–18 | 3 |
| 19–23 | 4 |
| 24 | 5 |

The prediction of at most one extra line failed at nine words. Of the `29⁴ = 707,281` four-word sequences, exactly 27 have a positive difference. Each marked shape counts separately. These counts give no estimate of frequency in everyday prose.

## 5. The separate test on short texts

[breves.txt](breves.txt) has twelve fictional paragraphs, one per line, with 385 words and 111 manually placed marks. Each word fits at width 12. Each precomposed accented letter and each punctuation mark takes one slot. Punctuation stays with its word. [mesures.csv](mesures.csv) gives 12 × 29 = 348 layouts per rule. The 28 adjacent comparisons per paragraph give 336 changes per rule. Neighboring comparisons share a layout.

| Rule | −3 lines | −2 | −1 | Same | More |
|---|---:|---:|---:|---:|---:|
| `alterne`, local rule in section 1 | 0 | 22 | 107 | 207 | 0 |
| `libre`, consecutive hyphens allowed | 2 | 18 | 109 | 207 | 0 |
| `entier`, whole words only | 5 | 16 | 103 | 212 | 0 |
| `minimum`, fewest lines under the hyphen restriction | 0 | 21 | 110 | 205 | 0 |

For `libre` and `entier` the next legal endpoints are independent of the preceding line. If the wider layout starts a line at least as far into the text as the narrow one, it has either passed the narrow endpoint already or can reach it with no more characters and the same terminal hyphen cost. Choosing the furthest legal endpoint preserves this advantage by induction. Under `alterne` the desired endpoint may be forbidden.

`minimum` may stop at any space or allowed mark, even inside a word that would fit whole. It still forbids consecutive lines ending in hyphens. It minimizes height, then the number of splits, then prefers the furthest first endpoint at each tie. Every layout feasible at a smaller width stays feasible at a larger one. The minimum height therefore cannot increase.

The [follow-up](retraits.csv) disabled just the first split actually used, once, at fixed width. `mot` counts words from 1, with 0 for no split. `avant` and `apres` are heights before and after the edit. Of 348 layouts, 53 had no split. The other 295 gave 4 gains of one line, 266 ties and 25 losses of one line. All four gains reached the minimum. At width 23, suppressing `mi-` in `mi|nuscule` took text 2 from ten lines to nine. At width 16, the same procedure took text 1 from thirteen to fourteen. This exploratory test was chosen after inspecting the first of four layouts above the minimum, text 2 at width 23. Its successful edit was already known.

These commands print the tables to standard output and leave the supplied files intact.

```text
python -B -X utf8 composer.py --csv
python -B -X utf8 composer.py --retraits
python -B -X utf8 portee.py --csv
python -B -X utf8 portee.py --certificat
```

The four outputs correspond to `mesures.csv`, `retraits.csv`, `repartition.csv` and `potentiel.csv` in that order.
