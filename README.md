# My learning site

A crash course in one place: one example per topic, a figure you can play with, quick revision and interview practice. Every push to `main` publishes the site.

## Add a lesson

1. Copy `src/content/topics/_template.mdx` to a new file in the same folder, such as `kalman-filter.mdx`. The file name becomes the web address.
2. Add that name to `src/data/tree.ts`, where you want it in the sidebar. Names that start with `~` are topics still to come, so replace that line.
3. Use **one** example for the whole lesson: tell it, show it in a figure, explain it, then put the formula inside `<Maths>`.
4. Fill in `remember`, `example`, `source` and `questions`. The questions do not show on the lesson. They feed the Revise and Interview pages and the test of the section.
5. Delete `draft: true` and commit.

Put text that contains a colon in quotes.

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
