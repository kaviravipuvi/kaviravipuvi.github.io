# My learning site

A crash course in one place: one example per topic, a figure you can play with, quick revision and interview practice. Every push to `main` publishes the site.

## Add a lesson

1. Copy `src/content/topics/_template.mdx` to a new file in the same folder, such as `kalman-filter.mdx`. The file name becomes the web address.
2. Add that name to `src/data/tree.ts`, where you want it in the sidebar. Names that start with `~` are topics still to come, so replace that line.
3. Use **one** example for the whole lesson: tell it, show it in a figure, explain it, then put the formula inside `<Maths>`.
4. Fill in `remember`, `example`, `source` and `questions`. The questions do not show on the lesson. They feed the Revise and Practice pages and the test of the section. Interview questions are separate: `src/data/interview/<subject>.json`, five levels, and they must not repeat a lesson question.
5. Delete `draft: true` and commit.

Put text that contains a colon in quotes.

## Class-notes lessons

The format for new lessons, such as `linear-regression.mdx`. Set `notes: true` and write one column, in this order: definition, formula, assumptions, solved example, real data, algorithm and code, common mistakes, practice problems, further reading. The list of contents is made from the `##` headings, and the summary comes from `remember`, which can hold maths between dollar signs. These lessons do not show the deeper parts from `src/data/deep`.

| Block | Use it for |
|---|---|
| `<Definition>` | The definition, in one or two sentences |
| `<Key>` | A formula to remember and the table of its symbols |
| `<Solve>` with `<Do title="...">` | A solved example in numbered steps |
| `<Source>` | The book or paper an example comes from |
| `<Algo>` with `<Line title="...">` | The algorithm: words and formula on the left, the matching code on the right |
| `<Quote by="...">` | A short quotation |

The motto is **visualise the maths**: every important formula gets a figure where the reader can see each symbol, such as $y - \hat{y}$ as a distance.

Use data from well-known books and papers, name the source, check the numbers by running the code, and write the explanation in your own words. Put the full program and its output under `### Complete program`, and run `python scripts/check_notes.py` to check that the page still shows the real output (needs numpy, scipy, scikit-learn, pandas and matplotlib). Use ` ```py ` for short syntax samples, because the script checks that every line in a ` ```python ` block is part of the program.

Leave an empty line after an opening tag and before a closing tag. Write a dollar amount as `\$100`.

## Story lessons

A lesson with an `ask:` line is a story lesson, such as `pid.mdx`. It has a drawing on top (`src/components/heroes/<lesson>.astro`), then `<Story fig="Pid">` with `<Step do={{ ... }}>` blocks. One step is open at a time, and the figure acts it out when the reader presses Next. The last step has `free: 1`, which shows the controls.

`tough:` holds the hard questions. They show up mixed in the section's test (`src/pages/test/`), so each one must make sense without the lesson. Each has a `kind` (Maths, Why or Case), a question `q`, exactly three `hints` and a full solution `a`. Check every number before publishing. Progress is saved in the reader's browser.

## Figures

Figures are in `src/components/figures` and can be used in a lesson by name, for example `<Coins />`. New ones should use `Fig` (title, controls, legend, explanation) and the helpers in `src/lib/fig.js`: `chart()` draws labelled axes and `legend()` fills in the legend. The maths behind them is in `src/lib/models.js`, and the classic datasets are in `src/data/classics.json`.

A small picture for the lesson goes in `src/components/Thumb.astro`.

## Add an essay

Copy `src/content/essays/_template.md`. Essays joins the menu when the first one is published.

## Drafts are not private

`draft: true` keeps a page off the site, but this repository is public, so the file can still be read on GitHub. Keep confidential work out of it.

## Run it on your computer

Needs Node 22.12 or newer.

    npm install
    npm run dev

Search only works on the built site: `npm run build`, then `npm run preview`.

## Write lessons in the short format

Most lessons are written in `scripts/lessons/*.txt` and turned into pages with

    python3 scripts/lessons.py scripts/lessons/l1.txt

It runs every Python example and puts the real output on the page. Change the text file, not the page, or the next run overwrites your change. Needs numpy, scipy, scikit-learn, pandas, sympy, networkx and statsmodels.

| Line starts with | Meaning |
|---|---|
| `@@ id \| Title` | A new lesson. The id is the address and goes into `src/data/tree.ts` |
| `ask:` `sum:` `ex:` `src:` | Opening question, short answer, example, source |
| `fig: llm/heads` | The figure `heads` in `src/figs/llm.js` |
| `= Step \| k=2,ms=1500` | A step, with the slider values it moves to. `free` lets the reader play |
| `!` `$` `*` `+` | What most people miss, tools, words to know, remember this |
| `? question \|\| answer` | A quick question |
| `T Maths` (or `Why`, `Case`), three `h`, one `a` | A tough question with its hints and solution |
| `F step`, `F? question \| branch` | The flowchart, followed by a Python block |

A block with only `!`, `$`, `*`, `T` or only `F` and Python is added to a lesson that already exists.

A figure in `src/figs/` has a title `t`, sliders `s`, a legend `l` and `draw(values)`, which returns the drawing and one sentence about it. After adding one, run `python3 scripts/thumbs.py` with the preview running on port 4404 to make its small picture.

## The deeper parts of a lesson

`scripts/deep/*.txt` holds the parts that make a lesson hard to forget: the problem first, one example by hand, where the formula comes from, what breaks it, wrong beliefs, code for work and the interview answer. Build them with `python3 scripts/deep.py scripts/deep/llm.txt`.

| Line | Meaning |
|---|---|
| `W` | The problem first |
| `H title`, then `- do \|\| calculation \|\| why` | One example by hand |
| `D title`, then `- formula \|\| reason` | Derivation |
| `V caption` and a Python block | A plot of the failure, saved in `public/plots` |
| `X`, then `- when \|\| what you see \|\| do instead` | What breaks it |
| `N`, then `- belief \|\| truth` | Wrong beliefs |
| `P` and a Python block | Code for work, run for real |
| `I` answer, then `- question \|\| answer` | Interview |
| `C` and a Python block | Hidden check of the numbers in `H` with `near(a, b)` |
