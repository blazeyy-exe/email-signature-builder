# Repository cleanup

Done on 25 December 2026. Nothing has been committed; the changes are in the working tree.

## Files and folders deleted

| Path | Why it was safe to remove |
| --- | --- |
| `pnpm/` (712 files, 28 MB) | An earlier snapshot of this project, nested inside itself. It had no file that the root does not have, every file that differed was older than its root version, and nothing referred to it. It was never in git. |
| `signature-studio.tsx` (root) | Not code: 30 lines of `Commit at <date>` written by the `graph-greener!` commits. Nothing imported it, and it made the type check fail. The real component is `components/signature-studio.tsx`. |
| `tsconfig.tsbuildinfo` | TypeScript's cache. It is rebuilt when needed. |

`next-env.d.ts` is no longer tracked by git but stays on disk. Next.js writes it on every `dev` and `build`, with different contents for each, and its documentation recommends ignoring it.

`lib/signature.ts` was already staged for deletion before this cleanup. `lib/signature/` replaces it.

### Unused styles

- `app/globals.css`: rules for 68 classes that no code uses, left from earlier versions of the landing page and builder, and 3 unused animations (`float-a`, `float-b`, `bob`). The file went from 40 KB to 25 KB.
- `app/studio.css`: one unused class (`text-link`).

A class was removed only if its name appears nowhere in `app`, `components` or `lib`, including inside strings.

## Dependencies removed

| Package | Why |
| --- | --- |
| `shadcn` | Only its stylesheet was imported. Compiling the CSS with and without it showed that it added nothing the app uses. |
| `tw-animate-css` | The same. Its only generated class, `.running`, came from a word in a code comment. |

The npm install shrank by 215 packages. Both lockfiles were updated, with no version changes in `pnpm-lock.yaml`.

`components.json` is kept, so `npx shadcn add` still works. If a component you add later needs these stylesheets, install the packages again and put their `@import` lines back at the top of `app/globals.css`.

## Organization

- `components/editor/useDragSort.ts` is now `use-drag-sort.ts`, like every other file name.
- `.gitignore` is grouped, and now also covers TypeScript caches, `next-env.d.ts`, `out/`, `coverage/`, logs, temporary and backup files, and every `.env` file except `.env.example`. Before, a plain `.env` could have been committed.

## Kept on purpose

- `.env.example`, `supabase/setup.sql`, `README.md`, `AGENTS.md`, and all configuration files.
- `public/i/m`: 608 files, exactly 4 for each of the 152 designs. Signatures people have already sent may load them.
- `public/i`: the social and contact icons, for the same reason.
- `public/cutout`: MediaPipe, loaded by address from `lib/images/cut-out.ts`, so an import search does not find it.
- `scripts/motion`: draws the artwork, through `npm run motion`.
- `.claude/launch.json`: the dev server settings for Claude Code.
- `console.error` calls in the API routes: they report real failures.

## Checks

| Check | Before | After |
| --- | --- | --- |
| `next build` | Passed, 14 pages | Passed, 14 pages |
| `tsc --noEmit` | Failed, on the root `signature-studio.tsx` | Passed |
| `pnpm install --frozen-lockfile --lockfile-only` (12.3.4) | Not run | Passed |
| `npm run motion` script | Not run | Passed, 0 of 152 redrawn |
| Pages, `robots.txt`, `sitemap.xml` on the dev server | Not run | All 200; an unknown address gives 404 |
| One or more files of each asset type | Not run | All 200 |
| `GET /api/images`, `GET /api/account` | Not run | 200 |
| Home, designs, privacy and all four studio tabs in a browser, plus the studio at phone size | Not run | Displayed correctly, no console errors |

The project has no automated tests and no separate backend. Uploads and logging in were not tested, because they need Cloudinary and Supabase keys that are not set up here. Their code was not changed.

## Remaining opportunities

- **Two lockfiles.** `package.json` names pnpm, but `node_modules` was installed with npm and the README offers both. Choose one and delete the other lockfile.
- **`sharp` is not declared.** `scripts/motion` uses it, but it is only installed because Next.js brings it. Add it to `devDependencies`, especially if you move to pnpm.
- **Type errors are hidden in builds.** `next.config.mjs` sets `ignoreBuildErrors: true`. The type check passes now, so this can be turned off.
- **Styles are split by history.** `app/globals.css` still has several layers that override one another. Merging them needs a visual comparison of each page.
- **The package is still called `my-project`.**
- **No tests.** The signature renderer in `lib/signature` would be the best place to start.
