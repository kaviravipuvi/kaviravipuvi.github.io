# My learning site

Guides, notes and interview questions. Every push to `main` publishes the site.

## Add a note

1. Copy `src/content/notes/_template.md` to a new file in the same folder, such as `kalman-filter.md`. The file name becomes the web address.
2. Fill it in and delete the `draft: true` line when it is ready.
3. Commit to `main`. The site updates itself.

You can do all of this in the browser on github.com, or in VS Code.

Questions at the top of the file appear at the end of the note, on the home page and in interview mode. If a question or answer contains a colon followed by a space, put it in quotes.

## Add a guide chapter

Add a file to a folder in `src/content/guides/`, with a `chapter:` number. For a new guide, make a new folder with a `_guide.md` file (copy the one in `reinforcement-learning`). A guide appears once it has a published chapter.

Use `.mdx` instead of `.md` when you want an interactive figure.

## Add an essay

Copy `src/content/essays/_template.md`. Essays joins the menu when the first one is published.

## Drafts are not private

`draft: true` keeps a page off the site, but this repository is public, so the file can still be read on GitHub. Keep confidential work out of it.

## Run it on your computer

Needs Node 22.12 or newer.

    npm install
    npm run dev

Search only works on the built site: `npm run build`, then `npm run preview`.
