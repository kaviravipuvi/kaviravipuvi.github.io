# My learning site

Interactive lessons, a quick-revision page and interview practice. Every push to `main` publishes the site.

## Add a topic

1. Copy `src/content/topics/_template.mdx` to a new file in the same folder, such as `kalman-filter.mdx`. The file name becomes the web address, so it must not match a group id.
2. Set `in:` to the group it belongs to, such as `control`. The groups are listed in `src/data/tree.ts`.
3. Put a figure first. Every file in `src/components/figures` can be used by name, for example `<KMeans />`.
4. Fill in `remember` and `example`. They appear on the page and in quick revision.
5. Add `questions`. They appear on the page, the home page and in interview practice.
6. Delete `draft: true` and commit.

If a line contains a colon followed by a space, put it in quotes.

## Change the map

`src/data/tree.ts` holds the subjects and what sits inside what. A group appears on the map even before it has a lesson. `next` lists topics still to learn.

A small picture for a new topic can be added in `src/components/Thumb.astro`. Without one it gets a plain line.

## Add an essay

Copy `src/content/essays/_template.md`. Essays joins the menu when the first one is published.

## Drafts are not private

`draft: true` keeps a page off the site, but this repository is public, so the file can still be read on GitHub. Keep confidential work out of it.

## Run it on your computer

Needs Node 22.12 or newer.

    npm install
    npm run dev

Search only works on the built site: `npm run build`, then `npm run preview`.
